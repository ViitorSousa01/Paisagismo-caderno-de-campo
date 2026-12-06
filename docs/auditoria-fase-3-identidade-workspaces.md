# Fase 3 — Diagnóstico de identidade, workspaces e segurança

**Data da verificação:** 2026-12-06  
**Branch de trabalho:** `security/phase-3-core-auth-workspaces`  
**Base:** cabeça da PR #20 (`210f01913dc0342eab541c89b71cff3eac907a58`)  
**Projeto Supabase consultado:** projeto ativo conectado, PostgreSQL 17  
**Escopo desta etapa:** inspeção somente leitura; nenhuma alteração no banco, Auth, Storage ou dados de produção.

## 1. Resumo executivo

A fundação de banco para multiempresa já existe no projeto Supabase conectado, mas não está integrada à aplicação atualmente publicada em `main`. O aplicativo da `main` ainda persiste dados de negócio em chaves globais do `localStorage`, sem identidade autenticada ou isolamento por usuário.

A Fase 3 deve conectar essas camadas com um fluxo explícito de autenticação e seleção de workspace. Não devemos reaproveitar a sincronização existente sem revisão: a implementação encontrada na branch `evolution/fix-user-workspace-local-isolation` escolhe a primeira associação retornada por `workspace_members`, em vez de exigir uma escolha explícita quando há múltiplas organizações.

## 2. Estado verificado da aplicação em main

- React 18, TypeScript, Vite 6 e Capacitor 8.
- `package.json` não inclui `@supabase/supabase-js`.
- `src/App.tsx` carrega os dados de negócio diretamente de `localStorage`.
- A chave principal observada é `verdeos-data-v2`; orçamentos usam `verdeos-quotes`.
- Não há sessão, identidade, workspace ativo ou autorização centralizada na aplicação principal.
- A persistência local atual não é isolada por usuário e não deve ser apresentada como armazenamento multiusuário seguro.
- A aplicação concentra a lógica de produto em `src/App.tsx`.

## 3. Estado verificado do Supabase conectado

Consultas somente de leitura confirmaram:

- Projeto em estado `ACTIVE_HEALTHY`, PostgreSQL 17.
- 14 tabelas no schema `public`; RLS habilitado em todas.
- 13 migrations registradas no banco conectado.
- 0 usuários em `auth.users`, 0 workspaces e 0 memberships no momento da consulta.
- Bucket `verdeos-files` privado, limite de 10 MiB e MIME permitidos: JPEG, PNG, WebP e PDF.
- Políticas RLS existentes para as tabelas públicas e quatro operações do bucket privado.
- Funções privilegiadas `SECURITY DEFINER` estão no schema `private`, com `search_path` vazio; não foi observada função `SECURITY DEFINER` no schema `public`.
- Trigger `auth.users` → `private.handle_new_user()` cria perfil, workspace individual/empresa, membership owner e assinatura free.
- Triggers de imutabilidade de `workspace_id` estão instalados nas entidades multiempresa.

A consulta ao Supabase Advisor não retornou findings de segurança. Permanecem 23 avisos informativos de FKs sem índice de cobertura e 7 avisos de índices ainda não utilizados; não são tratados como falhas de autorização e não serão alterados sem análise de carga.

## 4. Pontos de atenção encontrados

### P0 — Integração ausente em main

O cliente principal não possui SDK Supabase, configuração de ambiente, provedor de sessão ou camada de repositório. O banco sozinho não protege dados que continuam sendo gravados em chaves locais compartilhadas.

### P0 — Seleção de workspace

A implementação de sincronização examinada em branch de evolução usa `limit(1).maybeSingle()` para escolher um workspace. Isso não é aceitável para contas com várias associações. O aplicativo deve carregar memberships e exigir seleção explícita, persistindo apenas o ID selecionado e revalidando o acesso no backend/RLS.

### P0 — Isolamento local entre contas

A PR #11 contém uma tentativa de namespacing local, mas é Draft e sua base é `evolution/native-platform-foundation`, não `main`. Não deve ser mesclada diretamente nem considerada validada. O diff deve ser reavaliado e portado seletivamente após testes.

