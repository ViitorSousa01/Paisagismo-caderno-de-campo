# Supabase migrations e testes

## Histórico reconciliado

Os 15 arquivos em `supabase/migrations/` foram recuperados da branch `security/supabase-privilege-hardening` e renomeados para os identificadores de versão e nomes que constam em `supabase_migrations.schema_migrations` no projeto conectado.

A reconciliação de versão/nome foi conferida contra a listagem remota em 2026-12-06:
- 9 migrations iniciais (`verdeos_initial_schema` até `verdeos_google_profile_metadata`), cujos arquivos de origem estavam nomeados `0001` a `0009` na branch de origem;
- 4 migrations posteriores com timestamp já correspondente ao histórico remoto;
- 2 migrations adicionais de proteção do proprietário primário, aplicadas e verificadas em transação.

Os arquivos foram recuperados para versionamento; não foram aplicados nem reaplicados no banco. Antes de executar qualquer comando de deploy, comparar `supabase migration list` local/remoto e verificar que as 15 versões aparecem como aplicadas. Nunca renomear versões já registradas nem executar novamente as migrations no projeto de produção.

## Teste de baseline de segurança

`tests/security_baseline.sql` consulta somente metadados e valida integridade de FKs compostas por workspace, RLS habilitado, grants de funções, triggers de atualização, funções privilegiadas e Storage privado. Foi executado como consulta read-only no projeto conectado em 2026-12-06 e retornou `Arboris Verde security baseline: PASS`.

Esse teste é estrutural. Não substitui testes de autorização positivos/negativos com duas identidades e dois workspaces em ambiente isolado.


## Teste transacional de isolamento e propriedade

`tests/tenant_isolation_transaction.sql` cria três identidades sintéticas, verifica isolamento de linhas e Storage, papel viewer, imutabilidade de `workspace_id`, bloqueio de transferência/remoção do proprietário primário e exclusão em cascata. Todas as fixtures são revertidas com `ROLLBACK`. Última execução no projeto conectado: PASS.
