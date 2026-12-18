# Auditoria inicial de segurança — Arboris Verde

**Data:** 05/12/2026  
**Escopo:** leitura estática do repositório nas branches `main` e `evolution/native-platform-foundation`.  
**Referência de verificação:** OWASP ASVS 5.0.0 e práticas de desenvolvimento seguro do NIST SSDF.

> Este é um diagnóstico estático inicial. Não houve acesso a um ambiente Supabase de produção, execução de testes de invasão, validação de políticas em banco ativo, análise dinâmica do APK ou auditoria independente. Portanto, os itens abaixo são achados de código e riscos a confirmar/corrigir, não um certificado de segurança.

## 1. Resumo executivo

A branch `main` é uma aplicação React/TypeScript local-first. Os registros são persistidos no `localStorage`, sem autenticação ou isolamento multiusuário. Isso é coerente com uma versão individual/local, mas não atende aos requisitos de uma plataforma empresarial multiusuário.

A branch `evolution/native-platform-foundation` contém uma fundação de nuvem com Supabase Auth, PostgreSQL, workspaces, papéis, RLS, Storage privado e sincronização. A própria configuração mantém a autenticação desabilitada por padrão. Essa fundação não deve ser considerada pronta para produção antes de corrigir os riscos abaixo e executar testes com usuários e workspaces independentes.

## 2. Achados priorizados

| ID | Gravidade | Achado | Evidência / impacto | Ação necessária |
|---|---|---|---|---|
| VOS-SEC-001 | Alta | Políticas de atualização permitem alterar o workspace de registros próprios | Em `0002_rls_role_hardening.sql` e `0004_rls_performance_and_private_storage.sql`, as políticas de UPDATE de `field_entries` e `attachments` aceitam `author_id/created_by = auth.uid()` tanto em USING quanto em WITH CHECK, sem exigir que o novo `workspace_id` permaneça no workspace autorizado. Um autor autenticado pode tentar reatribuir seu registro a outro workspace conhecido. | Restringir o novo workspace à associação ativa do usuário e impedir alteração de `workspace_id` por UPDATE comum. Testar tentativa de movimentação entre workspaces. |
| VOS-SEC-002 | Alta | Integridade de relações entre workspaces não é garantida por todas as chaves estrangeiras | As tabelas relacionam registros por IDs simples, enquanto as políticas verificam principalmente o `workspace_id` da linha. Isso não garante que `site_id`, `green_area_id`, `client_id`, `material_id` e `work_order_id` pertençam ao mesmo workspace. | Adotar chaves estrangeiras compostas/constraints ou triggers de integridade por tenant; cobrir cada relação com testes negativos. |
| VOS-SEC-003 | Alta | Não há suíte automatizada de testes de isolamento RLS no repositório | Foram localizadas migrações de RLS, mas não uma suíte de testes que crie dois workspaces e comprove leitura, escrita, alteração, exclusão, Storage e revogação de acesso. | Criar testes de integração com usuários A/B, papéis distintos e tentativas explícitas de acesso cruzado. Bloquear liberação se falharem. |
| VOS-SEC-004 | Média | Dados locais e backups são legíveis em formato não criptografado | A aplicação usa `localStorage` e exporta JSON. Quem obtiver acesso ao perfil do navegador/aparelho ou ao arquivo de backup poderá ler os registros. A tela de configurações da branch de evolução também informa que os dados locais ainda não possuem criptografia própria. | Classificar os dados locais como sensíveis; implementar armazenamento seguro adequado por plataforma e backup criptografado com senha/chave gerenciada pelo usuário, sem prometer proteção contra aparelho comprometido. |
| VOS-SEC-005 | Média | Importação de backup valida apenas uma parte da estrutura | O fluxo de importação verifica principalmente se `areas` e `jobs` são arrays, depois incorpora os demais campos. Um JSON malformado pode introduzir tipos inválidos, quebrar telas ou consumir recursos excessivos. | Validar versão, tamanho, quantidade de registros, tipos, campos, limites e relacionamentos com schema estrito antes de alterar o estado. Fazer importação transacional com prévia e rollback. |
| VOS-SEC-006 | Média | Armazenamento local não é isolado por identidade | O estado principal usa chaves fixas de `localStorage`. A evolução possui um aviso de troca de conta, mas ainda depende de fluxo de migração e estado local compartilhado no mesmo perfil do navegador. | Separar dados por identidade/workspace, bloquear a interface até resolver o contexto da conta e testar logout, troca de conta, conta removida e dispositivo compartilhado. |
| VOS-SEC-007 | Média | Permissões SQL amplas para o papel authenticated | A migração `0006_data_api_grants.sql` concede SELECT/INSERT/UPDATE/DELETE em todas as tabelas públicas a authenticated. RLS continua sendo a barreira principal, mas grants amplos aumentam o impacto de política esquecida ou tabela futura mal protegida. | Trocar grants globais por grants explícitos por tabela e operação; negar por padrão e revisar privilégios padrão após cada migração. |
| VOS-SEC-008 | Média | Dependências e builds sem lockfile versionado na branch principal | O `package.json` usa faixas semânticas e não há `package-lock.json` na raiz de `main`. Os workflows usam `npm install`, tornando a resolução de dependências menos reproduzível. | Gerar e versionar lockfile com npm, adotar `npm ci` e executar auditoria de dependências em cada PR. |
| VOS-SEC-009 | Média | Ausência de controles automáticos de segurança no pipeline principal | O workflow de validação executa build web/Android, mas não há no pipeline principal verificação dedicada de segredos, análise estática de segurança e política de vulnerabilidades de dependências. | Adicionar CodeQL, secret scanning e auditoria de dependências; corrigir ou justificar findings antes de release. |
| VOS-SEC-010 | Baixa/Média | Fluxo de retorno Android precisa de validação de segurança ponta a ponta | A evolução utiliza esquema de deep link customizado e mantém um caminho alternativo de restauração de sessão por tokens no fragmento da URL. | Validar PKCE, allowlists de redirect, proteção contra interceptação de deep link e remoção de caminhos legados de token após compatibilidade comprovada. |

