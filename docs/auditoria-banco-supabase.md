# Auditoria operacional do banco Supabase — VerdeOS

**Data:** 06/12/2026  
**Escopo:** inspeção somente de metadados, políticas RLS, privilégios, funções, constraints e histórico de migrações do projeto Supabase conectado.  
**Dados:** todas as tabelas de negócio consultadas estavam sem registros no momento da inspeção. Nenhum dado de usuário foi lido, alterado ou excluído.

> A verificação automática de segurança do Supabase retornou zero findings. A revisão manual encontrou problemas de privilégios que não apareceram no relatório automático.

## 1. Estado verificado

- Projeto Supabase em estado `ACTIVE_HEALTHY`.
- Todas as tabelas do schema `public` estavam com RLS habilitado.
- Políticas de SELECT, INSERT, UPDATE e DELETE estavam definidas para as tabelas de negócio.
- Bucket de Storage `verdeos-files` é privado e as políticas filtram por workspace.
- Funções privilegiadas em `private` usam `SECURITY DEFINER` com `search_path` vazio.
- `private.handle_new_user` não pode ser executada por `anon` ou `authenticated`.
- `public.set_updated_at` não pode ser executada diretamente por usuários da API.
- As migrações 10 e 11 já estavam aplicadas no banco, mas seus arquivos não existiam na branch de evolução do GitHub.

## 2. Correções aplicadas ao banco

### DB-SEC-001 — Privilégios excessivos em tabelas públicas

**Problema:** o papel `authenticated` tinha privilégios de tabela mais amplos que o necessário, incluindo `TRUNCATE`, `REFERENCES`, `TRIGGER` e `MAINTAIN`. RLS não protege operações `TRUNCATE`; esse privilégio era desnecessário para o cliente REST.

**Correção aplicada:** migração `20261206002713_verdeos_least_privilege_table_grants`.

- Revogados todos os privilégios atuais de `anon` e `authenticated` nas tabelas públicas.
- Concedidos a `authenticated` somente SELECT, INSERT, UPDATE e DELETE.
- Corrigidos os privilégios padrão do papel `postgres` para tabelas futuras.
- Mantidos os privilégios do papel interno `service_role`, que não deve ser usado no cliente.

**Verificação posterior:** nas 14 tabelas públicas, os quatro privilégios CRUD continuam disponíveis para `authenticated`; TRUNCATE, REFERENCES, TRIGGER e MAINTAIN estão negados.

### DB-SEC-002 — Reatribuição de registros entre workspaces

**Problema:** as políticas UPDATE de `field_entries` e `attachments` permitiam que o autor satisfizesse o `WITH CHECK` apenas mantendo seu próprio `author_id`/`created_by`. Isso não impedia que o registro recebesse outro `workspace_id`.

**Correção aplicada:** migração `20261206002744_verdeos_immutable_workspace_id`.

- Criada função `private.prevent_workspace_id_change()`.
- Criado trigger BEFORE UPDATE OF workspace_id em todas as 12 tabelas que possuem `workspace_id`.
- A função rejeita qualquer mudança de tenant com SQLSTATE `42501`.
- A função não é executável diretamente por `anon` ou `authenticated`.

**Verificação posterior:** os 12 triggers estão presentes; a função tem `search_path` vazio e execução negada ao papel `authenticated`. Um teste transacional com tabela temporária confirmou que a tentativa de mudar `workspace_id` é rejeitada e que a mesma atualização sem mudança de tenant é permitida.

## 3. Migrações reconciliadas com o GitHub

O histórico remoto já continha duas migrações que estavam ausentes da branch `evolution/native-platform-foundation`. Seus comandos foram recuperados da tabela de histórico do Supabase e versionados nesta branch:

| Versão | Migração | Resultado |
|---|---|---|
| 20261204031707 | `verdeos_cross_workspace_fk_integrity` | Constraints compostas impedem relações entre registros de workspaces diferentes |
| 20261204031739 | `verdeos_restrict_trigger_function_execution` | Revoga execução direta da função de trigger |
| 20261206002713 | `verdeos_least_privilege_table_grants` | Revoga privilégios excessivos e corrige defaults |
| 20261206002744 | `verdeos_immutable_workspace_id` | Impede alteração do workspace de um registro |

A migração de integridade referencial já estava aplicada e foi confirmada no catálogo do PostgreSQL: as relações entre clientes, locais, áreas, ordens, materiais e anexos utilizam chaves estrangeiras compostas com `workspace_id`.

## 4. Limites da verificação

- Não foram criadas contas de teste nem registros artificiais em tabelas de produção.
- O teste de trigger foi executado em uma transação com tabela temporária e revertido.
- Ainda faltam testes de integração RLS com dois usuários reais/sintéticos em workspaces diferentes.
- Ainda faltam testes completos de Storage, autenticação, recuperação de conta, sincronização e revogação de membro.
- A auditoria não substitui teste de invasão independente.

## 5. Próximas ações

1. Criar suíte automatizada RLS com workspaces A e B e todos os papéis.
2. Revisar grants padrão de outros schemas expostos e futuros objetos.
3. Validar a configuração de schemas expostos pelo PostgREST.
4. Testar revogação de membros e sessões em todos os fluxos.
5. Executar teste de invasão antes de habilitar clientes externos.

**Status:** privilégios excessivos e mutabilidade de tenant corrigidos no banco conectado; arquivos de migração reconciliados em branch de revisão; testes multiusuário e auditoria independente ainda pendentes.
