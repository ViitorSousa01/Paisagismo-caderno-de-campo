# VERDEOS — Estado oficial do projeto

**Revisado em:** 2026-12-06  
**Fase atual:** 3 — Core, autenticação, organizações e segurança  
**Última fase concluída:** 2 — Arquitetura, documentação e organização técnica  
**Branch pública de referência:** `main`  
**Branch desta etapa:** `security/phase-3-core-auth-workspaces`  
**Repositório:** https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo

> Este documento é a fonte operacional de continuidade. Distingue código presente, evidência verificada, trabalho em branches e planejamento. A presença de uma tabela, migration, tela ou documento não comprova por si só que um fluxo esteja pronto para usuários.

## 1. Visão e objetivo

O VerdeOS é uma plataforma integrada para jardinagem, paisagismo e gestão de áreas verdes, destinada a profissionais autônomos, paisagistas, empresas, condomínios, clubes, equipes de manutenção e gestores.

A plataforma deve conectar operação de campo e gestão empresarial em uma experiência mobile-first, com suporte multiempresa, multiusuário, permissões por função, armazenamento confiável, modo offline e sincronização controlada.

Ciclo operacional: cadastrar local e área → inspecionar → planejar → programar → executar → registrar evidências → acompanhar custos, materiais e resultados.

## 2. Estado executivo

- `main` preserva a versão pública React + TypeScript + Vite; a PR #21 em branch isolada adiciona Supabase Auth, seleção de workspace e isolamento local por usuário/workspace.
- A aplicação pública contém painel, áreas verdes, ordens de serviço, diário de campo, calculadoras, rotinas, materiais e backup/restauração JSON.
- A fundação Android/Capacitor e a integração Supabase estão em validação na PR #21; ainda não foram incorporadas à `main`.
- O projeto Supabase conectado está ativo. Foram observadas 14 tabelas públicas, todas com RLS habilitado, 15 migrations aplicadas e versionadas na PR #21 com os mesmos pares `version/name`, bucket privado `verdeos-files` e zero registros nas tabelas públicas no momento da consulta.
- Supabase Security Advisor não retornou findings nas consultas realizadas. As políticas RLS estão presentes nas 14 tabelas públicas; ainda faltam testes de isolamento com duas identidades.
- O banco ativo e as migrations da PR #21 foram reconciliados por versão/nome; a suíte estrutural de segurança retornou PASS. O schema ainda precisa de testes de autorização com identidades isoladas.

## 3. Fases e andamento

| Fase | Descrição | Estado |
|---|---|---|
| 1 | Auditoria e consolidação do projeto | Concluída como auditoria inicial; pendências registradas |
| 2 | Arquitetura, documentação e organização técnica | Concluída e mesclada na main pela PR #20 |
| 3 | Core, autenticação, organizações e segurança | Cliente implementado na PR #21; validação de RLS, Auth e migrations pendente |
| 4 | Experiência mobile e interface | Pendente |
| 5 | Caderno de campo e paisagismo | Pendente |
| 6 | Operações e equipes | Pendente |
| 7 | Offline e sincronização | Pendente |
| 8 | Materiais, estoque e equipamentos | Pendente |
| 9 | Inteligência, relatórios e financeiro operacional | Pendente |
| 10 | Preparação comercial, monitoramento e evolução inteligente | Pendente |

A Fase 1 está concluída apenas como diagnóstico inicial. Consolidação de branches, revisão de testes e reconciliação da fundação de nuvem continuam pendentes. Isso não autoriza incorporar automaticamente a branch de evolução.

## 4. Entregas verificadas

### GitHub e CI

- Repositório oficial localizado e acessível com permissões administrativas.
- Branch principal identificada como `main`.
- PR #19 revisada e incorporada por squash em 2026-12-06.
- Commit de merge: `4303e740f7651be42838c5dcde949475fb9c6688`.
- Workflows Android e Pages alinhados a Node 22 e `npm ci`, gerando temporariamente o lockfile no runner até que um lockfile seja versionado.
- Actions de terceiros alteradas na PR #19 fixadas em SHAs.
- Execuções de validação e segurança na cabeça da PR #19 terminaram com sucesso.
- A execução Android antiga na `main` havia falhado com Node 20; a correção foi incorporada, mas deve ser confirmada por execução pós-merge.

