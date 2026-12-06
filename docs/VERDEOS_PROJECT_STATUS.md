# VERDEOS — Estado oficial do projeto

**Atualizado em:** 2026-12-06  
**Repositório:** https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo

## Visão do produto

Plataforma profissional de paisagismo e gestão de áreas verdes para jardineiros autônomos, paisagistas, empresas, condomínios, clubes e equipes de manutenção. Arquitetura: React + TypeScript + Vite, Capacitor Android, Supabase/Postgres, Auth, RLS, Storage privado, multiempresa/multiusuário, experiência mobile e evolução offline-first.

## Estado atual

- **Fase atual:** Fase 3 tecnicamente concluída e incorporada à `main`; ativação operacional de Auth ainda requer configuração no Dashboard Supabase.
- **Fases 1 e 2:** concluídas.
- **Fase 3:** concluída em código, schema, isolamento e hardening; PR #21 mesclada em 2026-12-06.
- **Última fase concluída:** Fase 3 — Core, autenticação, organizações e segurança.
- **Próxima fase planejada:** Fase 4 — UX/interface mobile, após a validação operacional de confirmação/reset de e-mail.

## Branches e PRs

- `main`: contém as Fases 1, 2 e 3.
- PR #20: documentação/governança da Fase 2, mesclada em 2026-12-06.
- PR #21: [feat(auth): establish Supabase identity and workspace foundation](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/pull/21), mesclada por squash.
- Commit de merge da PR #21: `2bfd84920d6fb777a0e7d21949ec5e34cd31ddc7`.
- Branch `security/phase-3-core-auth-workspaces`: origem da entrega integrada.

## Implementado na Fase 3

- Cliente Supabase com `@supabase/supabase-js` pinado e somente URL/publishable key no frontend; nenhuma `service_role` no cliente.
- Tipos TypeScript gerados do schema público.
- AuthProvider, sessão, login, cadastro, logout, recuperação e atualização de senha.
- Telas de autenticação e seleção explícita de workspace.
- Trigger de cadastro cria profile, workspace com tipo validado, membership owner e assinatura free.
- Memberships revalidadas com `auth.getUser()`; sem seleção automática da primeira organização.
- Dados locais separados por usuário e workspace. Dados globais antigos não são importados automaticamente.
- Helper de capacidades por papel; RLS/backend continuam como autoridade final.
- Redirect explícito de confirmação e recuperação: web respeita `BASE_URL`; Android usa URL web hospedada para concluir no navegador e permite novo login no app.
- `package-lock.json` versionado e workflows usando `npm ci`.

## Supabase — estado verificado

Projeto: `moigudfkdovasmthsoty`, `ACTIVE_HEALTHY`, PostgreSQL 17.

- 14 tabelas públicas, todas com RLS habilitado.
- 15 migrations aplicadas no banco e versionadas na PR #21; os pares `version/name` coincidem com `supabase_migrations.schema_migrations`.
- Bucket `verdeos-files` privado, limite de 10 MiB, políticas de Storage escopadas por workspace e papel.
- Security Advisor: zero findings de segurança na última consulta.
- Migrations de propriedade impedem alteração direta de `owner_id` e remoção/rebaixamento da membership primária, sem bloquear exclusão legítima em cascata.
- Nenhum usuário, workspace, cliente ou objeto de teste persistiu no projeto.

## Testes e evidências

- `supabase/tests/security_baseline.sql`: **PASS**.
- `supabase/tests/tenant_isolation_transaction.sql`: **PASS** com três identidades sintéticas e ROLLBACK completo.
- Validado: criação de workspace/owner, isolamento entre tenants, bloqueio de escrita cruzada, imutabilidade de `workspace_id`, isolamento do Storage, papel viewer, proteção do proprietário primário e exclusão em cascata.
- Consulta posterior confirmou zero fixtures persistidas em Auth, workspaces, clientes e Storage.
- Testes unitários de namespace, papéis e redirects incluídos.

## CI e deploy da main após o merge

No commit `2bfd84920d6fb777a0e7d21949ec5e34cd31ddc7`:
- Build web e deploy GitHub Pages: **PASS** (run `47598246368`).
- Validate VerdeOS: build web/testes passaram; build Android debug ainda estava em execução na última consulta (run `47598246380`).
- VerdeOS Security: Gitleaks e npm audit passaram; CodeQL ainda estava em execução na última consulta (run `47598246449`).
- Build APK Android separado ainda estava em execução na última consulta (run `47598246365`).

## Segurança e dependências

- CodeQL, Gitleaks e `npm audit --audit-level=high` passaram na PR #21.
- Permanecem três advisories moderados transitivos em Workbox (`glob`/`minimatch`); nenhum high/critical. Não aplicar overrides de major sem prova de compatibilidade.
- Lockfile versionado; workflows não geram lockfile temporário.

## Ativação operacional pendente

O conector Supabase disponível não expõe as configurações Auth/URL Configuration/SMTP. Antes de abrir cadastro a usuários reais:

1. Authentication → URL Configuration → Site URL: `https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/`.
2. Additional Redirect URLs: incluir essa URL e `http://localhost:5173/**`; evitar curingas amplos.
3. Confirmar Email Provider habilitado e templates de confirmação/recuperação usando `{{ .ConfirmationURL }}`.
4. Configurar SMTP próprio, guardando credenciais somente no Dashboard/Secrets.
5. Testar confirmação e recuperação com endereço real em web e Android. No Android, o fluxo conclui no navegador hospedado e o usuário retorna ao app para login.

O projeto não tinha usuários reais; portanto, esses fluxos de e-mail ainda não foram comprovados ponta a ponta. Não declarar cadastro público pronto antes desse teste.

## Próxima tarefa

Concluir e registrar os workflows da `main` (Android debug, CodeQL e APK). Depois, finalizar a configuração Auth/SMTP no Supabase e validar e-mail real. Com isso, iniciar a Fase 4. Não iniciar sincronização cloud/offline antes das fases correspondentes.