## 3. Controles positivos já observados

- A versão principal informa que os dados são locais e não promete sincronização ou colaboração que não existe.
- A autenticação da evolução está desabilitada por padrão em `.env.example`.
- O cliente Supabase usa chave publicável/anon e documenta que `service_role` não pode ir para o cliente.
- O helper de sessão nativa tenta usar armazenamento seguro no Android.
- As migrações posteriores movem funções privilegiadas para schema `private`, definem `search_path` vazio e restringem EXECUTE.
- O bucket `verdeos-files` é configurado como privado, com limites de tamanho e tipos MIME.
- Câmera e localização são solicitadas no contexto de uso; não foi encontrado rastreamento contínuo em segundo plano no helper nativo inspecionado.

Esses controles são pontos de partida, não evidência suficiente de segurança completa.

## 4. Bloqueios antes de habilitar usuários reais

1. Corrigir VOS-SEC-001 e VOS-SEC-002.
2. Criar e executar testes RLS multi-tenant, inclusive para Storage.
3. Revisar todos os grants, policies, views, triggers e funções privilegiadas.
4. Implementar validação estrita de importação e proteção do armazenamento local.
5. Adotar lockfile e pipeline de segurança.
6. Testar autenticação, recuperação, revogação, troca de conta e sessões em Android e web.
7. Testar backup, restauração, sincronização concorrente e recuperação de desastre.
8. Fazer teste de invasão independente antes de uma operação comercial relevante.

## 5. Critério de encerramento

Um achado só pode ser marcado como resolvido quando houver:
- correção no código ou infraestrutura;
- teste de regressão reproduzível;
- evidência do resultado;
- revisão por outra pessoa quando o impacto for alto/crítico;
- atualização deste registro.

**Status geral:** auditoria inicial realizada; riscos relevantes identificados; plataforma multiusuário ainda não aprovada para produção.

## 6. Resultado da primeira análise automatizada de dependências

**Execução:** GitHub Actions, 05/12/2026, após o baseline de segurança entrar na branch principal.

O comando `npm audit --audit-level=high` encontrou **6 advisories no grafo de dependências: 1 crítica, 1 alta e 4 moderadas**. A árvore inclui dependências de build, não somente código enviado ao navegador.

