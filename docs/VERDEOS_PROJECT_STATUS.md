# VERDEOS — Estado oficial do projeto

**Atualizado em:** 2026-12-06  
**Repositório:** https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo

## Visão do produto

Plataforma profissional de paisagismo e gestão de áreas verdes para jardineiros autônomos, paisagistas, empresas, condomínios, clubes e equipes de manutenção. Arquitetura: React + TypeScript + Vite, Capacitor Android, Supabase/Postgres, Auth, RLS, Storage privado, multiempresa/multiusuário, experiência mobile e evolução offline-first.

## Estado atual

- **Fase atual:** fechamento operacional da Fase 3. A base de código e banco foi integrada; confirmação de e-mail e primeiro login foram testados com sucesso pelo usuário. Recuperação de senha, SMTP próprio e endurecimento final de Auth ainda precisam ser validados.
- **Fases 1 e 2:** concluídas.
- **Fase 3:** concluída em código, schema, isolamento e hardening; PR #21 mesclada em 2026-12-06.
- **Última fase concluída:** Fase 3 — Core, autenticação, organizações e segurança.
- **Próxima fase planejada:** Fase 4 — UX/interface mobile, em branch separada. A PR #24 ainda não foi incorporada à versão publicada.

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
- Consulta atual do Supabase Security Advisor (`get_issues`, 2026-12-06): um alerta de segurança — **Leaked Password Protection Disabled**. A proteção contra senhas comprometidas ainda precisa ser habilitada no Dashboard.
- Migrations de propriedade impedem alteração direta de `owner_id` e remoção/rebaixamento da membership primária, sem bloquear exclusão legítima em cascata.
- Os testes automatizados usaram fixtures transacionais revertidas; não houve persistência dessas fixtures. Após a validação inicial, o usuário confirmou que conseguiu concluir a confirmação de e-mail e entrar no app. Não foi feita inspeção de dados pessoais da conta.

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

O conector Supabase disponível nesta sessão não expõe as configurações Auth/URL Configuration/SMTP. O teste reportado pelo usuário confirma que **um fluxo de confirmação e login funcionou**, mas não comprova entregabilidade geral nem recuperação de senha.

Pendências operacionais:

1. Authentication → URL Configuration → Site URL: `https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/`.
2. Additional Redirect URLs: incluir essa URL e `http://localhost:5173/**`; evitar curingas amplos.
3. Conferir templates de confirmação e recuperação usando `{{ .ConfirmationURL }}` e testar recuperação de senha ponta a ponta.
4. Habilitar **Leaked Password Protection** nas configurações de segurança de Auth.
5. Configurar SMTP próprio (Resend foi escolhido como provedor), guardando credenciais somente no Dashboard/Secrets.
6. Testar confirmação e recuperação com endereços externos reais em web e Android. No Android, a confirmação/recuperação conclui no navegador hospedado e o usuário retorna ao app para login.

O SMTP padrão do Supabase é limitado a destinatários autorizados da equipe, baixa taxa de envio e sem SLA; é adequado para testes, não para cadastro público. Consulte [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) e [Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates).

**Bloqueio P0 separado da ativação de Auth:** a issue [#13 — proteger dados locais em repouso](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/issues/13) continua aberta. O namespace por usuário/workspace reduz mistura acidental, mas os registros operacionais ainda não têm criptografia local validada. Não usar a versão atual para dados reais/sensíveis de clientes nem anunciar produção multiempresa antes de resolver esse bloqueio.

## Próxima tarefa

Concluir o teste de recuperação de senha; corrigir URL Configuration e habilitar Leaked Password Protection no Dashboard; configurar SMTP próprio e testar com endereço externo. Em paralelo, tratar a issue #13 como gate P0 para uso com dados reais. A Fase 4 segue isolada na PR #24 e não deve ser considerada publicada. Não iniciar sincronização cloud/offline antes das fases correspondentes.
