# VerdeOS — Auditoria Técnica Inicial

**Data:** 4 de dezembro de 2026  
**Branch analisada:** evolution/native-platform-foundation  
**Escopo:** revisão estática de código, migrações SQL, configuração de CI e resultados recentes do GitHub Actions.

> Limitação: esta auditoria não executou testes contra o banco Supabase de produção nem instalou o APK em aparelho físico. As conclusões distinguem evidência do repositório de validação em ambiente.

## 1. Resumo executivo

A evolução já tem uma base técnica relevante: autenticação preparada, Capacitor, plugins nativos, migrações de banco, RLS, armazenamento privado e sincronização local/nuvem.

**O build web e a compilação do APK debug passaram no GitHub Actions.** O APK foi gerado e enviado como artefato. Entretanto, o teste com emulador Android falhou antes de executar os comandos de instalação porque o emulador não inicializou no runner (timeout de inicialização e dispositivo emulator-5554 ausente). Isso é uma falha de infraestrutura do teste, não evidência de defeito do aplicativo. A validação em aparelho físico continua pendente.

**Recomendação: não mesclar a PR ainda.** Há problemas importantes de isolamento local e consistência da sincronização que precisam ser corrigidos antes de qualquer piloto com dados de clientes.

## 2. Estado das branches e CI

- A PR #1 continua aberta e em estado draft.
- A branch de evolução está divergente da main: 96 commits à frente e 2 atrás no momento da consulta.
- O comparativo mostra 25 arquivos alterados, incluindo 9 migrações SQL, a camada de sincronização e integração Android.
- Workflow Validate VerdeOS: sucesso. Os jobs web-build e android-debug passaram, incluindo npm run build e ./gradlew assembleDebug.
- Workflow Build VerdeOS Android APK: compilação e upload do APK passaram; a etapa de emulador falhou por timeout de inicialização.
- O artefato VerdeOS-Android-APK foi criado, com 6.449.250 bytes. Isso comprova que um APK debug foi gerado, não que foi validado em aparelho real.
- O CI usa VITE_ENABLE_AUTH=false; portanto, o build verde não valida login real, confirmação de e-mail, Google OAuth ou recuperação de senha.
- O workflow executa build, mas não há suíte de testes unitários/de integração configurada nos scripts do package.json.

**Decisão:** preservar a main; resolver a divergência e concluir os testes antes do merge.

## 3. Achados prioritários

### P0 — Dados locais não estão isolados por usuário/workspace

**Evidência**
- src/App.tsx usa chaves globais verdeos-data-v2 e verdeos-quotes.
- src/lib/cloudSync.ts usa chaves globais para fila dirty, versões, mapa de IDs, workspace e usuário.
- Quando USER_KEY muda, o código remove apenas a fila dirty e o mapa de versões. O mapa de IDs, a chave de workspace e os dados operacionais globais permanecem.
- WorkspaceApp carrega os dados locais globais antes de resolver o contexto do usuário. A tela de migração é exibida, mas os dados antigos já estão no estado da interface.

**Risco:** em aparelho compartilhado, após logout e login com outra conta, dados locais da conta anterior podem continuar carregados e ser exibidos no contexto da conta seguinte. Também existe risco de associação incorreta de IDs entre workspaces.

**Correção:** isolar dados operacionais e metadados de sync por usuário + workspace; criar troca explícita de workspace; bloquear a renderização dos dados anteriores enquanto a identidade/contexto não estiver resolvida; migrar a chave legada com backup; testar dois usuários e dois workspaces no mesmo aparelho.

### P0 — Exclusões não são sincronizadas

**Evidência**
- A função update() marca como dirty apenas itens presentes na lista nova.
- Os handlers de exclusão removem itens com filter(...); o item removido não é registrado na fila.
- syncLocalData() só envia registros presentes nos arrays locais e não possui tombstones ou fila de exclusões.

**Risco:** um registro excluído no aparelho continua no servidor e pode reaparecer após a próxima sincronização. A fila não possui informação suficiente para propagar a exclusão.

**Correção:** implementar tombstones ou fila de operações de exclusão persistente; definir exclusão lógica/física por entidade; tratar exclusão de área com referências em ordens, diário e rotinas; testar exclusão offline, sincronização posterior, retry e múltiplos aparelhos.

### P1 — Seleção de workspace não é explícita

**Evidência:** workspaceContext() consulta workspace_members com limit(1).maybeSingle(), sem parâmetro de workspace ativo nem escolha feita pelo usuário.

**Risco:** se a conta participar de mais de um workspace, o código pode escolher uma associação sem que o usuário saiba qual está ativa.

**Correção:** buscar todos os workspaces permitidos; exigir escolha explícita quando houver mais de um; validar o workspace ativo em cada sincronização.