### Supabase

Verificado por consultas somente de leitura ao projeto conectado:

- 14 tabelas no schema `public`, todas com RLS habilitado.
- 13 migrations aplicadas no projeto conectado.
- Bucket `verdeos-files` privado, limite de 10 MB, JPEG, PNG, WebP e PDF.
- Políticas RLS presentes em tabelas públicas e Storage.
- Funções privilegiadas examinadas usam schema privado e `search_path` vazio.
- Triggers de imutabilidade de `workspace_id` em tabelas multiempresa.
- Nenhum finding retornado pelo Supabase Advisor nas consultas de segurança, performance e saúde.
- Nenhum registro nas tabelas públicas no momento da auditoria.

Limites: não foram realizados testes de penetração, testes automatizados com dois usuários/workspaces, validação completa de Auth/OAuth, nem testes reais de upload/download. Não foi feita alteração de dados ou configuração em produção.

## 5. Branches e pull requests relevantes

| Referência | Estado observado | Tratamento |
|---|---|---|
| `main` | Branch principal | Preservada; recebeu apenas o merge autorizado da PR #19 |
| `security/phase-3-workflow-alignment` / PR #19 | Incorporada | Squash merge em `4303e740` |
| PR #20 | Mesclada em 2026-12-06 | Documentação da Fase 2 e correção do caminho do artefato Pages incorporadas à `main` |
| `evolution/native-platform-foundation` | Divergente: 107 commits à frente e 15 atrás da `main` na comparação anterior ao merge da PR #19 | Não incorporar em bloco; reconciliar e revisar por partes |
| `refactor/architecture` | Branch de trabalho existente | Cinco testes aprovados e um teste de fumaça reprovado na execução examinada |
| PR #1 | Aberta, Draft na consulta anterior | Não incorporar sem revisão de escopo e reconciliação |
| PR #12 | Aberta na consulta anterior | Revisar sobreposição e histórico antes de qualquer decisão |
| PR #18 | Incorporada na frente de evolução / histórico do repositório | Preservar migrations e correções; reconciliar com a linha principal |

Estados de PR e branches devem ser reconsultados antes de decisões futuras.

## 6. Problemas conhecidos e riscos

### Bloqueadores de produto e segurança

1. A versão atual em `main` persiste dados em `localStorage` global. Na PR #21, os namespaces são separados por usuário/workspace, mas `localStorage` não é criptografia nem barreira contra acesso ao dispositivo.
2. A sincronização da branch de evolução anterior cobre apenas parte das entidades e não demonstra sincronização integral de anexos, exclusões/tombstones e recuperação após falhas; PR #21 não habilita sincronização cloud.
3. A seleção explícita de workspace e a revalidação de membership foram implementadas na PR #21; falta validação ponta a ponta com contas reais em ambiente isolado.
4. Não há suíte completa demonstrando isolamento entre duas organizações com testes positivos e negativos.
5. Autenticação e provedores OAuth precisam de configuração e validação ponta a ponta antes de liberação.
6. Upload, download, autorização e ciclo de vida de anexos precisam de testes reais com Storage privado.
7. Não há lockfile versionado na `main`; workflows geram lockfile temporário, o que não assegura instalações reproduzíveis entre ambientes.
8. A aplicação principal permanece concentrada em `src/App.tsx`; a modularização ainda não foi executada.
9. A branch `refactor/architecture` possui um teste de fumaça reprovado e não deve ser incorporada sem diagnóstico.
10. Um workflow Android anterior na `main` falhou por HTTP 429 do Maven Central. A validação da PR #21 já concluiu um build Android com sucesso em um commit anterior; o rerun com a versão atual do Vitest está em andamento.
11. Exclusão de workspace pode propagar exclusões em cascata; retenção, confirmação e recuperação precisam ser definidas antes de disponibilizar a operação.
12. Não foi possível confirmar as regras de proteção da branch `main`.

