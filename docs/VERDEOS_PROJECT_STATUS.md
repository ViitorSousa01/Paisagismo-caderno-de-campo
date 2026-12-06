# ARBORIS — Estado oficial do projeto

**Atualizado em:** 2026-12-06
**Nome do produto:** Arboris (nome anterior: VerdeOS)
**Identidade visual:** Botanical Premium — paleta oficial registrada em `docs/ARBORIS_BRAND_GUIDELINES.md`  
**Repositório:** https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo

## Visão do produto

Plataforma profissional de paisagismo e gestão de áreas verdes para jardineiros autônomos, paisagistas, empresas, condomínios, clubes e equipes de manutenção. Arquitetura: React + TypeScript + Vite, Capacitor Android, Supabase/Postgres, Auth, RLS, Storage privado, multiempresa/multiusuário, experiência mobile e evolução offline-first.

## Estado atual

- **Fase atual:** Fase 5 — Caderno de campo e fluxos especializados de paisagismo.
- **Fases 1, 2, 3 e 4:** concluídas e incorporadas à `main`.
- **Fase 4:** concluída em código e integrada à `main` pela PR #24 em 2026-12-06; homologação física do APK ainda pendente.
- **Última fase concluída:** Fase 4 — experiência mobile, identidade visual, onboarding e configurações.
- **Pendência operacional:** confirmação/recuperação de e-mail ainda depende de configuração Auth/SMTP no Dashboard Supabase.
- **Escopo imediato:** planejar e executar a Fase 5 sem antecipar sincronização cloud/offline, que permanece em fase própria.

## Branches e PRs

- `main`: contém as Fases 1, 2, 3 e 4.
- PR #20: documentação/governança da Fase 2, mesclada em 2026-12-06.
- PR #21: [feat(auth): establish Supabase identity and workspace foundation](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/pull/21), mesclada por squash.
- Commit de merge da PR #21: `2bfd84920d6fb777a0e7d21949ec5e34cd31ddc7`.
- PR #24: [Fase 4 — Arboris: experiência mobile, configurações e identidade](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/pull/24), mesclada por squash em 2026-12-06.
- Commit de merge da PR #24: `41ffd4d2c1e797d3d844cadd818547b29890c354`.
- Branches de entrega: `security/phase-3-core-auth-workspaces` e `product/phase-4-mobile-experience`.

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
- Validate VerdeOS: build web, testes unitários e build Android debug **PASS** (run `47598246380`).
- VerdeOS Security: CodeQL, Gitleaks e npm audit **PASS** (run `47598246449`).
- Build e deploy GitHub Pages **PASS** (run `47598246368`).
- Build APK Android separado **PASS** (run `47598246365`).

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

## Fase 4 — registro de conclusão

- PR #24 mesclada à `main` por squash; commit `41ffd4d2c1e797d3d844cadd818547b29890c354`.
- Identidade visual Botanical Premium documentada em `docs/ARBORIS_BRAND_GUIDELINES.md` e aplicada à interface, autenticação, PWA e Android.
- Onboarding de primeira utilização, navegação mobile, safe areas, configurações, backup/importação, feedbacks e ajustes de acessibilidade implementados.
- Correções finais: restauração de estimativas em backups legados, remoção de atalho duplicado de Configurações e ciclo de vida seguro do URL de exportação.
- CI da PR #24: build Web, testes Vitest, build Android/APK, CodeQL, análise estática, auditoria npm e Gitleaks — todos **PASS**.
- APK debug gerado como artefato do GitHub Actions. A instalação e validação em aparelho físico Android ainda precisam ser realizadas; não foram declaradas como concluídas.
- Registros operacionais permanecem locais e separados por usuário/workspace. Sincronização em nuvem e modo offline não fazem parte da Fase 4.

## Próxima tarefa

Iniciar a Fase 5 — Caderno de campo e fluxos especializados de paisagismo, mantendo a governança por branch/PR e testes antes de merge. Em paralelo, programar a homologação do APK em aparelho físico e concluir a configuração Auth/SMTP no Supabase antes de abrir cadastro público.