### P1 — Fluxo de cadastro e trigger

O trigger de cadastro lê `full_name`, `name`, `workspace_name` e `workspace_type` de `raw_user_meta_data` para preencher perfil e dados iniciais do workspace. Esses metadados são fornecidos pelo usuário e só podem ser usados para atributos descritivos e preferências de criação. Nunca podem definir permissões, papéis, titularidade posterior ou decisões de autorização.

O trigger cria o membership owner. O fluxo do cliente precisa tratar falhas de cadastro/trigger sem presumir que um usuário autenticado já tenha perfil e workspace válidos.

### P1 — Testes multiusuário ausentes

Como não existem usuários/workspaces no projeto conectado, não foram realizados testes de integração com duas identidades. Não criar usuários de teste no projeto de produção. Os testes de autorização devem ocorrer em ambiente local ou branch de desenvolvimento isolada, sem dados de produção.

### P1 — Migrations e repositório

As 13 migrations consultadas no banco conectado não devem ser presumidas como versionadas em `main`. Parte da fundação está em branches de evolução e PRs Draft. Antes de qualquer alteração de schema, reconciliar o histórico SQL versionado com `supabase_migrations.schema_migrations` e manter migrations rastreáveis.

## 5. PRs e branches relacionadas

- PR #20: documentação da Fase 2, aberta; a branch de Fase 3 foi criada a partir da cabeça da PR #20 para preservar sua documentação sem incorporá-la à `main`.
- PR #11: Draft, base `evolution/native-platform-foundation`; propõe isolamento local por usuário. Requer revisão/portabilidade seletiva.
- PR #12: Draft, base `evolution/fix-user-workspace-local-isolation`; contém hardening de integridade entre workspaces. O banco conectado já registra as migrations de integridade e restrição de execução. A PR não deve ser mesclada em bloco sem rebase, comparação e validação de todos os arquivos.
- `main`: segue sem SDK Supabase e sem fluxo de autenticação.

## 6. Plano de implementação da Fase 3

1. Consolidar dependências e configuração segura do cliente Supabase (URL e publishable key apenas; nunca service_role).
2. Criar camada de infraestrutura tipada para cliente, autenticação e sessão.
3. Criar estado de identidade com inicialização, `onAuthStateChange`, carregamento de usuário e logout.
4. Criar fluxos de cadastro/login/recuperação de senha com estados de erro e confirmação.
5. Criar serviço de memberships e seletor explícito de workspace; não selecionar o primeiro registro automaticamente.
6. Centralizar permissões por papel e manter a decisão final no RLS/backend.
7. Isolar dados locais por usuário e workspace; definir migração dos dados legados com backup, prévia e consentimento.
8. Criar testes unitários e de integração para cadastro, sessão, logout, troca de conta, seleção de workspace e negação entre workspaces.
9. Executar build, typecheck, lint/testes disponíveis e revisar o diff antes de abrir PR.

## 7. Limites e autorizações

Esta auditoria não alterou o banco nem a configuração Auth/Storage. Não executou migrations, não criou usuários de teste, não alterou providers OAuth, chaves, políticas RLS ou dados.

Mudanças em produção de Auth, RLS, Storage, migrations ou credenciais exigem autorização específica após apresentação do SQL/impacto e dos testes em ambiente isolado.

## 8. Resultado desta etapa

- [x] Projeto Supabase e schema consultados em modo somente leitura.
- [x] RLS, policies, funções, triggers e bucket inspecionados.
- [x] Estado real da aplicação em `main` conferido.
- [x] Branch isolada de Fase 3 criada.
- [x] Primeira camada de autenticação: cliente Supabase, AuthProvider e operações de login/cadastro/logout/recuperação; ainda sem tela.
- [x] Serviço de listagem e revalidação de memberships sem seleção automática; seletor visual e isolamento local ainda pendentes.
- [ ] Testes automatizados multiusuário e validação de build (CI ainda não executou).
- [ ] Revisão final e PR.
