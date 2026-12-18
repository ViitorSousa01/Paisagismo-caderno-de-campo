# Fase 3 — Identidade, organizações e isolamento

## Entregas implementadas nesta branch

- Supabase Auth com login por e-mail/senha, cadastro, encerramento de sessão, recuperação de senha e atualização de senha após fluxo de recuperação.
- Cadastro envia metadados descritivos de perfil e tipo/nome do workspace. A atribuição de papel continua no trigger confiável do banco; o cliente não define papel.
- Seleção explícita de workspace após autenticação. A seleção salva é revalidada contra as memberships retornadas pelo servidor.
- Serviço de workspaces exige identidade confirmada com `auth.getUser()`, lista apenas memberships visíveis e não escolhe arbitrariamente uma organização.
- Dados locais do caderno e estimativas passam a usar namespace composto por usuário + workspace. Trocar organização remonta a aplicação com outro namespace.
- Dados legados globais (`verdeos-data-v2` e `verdeos-quotes`) não são importados automaticamente. A tela de configuração oferece exportação do backup legado; a migração/importação deve ser uma ação posterior explícita.
- Interface exibe o workspace e oferece troca; o botão de perfil encerra a sessão.
- Cliente browser/mobile usa apenas URL e publishable key; não contém service_role/secret.
- Tipos TypeScript do schema público foram gerados a partir do projeto Supabase conectado e vinculados ao cliente e ao serviço de workspaces. Eles refletem o schema consultado, mas não substituem migrations versionadas.
- Testes unitários para namespace e matriz básica de capacidades de papel.

## Modelo de autorização observado no Supabase

- 14 tabelas públicas observadas, todas com RLS habilitado.
- 15 migrations registradas no projeto conectado.
- Roles existentes: owner, admin, supervisor, worker e viewer.
- As funções privadas `is_workspace_member` e `has_workspace_role` consultam membership vinculada a `auth.uid()`; wrappers públicos delegam às funções privadas.
- Trigger `private.handle_new_user` cria perfil, workspace, membership owner e assinatura free; papel owner é atribuído pelo banco, não por metadados enviados pelo cliente.
- Bucket `verdeos-files` é privado segundo a auditoria anterior.

## Limitações e bloqueios que impedem declarar produção pronta

1. A aplicação principal ainda mantém os módulos operacionais em armazenamento local; esta entrega isola esses dados por identidade/workspace, mas não implementa sincronização cloud dos módulos.
2. Não foram criados usuários de teste nem executados testes positivos/negativos com duas identidades reais no ambiente conectado.
3. As 15 migrations aplicadas no Supabase agora estão versionadas nesta PR com os mesmos 15 pares `version/name` encontrados em `supabase_migrations.schema_migrations`. A suíte estrutural `supabase/tests/security_baseline.sql` foi executada contra o projeto conectado e retornou `Arboris Verde security baseline: PASS`. Isso confirma estrutura e políticas, não substitui teste de isolamento com identidades reais.
4. Não foram alteradas configurações Auth, redirect URLs, SMTP ou OAuth do projeto. O cliente agora define `emailRedirectTo` para confirmação e recuperação: web usa a URL de origem + base path; Android usa a URL web hospedada para concluir o fluxo no navegador. A URL precisa constar na allowlist de Auth do Supabase.
5. A configuração de URLs de redirect/SMTP e o fluxo de e-mail ainda precisam de validação operacional com endereço real; o Supabase conectado não tinha usuários.
6. Testes de RLS/Storage ponta a ponta e revisão independente continuam obrigatórios antes de liberar multiusuário.

## Critérios de aceite

- [x] Login/cadastro/reset de senha implementados no cliente.
- [x] Seleção explícita de workspace e revalidação de membership.
- [x] Namespaces locais por usuário e workspace.
- [x] Dados globais antigos preservados e exportáveis, sem migração automática.
- [x] Capacidades de papel explicitadas em helper (não substituem RLS).
- [x] Build web, typecheck e testes unitários aprovados em CI (execução `47596222356`).
- [x] Build Android debug passou na execução `47596222356`.
- [ ] Testes de isolamento positivos e negativos com duas identidades em ambiente de teste.
- [x] Reconciliação dos 13 pares `version/name` com migrations versionadas; baseline estrutural executado com PASS.
- [ ] Teste ponta a ponta de confirmação de e-mail, reset de senha e Storage com contas reais/ambiente isolado.
- [x] CodeQL, Gitleaks e auditoria npm sem findings high/critical aprovados na execução `47596222319`.
- [ ] Revisão final e aprovação antes do merge.

**Conclusão:** implementação de cliente substancialmente concluída, mas Fase 3 permanece em validação e bloqueada para merge/liberação até os critérios pendentes serem comprovados.


## Resultados de CI observados na primeira execução