### Qualidade e manutenção

- Existem índices não utilizados no banco observado; não removê-los sem evidência de uso e análise de plano.
- Foram observados avisos informativos de índices ausentes para algumas chaves estrangeiras; avaliar com consultas reais antes de criar índices.
- A auditoria atual reporta três vulnerabilidades moderadas transitivas em `workbox-build` (`glob` e `minimatch`); nenhuma high/critical foi reportada. Não forçar overrides incompatíveis sem correção upstream.
- CI estática não substitui testes funcionais, de autorização e em dispositivo físico.

## 7. Decisões arquiteturais vigentes

1. Manter monólito modular enquanto os limites de domínio e escala não justificarem serviços separados.
2. Manter React + TypeScript + Vite no cliente e Capacitor para Android.
3. Usar Supabase Auth, PostgreSQL e Storage privado como serviços de backend.
4. Tratar workspace como limite de tenant; leituras e escritas multiempresa devem ser validadas no backend com RLS e integridade referencial.
5. Nunca expor `service_role`, segredos administrativos ou credenciais privadas no cliente, APK ou variáveis `VITE_*`.
6. Separar apresentação, casos de uso, domínio e adaptadores de infraestrutura.
7. Offline-first exige banco local estruturado, fila de operações, identificadores estáveis, idempotência, controle de versão, tombstones e resolução explícita de conflitos. `localStorage` não será a solução final para dados operacionais.
8. Preservar exportação/restauração e criar migração local→conta/nuvem com backup, prévia, consentimento e rollback.
9. Solicitar permissões nativas (câmera, localização e arquivos) no contexto de uso e com finalidade explícita.
10. Toda funcionalidade deve demonstrar persistência, autorização, responsividade, tratamento de erro, testes e documentação antes de ser declarada pronta.

## 8. Estrutura modular de destino

A estrutura abaixo é direção arquitetural, não descrição da estrutura já implementada:

```text
src/
  app/                 # bootstrap, rotas, providers e composição
  core/                # identidade, workspace, permissões e utilitários
  modules/
    field-journal/
    plant-catalog/
    green-areas/
    maintenance/
    work-orders/
    scheduling/
    customers-contracts/
    teams/
    inventory/
    equipment/
    operational-finance/
    reports/
    administration/
    intelligence/
  shared/
    ui/
    forms/
    validation/
    errors/
  infrastructure/
    local/
    supabase/
    storage/
    sync/
    native/
  test/
```

Regras: módulos não importam internals de outros módulos; integração ocorre por contratos e serviços de aplicação. `core` não depende de módulos de negócio. `infrastructure` implementa interfaces consumidas pelos casos de uso. A interface não acessa Supabase diretamente em componentes.

## 9. Entidades de domínio previstas

- Identidade: profile, workspace, workspace_member, role/permission.
- Relacionamento comercial: client, contract, site/unit.
- Paisagismo: green_area, plant/species, inspection, maintenance_plan.
- Execução: work_order, field_entry, attachment, schedule/event.
- Recursos: material, material_movement, tool/equipment, maintenance_record.
- Gestão: quote, operational_cost, productivity_metric, report.
- Plataforma: subscription, audit_event, sync_operation, device_installation.

O schema atual não cobre todas as entidades previstas. Evoluções devem ocorrer por migrations rastreáveis e testadas, sem supor que cada entidade planejada já exista.

## 10. Estratégia de validação

Antes de cada PR relevante:
- instalação limpa com lockfile versionado;
- typecheck e build;
- lint e testes unitários/integrados;
- testes de regras de domínio e validação;
- testes RLS com usuários e workspaces distintos;
- testes de Storage e autorização de arquivos;
- testes de migração, backup e restauração;
- testes de sincronização com rede intermitente, repetição, conflito e exclusão;
- responsividade em viewports móveis e desktop;
- testes Android físico para recursos nativos;
- revisão de dependências, segredos e permissões de CI.

