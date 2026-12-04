# Auditoria de segurança — VerdeOS

Data da verificação: 04/12/2026  
Escopo: banco Supabase vinculado ao VerdeOS, esquema público, RLS, funções, relações entre workspaces e baseline SQL.  
Limite: esta auditoria não substitui pentest, testes com duas contas reais, testes de Storage autenticado nem revisão jurídica/LGPD.

## 1. Estado verificado

- PostgreSQL 17.12.
- 14 tabelas no schema `public`; todas estavam com RLS habilitado.
- As 14 tabelas estavam vazias no momento da inspeção. A alteração de integridade abaixo foi aplicada sem registros preexistentes.
- O Supabase Security Issues reportou verificação concluída sem findings no momento da consulta. Isso não significa ausência de vulnerabilidades no aplicativo nem substitui testes de autorização.
- Nenhuma função `SECURITY DEFINER` foi encontrada no schema exposto `public`.
- As funções privadas `has_workspace_role` e `is_workspace_member` usam `SECURITY DEFINER`, `search_path = ''` e verificam `auth.uid()` antes de consultar memberships.
- A função de trigger `public.set_updated_at()` tinha EXECUTE herdado de PUBLIC. O privilégio foi revogado para PUBLIC, anon e authenticated; o uso pelos triggers existentes foi preservado.

## 2. Correção aplicada: integridade cross-workspace

Antes, as FKs entre entidades filhas e entidades-pai referenciavam apenas `id`. Como as linhas também carregam `workspace_id`, isso não impedia por si só uma referência cruzada entre workspaces.

Foi aplicada a migration `20261204031707_verdeos_cross_workspace_fk_integrity`:
- chaves únicas compostas `(workspace_id, id)` nas tabelas-pai clients, sites, green_areas, work_orders e materials;
- FKs compostas incluindo `workspace_id` para sites→clients, green_areas→sites, work_orders→sites/green_areas, field_entries→work_orders/green_areas, material_movements→materials/work_orders, attachments→work_orders/green_areas e maintenance_routines→green_areas.

A alteração foi verificada diretamente em `pg_constraint`: as 11 relações agora carregam `workspace_id` tanto na origem quanto no destino.

## 3. Redução da superfície de execução

Foi aplicada a migration `20261204031739_verdeos_restrict_trigger_function_execution`:
- `REVOKE ALL` em `public.set_updated_at()` para PUBLIC, anon e authenticated.
- Nenhuma função SECURITY DEFINER foi exposta no schema public.

## 4. Teste SQL executado

O arquivo `supabase/tests/security_baseline.sql` verifica:
- as 11 FKs tenant-scoped e suas colunas compostas;
- RLS habilitado em todas as tabelas públicas;
- ausência de funções públicas executáveis por anon;
- ausência de SECURITY DEFINER no schema public;
- presença de `auth.uid()` nos helpers privados de autorização.

Resultado executado no banco: **PASS**.

## 5. Storage verificado

- Bucket `verdeos-files` está privado.
- Limite configurado: 10 MiB.
- Tipos permitidos: JPEG, PNG, WebP e PDF.
- Existem quatro policies para usuários autenticados: leitura por membership e upload/alteração/exclusão por papel e workspace.
- O baseline SQL também verifica a existência do bucket privado e das quatro policies.

Isso confirma a configuração estrutural. Ainda faltam testes funcionais de upload, download, substituição e exclusão com usuários de workspaces diferentes.

## 5. Validação de build

Workflow GitHub Actions `Validate VerdeOS`, run 70, commit `03fc5a8079c163afe78a4397529a96a40c063be8`:
- web-build: success;
- android-debug / assembleDebug: success.

Isso comprova build web e geração do APK debug. Não comprova instalação, permissões, câmera, GPS ou comportamento real no Galaxy A35.

## 7. Bloqueios que permanecem

1. **P0 — Proteção dos dados locais:** os dados operacionais e orçamentos ainda são JSON em `localStorage`, sem criptografia em repouso e sem namespace por workspace. O Secure Storage nativo protege a sessão, não esses registros. Issue #13 cobre armazenamento protegido, migração, XSS/CSP e isolamento.
2. **P0 — Exclusões offline:** não existe propagação completa de deletes/tombstones; registros removidos localmente podem reaparecer.
3. **P0 — Testes RLS reais:** executar testes positivos e negativos com duas identidades e dois workspaces, incluindo UPDATE/DELETE e tentativa de mover referências entre tenants.
4. **P1 — Storage:** validar leitura, gravação, substituição e exclusão de anexos com membros de workspaces diferentes.
5. **P1 — Sincronização:** clientes, locais, movimentos de materiais e anexos ainda não têm cobertura completa; pull precisa de paginação estável.
6. **P1 — Papéis e UI:** alinhar permissões visíveis com RLS e implementar atribuição de ordens para workers.
7. **P1 — Android físico:** instalar e validar fluxos no dispositivo real, inclusive offline, encerramento forçado, retomada, câmera e GPS sob demanda.

## 8. Decisão de release

O VerdeOS **não está liberado para produção**. A autenticação continua condicionada à configuração e aos testes reais. Não mesclar na `main` até os bloqueios P0 serem resolvidos, CI estar verde e os testes de segurança multi-tenant passarem.