- O primeiro CI encontrou dois erros TypeScript no adaptador da aplicação (`userId` ausente no destructuring e export default antigo). Ambos foram corrigidos; os builds web e Android passaram na execução `47596222356`.
- A auditoria npm identificou advisories críticos em `tinypool` com Vitest 3.2.7. Vitest atualizado para 5.1.2 (Vite >=6.4, Node >=22.12); a auditoria seguinte passou sem advisories high/critical, restando três moderados transitivos em Workbox.
- CodeQL e Gitleaks passaram na execução mais recente.
- Auditoria npm passou no limite high/critical, mas reportou três advisories moderados transitivos em `workbox-build` (`glob`/`minimatch`); não foram forçados overrides potencialmente incompatíveis.


## Atualização de continuidade — 2026-12-06

- A PR #21 contém 15 migrations versionadas; a consulta a `supabase_migrations.schema_migrations` retornou exatamente os mesmos 15 pares de versão/nome.
- A suíte estrutural `supabase/tests/security_baseline.sql` foi executada no projeto Supabase conectado e retornou `Arboris Verde security baseline: PASS`.
- Supabase Security Advisor: zero findings de segurança na consulta mais recente; políticas públicas e bucket privado foram verificados. Isso não equivale a pentest nem a testes com duas contas reais.
- CI da cabeça `2b26b1db263837944950a65cfd491f615e06fc80`: Validate Arboris Verde e Arboris Verde Security concluíram com sucesso. Build web, testes e build Android passaram; CodeQL, Gitleaks e auditoria npm sem high/critical também passaram.
- A auditoria npm usa `--audit-level=high`: não há advisories high/critical, mas o relatório contém três advisories moderados transitivos em `workbox-build` (`glob`/`minimatch`). Não foi aplicado override sem compatibilidade confirmada.
- O `package-lock.json` está versionado; os workflows usam `npm ci` sem gerar lockfile temporário.
- Corrigido o redirect de confirmação de cadastro e recuperação de senha: web respeita `BASE_URL`; Android usa o endereço web hospedado, concluindo confirmação/reset no navegador e permitindo novo login no app. Configurar `VITE_AUTH_REDIRECT_URL` apenas quando for necessário substituir esse padrão.
- Permanecem pendentes a confirmação da allowlist/Site URL/SMTP no painel Supabase e a validação de confirmação/reset de e-mail em navegador e Android. Não criar contas de teste no projeto sem ambiente isolado.


## Teste transacional de isolamento

O script `supabase/tests/tenant_isolation_transaction.sql` cria duas identidades sintéticas dentro de uma transação, valida criação de workspace e papel owner pelo trigger, leitura isolada entre workspaces, bloqueio de escrita cruzada, imutabilidade de `workspace_id`, isolamento de objetos no bucket privado e restrição de escrita/upload para papel viewer. A transação termina em `ROLLBACK`, não deixa usuários nem registros de teste persistidos. Execução no projeto conectado em 2026-12-06: `Arboris Verde tenant and Storage isolation transaction test: PASS (all fixtures rolled back)`. Esse teste exercita RLS no Postgres com `SET LOCAL ROLE authenticated`; não substitui confirmação de e-mail, reset, Storage ou testes de interface com duas contas reais.


## Proteção de propriedade do workspace

As migrations `20261206021859_protect_workspace_owner_invariant` e `20261206021941_allow_workspace_owner_cascade_delete` impedem transferência direta de `owner_id` e remoção/rebaixamento da membership do proprietário primário, sem bloquear exclusão legítima do workspace em cascata. O teste transacional valida esses bloqueios.


## Configuração operacional pendente no painel Supabase

A integração de código define os redirects, mas o conector Supabase disponível nesta sessão não expõe leitura/alteração da configuração Auth, URL Configuration ou SMTP. Antes de liberar cadastro público, conferir no Dashboard:

1. Authentication → URL Configuration → Site URL: `https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/`.
2. Additional Redirect URLs: incluir exatamente a URL acima e `http://localhost:5173/**` para desenvolvimento local. Não adicionar curingas amplos sem necessidade.
3. Authentication → Providers → Email: confirmar cadastro por e-mail habilitado e templates de confirmação/recuperação usando `{{ .ConfirmationURL }}`.
4. Configurar SMTP próprio para entrega confiável e limites adequados antes de convidar usuários externos. Credenciais SMTP ficam somente no Dashboard/Secrets, nunca em `.env.example` ou no cliente.
5. Android usa fallback web hospedado para confirmação/recuperação; após concluir no navegador, o usuário abre o app e entra novamente. Deep link nativo ainda não faz parte desta entrega.

Essa configuração é um requisito de ativação operacional, não uma alteração de schema. Não afirmar e-mail funcional em produção até validar com um endereço real.


## Estado após integração — 2026-12-06

A PR #21 foi mesclada por squash na `main` em `2bfd84920d6fb777a0e7d21949ec5e34cd31ddc7`. A Fase 3 está concluída tecnicamente: cliente Auth/workspaces, isolamento local, 15 migrations reconciliadas, proteções RLS/Storage e testes transacionais passaram. A ativação pública permanece condicionada à configuração Site URL/redirect allowlist/SMTP no Dashboard Supabase e teste real de confirmação/recuperação. Não havia usuários reais no projeto.