### P1 — Sincronização cobre apenas parte do modelo de dados

**Evidência:** a sincronização atual contempla áreas, ordens, diário, rotinas, materiais e orçamentos. Não sincroniza clientes, locais, movimentos de materiais ou anexos/fotos, embora existam tabelas para parte desses dados.

**Risco:** o produto pode apresentar informações incompletas entre aparelhos e ainda não entrega o fluxo comercial de clientes, anexos e comprovação fotográfica.

**Correção:** definir matriz entidade × operação × sincronização; incluir entidades adicionais conforme os módulos forem implementados; não apresentar como disponível um fluxo que ainda só funciona localmente.

### P1 — Falta paginação na leitura da nuvem

**Evidência:** as consultas de pull usam select('*').eq('workspace_id', workspaceId) sem paginação.

**Risco:** a API pode limitar a quantidade de linhas retornadas por consulta. Workspaces maiores podem receber somente parte dos dados sem que a interface indique claramente a truncagem.

**Correção:** implementar paginação estável, ordenação determinística e testes com volumes superiores ao limite de resposta configurado no projeto Supabase.

### P1 — Integridade entre workspaces não é garantida pelas chaves estrangeiras

**Evidência:** tabelas filhas armazenam workspace_id e referências como site_id, green_area_id, work_order_id e material_id, mas as FKs observadas apontam apenas para o ID da tabela relacionada. As policies verificam o workspace da linha, mas não validam de forma consistente que a linha relacionada pertence ao mesmo workspace.

**Risco:** uma referência conhecida de outro workspace pode ser associada a uma linha do workspace atual, causando dados inconsistentes e possíveis efeitos colaterais em consultas futuras.

**Correção:** criar constraints compostas ou validações equivalentes que garantam igualdade de workspace em todas as relações; testar tentativas de inserir referências cruzadas.

### P1 — Permissões da interface e RLS não estão alinhadas

**Evidência:** a interface apresenta criação/edição de ordens e materiais sem condicionar os controles ao papel do usuário. As policies restringem inserção de ordens a owner/admin/supervisor e inserção de materiais a owner/admin/supervisor. O modelo local de ordem não contém atribuição de responsável, embora a policy de worker para atualizar ordens dependa de assigned_to = auth.uid().

**Risco:** um operador pode ver ações que o banco recusará; também falta o fluxo para atribuir uma ordem ao trabalhador que poderá atualizá-la.

**Correção:** definir matriz de permissões por papel e ação; refletir permissões na interface e validar novamente no banco; implementar atribuição de ordens antes de habilitar operação multiusuário com papel worker.

## 4. Pontos positivos identificados

- O login está explicitamente desligado por padrão até configuração e testes.
- A chave privilegiada service_role não está no cliente; a configuração usa chave publicável/anon.
- As funções auxiliares privilegiadas foram movidas para o schema private, com search_path vazio e revogação de execução pública/anon.
- As policies RLS foram refinadas por papel e operações.
- O bucket verdeos-files é privado, com limite e tipos MIME definidos.
- A captura de GPS ocorre por ação explícita, sem rastreamento em segundo plano.
- Build web e APK debug são reproduzíveis no CI.

Esses pontos são evidências de código e configuração. Ainda não substituem testes de segurança contra o projeto Supabase real.

## 5. Plano de correção recomendado

1. Corrigir isolamento local por usuário/workspace e seleção explícita de workspace.
2. Implementar tombstones e sincronização de exclusões.
3. Alinhar permissões de interface, modelo de atribuição e RLS.
4. Garantir integridade das referências entre workspaces.
5. Implementar paginação e cobertura completa das entidades necessárias ao MVP.
6. Criar testes automatizados para sync, troca de conta, exclusões e acesso cross-tenant.
7. Reexecutar CI e resolver o problema do emulador; depois instalar e testar no Galaxy A35.
8. Só então revisar divergência de branches e preparar a PR para merge.

## 6. Critério de liberação para piloto

- [ ] Dois usuários no mesmo aparelho não compartilham dados locais.
- [ ] Troca de workspace é explícita e previsível.
- [ ] Exclusões são propagadas corretamente.
- [ ] Sincronização sobrevive a perda de internet e encerramento forçado.
- [ ] Referências entre workspaces são rejeitadas.
- [ ] RLS e Storage passam testes negativos.
- [ ] Build e instalação Android são validados em aparelho físico.
- [ ] Backup e restauração foram testados.

**Conclusão:** a fundação está mais avançada do que um protótipo simples, mas ainda não está pronta para operação multiempresa com dados reais. O próximo trabalho deve ser de confiabilidade e isolamento, não de adicionar módulos novos.