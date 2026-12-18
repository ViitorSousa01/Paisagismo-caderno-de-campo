# Estado do projeto

**Última revisão:** 2026-12-06  
**Branch pública:** `main`  
**Fase atual:** Fase 2 — Arquitetura, documentação e organização técnica.

O Arboris Verde possui uma aplicação React + TypeScript + Vite com foco local-first na branch `main`. A interface oferece painel, áreas verdes, ordens de serviço, diário de campo, calculadoras, rotinas, materiais e backup/restauração JSON.

A fundação Capacitor 8, integração Supabase e migrations estão em branches de evolução e ainda não estão integralmente consolidadas na versão pública. A existência de schema, RLS ou workflows não comprova fluxos completos de autenticação, sincronização e operação multiempresa.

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
| Supabase Auth | Preparação em branch de evolução | Fluxos ponta a ponta pendentes |
| Sincronização | Parcial em branch de evolução | Não pronta para produção |
| Multiempresa/RLS | Schema e políticas no projeto conectado | Testes negativos e seleção de workspace pendentes |
| Storage | Bucket privado configurado | Fluxo completo de upload/download pendente |
| Financeiro empresarial | Planejado/parcial | Não declarar como módulo comercial pronto |

## Entregas recentes verificadas

- Auditoria inicial de GitHub, CI, código e Supabase.
- PR #19 incorporada em 2026-12-06 por squash: `4303e740f7651be42838c5dcde949475fb9c6688`.
- Workflows Android e Pages alinhados a Node 22 e `npm ci`.
- A branch principal ainda não possui `package-lock.json` versionado.

## Bloqueadores

1. Armazenamento local atual não oferece isolamento por workspace nem criptografia de dados operacionais.
2. Modularização do código ainda não foi executada.
3. Seleção explícita de workspace e autorização ponta a ponta pendentes.
4. Testes RLS com múltiplos usuários/workspaces pendentes.
5. Sincronização integral, tombstones, anexos, conflitos e recuperação pendentes.
6. Configuração e testes completos de Auth/OAuth pendentes.
7. Testes reais de Storage pendentes.
8. Lockfile versionado e instalação reproduzível pendentes.
9. Revalidar workflow Android pós-merge da PR #19.
10. Testes automatizados abrangentes, lint e E2E pendentes.

## Critério para declarar uma capacidade disponível

A funcionalidade precisa estar implementada, persistir corretamente, validar permissões no backend, tratar erros e estados vazios, ser responsiva, possuir testes e documentação e ter sido validada no ambiente de destino.

Para histórico detalhado, branches, migrations, decisões e próxima tarefa, consulte [ARBORIS_VERDE_PROJECT_STATUS.md](./ARBORIS_VERDE_PROJECT_STATUS.md).