Um check verde de CI não significa que o produto esteja comercialmente pronto.

## 11. Histórico desta etapa

### Fase 1 — Auditoria inicial

Concluído e verificado:
- inventário do repositório, branch principal, branches e PRs;
- leitura dos arquivos centrais, scripts e workflows;
- consulta ao estado do Supabase, tabelas, RLS, funções, triggers, Storage e migrations;
- identificação dos riscos de armazenamento local, workspace, sincronização, testes e CI;
- merge autorizado da PR #19.

### Fase 2 — Arquitetura e documentação

Concluída e incorporada à main pela PR #20:
- consolidação da arquitetura modular de destino;
- correção do workflow Pages para publicar `dist/`;
- retry e diagnóstico do erro HTTP 429 no workflow Android;
- documentação dos limites entre implementado e planejado;
- definição dos contratos de domínio, multiempresa e sincronização;
- atualização do status oficial e guias técnicos.

## 12. Próxima tarefa exata

Concluir a validação da PR #21, aguardar o build Android mais recente, reconciliar as 13 migrations aplicadas com arquivos versionados e executar testes positivos/negativos de RLS com duas identidades em ambiente isolado. Nenhuma alteração em Auth/RLS/Storage/dados de produção será feita sem autorização específica.

## 13. Autorizações

- PR #19: autorização concedida e executada; merge confirmado.
- PR #20: incorporada por squash em `d9ae3460eafa02a8754261779eed664603e60025` após autorização explícita.
- PR #21: aberta em Draft; não mesclada. O merge exige validação completa e autorização específica.
- Incorporação das PRs #1 e #12: não autorizada por esta etapa; requer revisão individual.
- Migrations, alteração de dados, Auth/RLS em produção, publicação comercial e release: exigem autorização específica.

## 12. Histórico e estado atual da Fase 3 (2026-12-06)

### Auditoria inicial do backend

- Projeto Supabase conectado: PostgreSQL 17, estado ativo/saudável.
- Foram observadas 14 tabelas públicas, todas com RLS habilitado, 13 migrations registradas, bucket privado `verdeos-files`, funções privadas de segurança e trigger de cadastro que cria profile, workspace, membership owner e assinatura.
- A consulta inicial encontrou zero usuários, workspaces e memberships. Nenhum usuário de teste foi criado.
- A árvore atual do repositório não contém `supabase/migrations`; os 13 registros aplicados no projeto não têm arquivos SQL correspondentes versionados na branch. Não executar DDL até reconciliar esse histórico.
- Nenhuma alteração em Auth, banco, Storage, políticas, chaves ou dados de produção foi realizada.

### Entrega atual — PR #21 (Draft)

- Branch: `security/phase-3-core-auth-workspaces`, alinhada à `main`.
- PR: https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/pull/21
- Cliente Supabase tipado com tipos TypeScript gerados do schema público.
- Fluxos de login, cadastro, logout, recuperação e atualização de senha.
- Seleção explícita de workspace e validação de memberships com identidade autenticada.
- Dados locais do caderno e estimativas separados por usuário + workspace. Dados globais antigos permanecem intactos e podem ser exportados; não há importação automática.
- Capacidades de papel descritas em helper e políticas RLS existentes no backend; o helper de UI não substitui RLS.
- Testes unitários cobrem namespace e capacidades básicas.
- CodeQL, Gitleaks e auditoria npm sem advisories high/critical passaram na execução `47596222319`. Permanecem três advisories moderados transitivos em Workbox.
- Build web, typecheck, testes unitários e build Android debug passaram na execução `47596222356` (commit de código `77cd2db`). O head atual contém apenas atualizações documentais.
- O lockfile ainda é gerado temporariamente no CI e não está versionado.

### Critérios ainda pendentes para encerrar a Fase 3

