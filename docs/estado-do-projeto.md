# Estado do projeto

**Última revisão:** 2026-12-06  
**Branch pública:** `main`  
**Fase atual:** fechamento operacional da Fase 3; Fases 1–3 integradas à `main`. A Fase 4 está em branch/PR separada e ainda não foi publicada.

O VerdeOS possui uma aplicação React + TypeScript + Vite com foco local-first na branch `main`. A interface oferece painel, áreas verdes, ordens de serviço, diário de campo, calculadoras, rotinas, materiais e backup/restauração JSON.

A fundação Capacitor 8, Supabase Auth, seleção de workspace e migrations da Fase 3 estão integradas à `main`. O usuário confirmou um fluxo real de confirmação de e-mail e login. Recuperação de senha, SMTP próprio e configuração final de segurança ainda precisam de validação. A existência de schema, RLS ou workflows não comprova sincronização operacional.

## Matriz de capacidades

| Capacidade | Estado na main | Evidência / limite |
|---|---|---|
| Interface web/PWA | Implementada | React/Vite; validar viewports e acessibilidade |
| Áreas verdes | Implementada localmente | Dados no armazenamento do navegador |
| Ordens de serviço | Implementada localmente | Sem sincronização multiusuário |
| Diário de campo | Implementado localmente | Persistência local |
| Calculadoras | Implementadas | Requer testes de domínio/unidades |
| Rotinas | Implementadas localmente | Sem agenda multiusuário |
| Materiais | Controle básico local | Sem estoque central multiempresa |
| Backup JSON | Implementado | Restauração deve ser testada antes de migração |
| Android | Workflow debug disponível | Testes físicos e release pendentes |
| Câmera/GPS nativos | Em evolução | Permissões e ciclo de vida pendentes |
| Supabase Auth | Login/cadastro/workspaces integrados | Confirmação testada pelo usuário; recuperação, SMTP próprio e URL allowlist pendentes |
| Sincronização | Parcial em branch de evolução | Não pronta para produção |
| Multiempresa/RLS | 14 tabelas com RLS e seleção explícita de workspace | Testes automatizados passaram; não equivale a sincronização cloud nem liberação de dados reais |
| Storage | Bucket privado configurado | Fluxo completo de upload/download pendente |
| Financeiro empresarial | Planejado/parcial | Não declarar como módulo comercial pronto |

## Entregas recentes verificadas

- Auditoria inicial de GitHub, CI, código e Supabase.
- PR #19 incorporada em 2026-12-06 por squash: `4303e740f7651be42838c5dcde949475fb9c6688`.
- Workflows Android e Pages alinhados a Node 22 e `npm ci`.
- `package-lock.json` está versionado; os workflows usam `npm ci` para instalação reproduzível.

## Bloqueadores

1. [P0] Dados operacionais ainda não têm criptografia local validada; issue #13 aberta. Namespacing não substitui criptografia em repouso.
2. Modularização do código ainda não foi executada.
3. Configuração Auth operacional pendente: recuperação de senha, SMTP próprio, URL allowlist e proteção contra senhas comprometidas.
4. Testes transacionais automatizados de isolamento multi-tenant passaram; teste independente de intrusão e validação operacional em ambiente multiusuário ainda pendentes.
5. Sincronização integral, tombstones, anexos, conflitos e recuperação pendentes.
6. Testes de recuperação de senha, SMTP externo e redirect web/Android pendentes.
7. Testes reais de Storage pendentes.
8. Manter lockfile e instalação `npm ci` reproduzíveis nos workflows; a base atual já está versionada.
9. Validar APK em aparelho Android físico e manter testes de release separados do build debug.
10. Testes automatizados abrangentes, lint e E2E pendentes.

## Critério para declarar uma capacidade disponível

A funcionalidade precisa estar implementada, persistir corretamente, validar permissões no backend, tratar erros e estados vazios, ser responsiva, possuir testes e documentação e ter sido validada no ambiente de destino.

O alerta atual do Supabase Security Advisor é `Leaked Password Protection Disabled`. O SMTP padrão do Supabase serve apenas a testes com destinatários autorizados e tem limites de envio; não é configuração adequada para cadastro público. A Fase 4 permanece na PR #24 e ainda não está na versão publicada.

Para histórico detalhado, branches, migrations, decisões e próxima tarefa, consulte [VERDEOS_PROJECT_STATUS.md](./VERDEOS_PROJECT_STATUS.md).
