# VERDEOS — Estado oficial do projeto

**Atualizado em:** 2026-12-06  
**Repositório:** https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo

## Visão do produto

Plataforma profissional de paisagismo e gestão de áreas verdes para jardineiros autônomos, paisagistas, empresas, condomínios, clubes e equipes de manutenção. A arquitetura prevista é React + TypeScript + Vite, Capacitor Android, Supabase/Postgres, Auth, RLS, Storage privado, multiempresa/multiusuário, experiência mobile e evolução offline-first.

## Estado atual

- **Fase atual:** 3 — Core, autenticação, organizações e segurança.
- **Fase 1:** auditoria inicial concluída; consolidação contínua do diagnóstico.
- **Fase 2:** documentação e governança concluídas e mescladas na PR #20.
- **Fase 3:** implementação e hardening realizados na branch abaixo; validação de CI atual em andamento após os últimos ajustes.
- **Última fase concluída:** Fase 2.
- **Próxima fase:** Fase 4 — UX/interface mobile, somente após fechar a Fase 3.

## Branches e PRs

- `main`: contém as Fases 1 e 2; não contém ainda a fundação de Auth/Workspaces da Fase 3.
- PR #20: documentação/governança da Fase 2, mesclada em 2026-12-06.
- PR #21: [feat(auth): establish Supabase identity and workspace foundation](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/pull/21).
- Branch da Fase 3: `security/phase-3-core-auth-workspaces`, base `main`, Draft até conclusão final de CI e revisão.

## Implementado na Fase 3

- Cliente Supabase com `@supabase/supabase-js` pinado em versão exata e apenas URL/publishable key no cliente; nenhuma `service_role` no frontend.
- Tipos TypeScript gerados a partir do schema público conectado.
- AuthProvider com inicialização de sessão, login, cadastro, logout, recuperação e atualização de senha.
- Telas de login/cadastro/recuperação e estados de carregamento/erro.
- Cadastro cria workspace com tipo validado e membership owner via trigger no banco.
- Seleção explícita de workspace e revalidação das memberships; não seleciona automaticamente a primeira associação.
- Isolamento de dados locais por usuário e workspace; dados legados globais não são importados automaticamente e devem ser exportados antes de qualquer migração.
- Helpers de capacidades por papel; autorização final permanece no RLS/backend.
- Redirect explícito de confirmação e recuperação: web respeita `BASE_URL`; Android conclui o fluxo no navegador hospedado e permite novo login no app.
- `package-lock.json` versionado; workflows de validação usam `npm ci`.

## Supabase — estado verificado

Projeto conectado: `moigudfkdovasmthsoty`, status `ACTIVE_HEALTHY`, PostgreSQL 17.

- 14 tabelas públicas, todas com RLS habilitado.
- 15 migrations aplicadas no banco e 15 arquivos versionados na PR #21; os pares `version/name` coincidem com `supabase_migrations.schema_migrations`.
- Bucket `verdeos-files` privado, limite de 10 MiB e políticas de Storage restritas a memberships/papéis do workspace.
- Security Advisor: zero findings de segurança na consulta mais recente.
- Migrations adicionais `20261206021859_protect_workspace_owner_invariant` e `20261206021941_allow_workspace_owner_cascade_delete` protegem `owner_id` e a membership do proprietário primário sem bloquear exclusão legítima em cascata.
- Nenhum usuário, workspace, cliente ou objeto de teste ficou persistido no projeto.

## Testes e evidências

- `supabase/tests/security_baseline.sql`: **PASS** no projeto conectado.
- `supabase/tests/tenant_isolation_transaction.sql`: **PASS** com três identidades sintéticas, dentro de transação revertida.
- O teste transacional validou criação de workspace e membership owner, isolamento de leitura entre tenants, bloqueio de escrita cruzada, imutabilidade de `workspace_id`, isolamento de Storage, restrições do papel viewer, proteção do proprietário primário e exclusão em cascata.
- Consulta posterior confirmou zero fixtures persistidas em Auth, workspaces, clientes e Storage.
- Testes unitários cobrem isolamento de namespace e capacidades básicas.

## Segurança e dependências

- CodeQL e Gitleaks passaram nas execuções completas mais recentes observadas.
- `npm audit --audit-level=high` não reportou advisories high/critical.
- Permanecem três advisories moderados transitivos em `workbox-build` (`glob`/`minimatch`). Não foram aplicados overrides incompatíveis; acompanhar atualização upstream.
- O lockfile foi gerado e versionado. Os workflows não geram lockfile temporário.

## Pendências reais para fechar a Fase 3

1. Confirmar no painel Supabase a Site URL, a allowlist de redirects compatível com `https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/` e SMTP operacional.
2. Validar ponta a ponta confirmação de e-mail e recuperação de senha com um endereço real, tanto no navegador quanto no Android. O projeto conectado não tinha usuários e não foi criado usuário real de teste.
3. Concluir os workflows da cabeça atual da PR #21 e revisar os resultados finais de build web, testes, build Android, CodeQL, Gitleaks e npm audit.
4. Retirar a PR de Draft, revisar o diff final e mesclar na `main` após todos os checks passarem.

## Decisões e limites

- Não trabalhar diretamente na `main`; usar PR/branch.
- Não expor secrets nem colocar `service_role` no cliente.
- Não desativar RLS para facilitar testes.
- Migrations aplicadas devem permanecer versionadas e nunca ser reaplicadas sem comparar o histórico.
- Não iniciar Fase 4 antes de fechar a Fase 3.
- O usuário autorizou a conclusão autônoma da Fase 3, incluindo ajustes necessários e merge quando a validação estiver aprovada. Alterações destrutivas ou serviços pagos continuam fora do escopo.

## Próxima tarefa

Aguardar os checks da cabeça atual da PR #21, corrigir qualquer falha, validar Auth redirects no painel Supabase quando possível e concluir a revisão/merge. Depois atualizar este arquivo com o SHA mesclado, resultados finais e estado da Fase 3.