2. Criar/usar ambiente isolado para testes positivos e negativos de RLS com duas identidades e múltiplos workspaces.
3. Recuperar e reconciliar os 13 arquivos SQL de migration aplicados com o histórico versionado; não fabricar migrations nem aplicar baseline sem revisão.
4. Validar confirmação de e-mail, reset, redirect URLs, SMTP e retorno ao app Android.
5. Testar Storage privado com autorização e isolamento de anexos.
6. Versionar lockfile e revisar as três dependências transitivas moderadas quando houver atualização upstream compatível.
7. Revisão final de segurança e autorização específica para merge da PR #21.

**Estado:** Fase 3 permanece em andamento. Nenhuma alteração em produção foi realizada. PR #21 continua Draft e não foi mesclada.


## Atualização de estado — 2026-12-06 (PR #21)

- PR #21 continua aberta em Draft, base `main`, branch `security/phase-3-core-auth-workspaces`; head consultado `2b26b1db263837944950a65cfd491f615e06fc80` (13 commits à frente, 0 atrás).
- Workflows Validate VerdeOS (`47596657541`) e VerdeOS Security (`47596657525`) concluíram com sucesso no head consultado. Build web, testes e build Android foram aprovados; CodeQL, Gitleaks e auditoria npm sem high/critical também passaram.
- O relatório npm ainda contém três advisories moderados transitivos em Workbox; não foram ignorados nem corrigidos com overrides sem prova de compatibilidade.
- A lista do Supabase confirmou 15 migrations aplicadas e os mesmos 15 pares versão/nome versionados na PR. A suíte estrutural executada no banco retornou `VerdeOS security baseline: PASS`; Security Advisor sem findings.
- O bucket `verdeos-files` é privado; as quatro políticas de Storage para usuários autenticados foram conferidas. Ainda falta teste de autorização real com duas identidades.
- A aplicação usa `emailRedirectTo` explícito em cadastro e recuperação; web respeita o base path e Android usa URL web hospedada para concluir o fluxo no navegador. O painel Supabase ainda precisa ter Site URL/redirect allowlist compatíveis e SMTP operacional verificados.
- Não há usuários nem dados operacionais no projeto conectado. Não foram criadas contas de teste ou registros persistentes. Testes transacionais positivos/negativos com três identidades sintéticas passaram em transação revertida; não foram criadas contas persistentes.
- O `package-lock.json` foi gerado no CI e está versionado. Os workflows agora usam `npm ci` sem gerar lockfile temporário.
- Conclusão: Fase 3 permanece em validação operacional. Código e CI estão aprovados; antes de encerrar faltam confirmação do painel de Auth/SMTP/redirects, teste ponta a ponta de confirmação/reset e isolamento Storage/RLS em ambiente de teste, além de lockfile versionado.


## Evidência adicional de segurança — 2026-12-06

- Executado `supabase/tests/tenant_isolation_transaction.sql` no banco conectado. Duas identidades sintéticas foram criadas apenas dentro de uma transação e revertidas com `ROLLBACK`.
- Resultado: `VerdeOS tenant and Storage isolation transaction test: PASS (all fixtures rolled back)`. O teste validou workspace_type vindo dos metadados de cadastro, associação owner pelo trigger, leitura entre tenants, bloqueio de insert cruzado, imutabilidade de workspace_id, isolamento do bucket privado e bloqueio de escrita/upload para viewer.
- Consulta posterior confirmou zero usuários, workspaces e clientes de teste persistidos.


## Hardening adicional de propriedade — 2026-12-06

- Corrigido o risco de o proprietário transferir `workspaces.owner_id` diretamente ou remover/rebaixar a própria membership primária.
- Aplicadas e versionadas as migrations `20261206021859_protect_workspace_owner_invariant` e `20261206021941_allow_workspace_owner_cascade_delete`.
- O teste transacional ampliado validou bloqueio de transferência, remoção e rebaixamento do proprietário, além da exclusão normal do workspace com cascata.
- Resultado: `VerdeOS tenant, ownership and Storage isolation test: PASS (all fixtures rolled back)`. Consulta posterior confirmou zero usuários, workspaces, clientes e objetos Storage de teste persistidos.