- O caminho do Capacitor 6 utiliza uma versão de CLI fora de suporte e dependências transitivas afetadas. Não aplicar `npm audit fix --force` nem forçar `tar` 7/8 por override sem validar compatibilidade: há relato técnico do próprio ecossistema Capacitor de que o override quebra `npx cap add android`.
- O caminho de Workbox usado pelo plugin PWA mantém dependências `glob`/`minimatch` com faixas que ainda não selecionam todas as versões corrigidas. O upstream Workbox registra esse problema como aberto; um override major sem testes pode quebrar a geração do precache.

### Remediação iniciada

- Atualização proposta de `@capacitor/core`, `@capacitor/android` e `@capacitor/cli` para a mesma versão 8.6.3.
- Atualização do pipeline para Node.js 22 e Java 21, requisitos compatíveis com a linha Capacitor 8.
- Override estritamente escopado a `@capacitor/cli` para `tar@8.1.3`; a CLI 8 usa a API nomeada `extract`, que é documentada na API atual do tar. A compatibilidade só será aceita se `cap add`, `cap sync` e o build Android passarem no CI.
- Remoção de opção antiga de configuração que não existe mais nos tipos do Capacitor 8.
- Lockfile gerado temporariamente no CI para análise; será versionado somente após validar o grafo e os builds.

**Status:** remediação em validação. O finding só será encerrado após `npm audit`, build web e build Android passarem no mesmo commit. Os findings moderados do Workbox permanecem acompanhados até que exista correção upstream compatível e testada.


### Segunda análise automatizada — branch de correção

Na execução do commit `a372aeaf0021a1c006d79e43a2673913802d787a`, o `package-lock` temporário resolveu `tar@8.1.3` para a dependência da CLI do Capacitor e o comando `npm audit --audit-level=high` passou.

Permanecem **3 vulnerabilidades moderadas**, concentradas em `workbox-build` → `glob@11.1.0` e `minimatch@10.2.6`. Não foi aplicado override de major nessa cadeia porque a faixa publicada do Workbox ainda restringe a versão do glob; o upstream mantém um problema aberto sobre a atualização dessas faixas. São dependências de build/PWA, não evidência de exploração no app publicado, mas continuam registradas e monitoradas.

O override de `tar@8.1.3` é limitado a `@capacitor/cli`. O teste `npx cap add android` passou no CI; `cap sync` e o build Gradle ainda precisam concluir antes de aceitar a alteração.


## 7. Atualização após inspeção do Supabase conectado — 06/12/2026

A leitura do banco conectado refinou os achados estáticos:

- **VOS-SEC-001:** confirmado nas policies remotas de `field_entries` e `attachments`. Corrigido no banco pela migração `20261206002744_verdeos_immutable_workspace_id`, com triggers BEFORE UPDATE em todas as 12 tabelas multi-tenant. Teste transacional isolado confirmou a rejeição da mudança de tenant.
- **VOS-SEC-002:** a hipótese de FKs sem escopo estava correta para a árvore de migrações versionada, mas o banco remoto já tinha constraints compostas aplicadas pela migração `20261204031707_verdeos_cross_workspace_fk_integrity`. Essa migração estava ausente do GitHub e foi recuperada para a branch de evolução.
- **VOS-SEC-007:** confirmado e mais grave do que a leitura isolada da migração 0006 sugeria. O ACL efetivo do papel `authenticated` incluía TRUNCATE, REFERENCES, TRIGGER e MAINTAIN por privilégios padrão do papel `postgres`. Corrigido no banco pela migração `20261206002713_verdeos_least_privilege_table_grants`; CRUD permanece disponível e os privilégios adicionais foram removidos.
- **VOS-SEC-003:** continua pendente. Ainda não existe uma suíte automatizada completa de testes multiusuário/RLS.

Consulte [Auditoria operacional do banco Supabase](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/blob/evolution/native-platform-foundation/docs/auditoria-banco-supabase.md) para evidências, limites e histórico das correções.

**Estado:** os dois riscos de alta prioridade observados no banco conectado foram mitigados; a sincronização do histórico de migrações está em revisão na PR #18. Isso não substitui os testes multiusuário nem uma auditoria independente.
