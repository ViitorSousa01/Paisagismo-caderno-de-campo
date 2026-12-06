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
- O projeto Supabase conectado está ativo. Foram observadas 14 tabelas públicas, todas com RLS habilitado, 13 migrations aplicadas, bucket privado `verdeos-files` e zero registros nas tabelas públicas no momento da consulta.
- Supabase Security Advisor não retornou findings nas consultas realizadas. As políticas RLS estão presentes nas 14 tabelas públicas; ainda faltam testes de isolamento com duas identidades.
- O banco ativo e as migrations da branch de evolução não devem ser considerados automaticamente iguais ao estado versionado em `main`.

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
| `docs/phase-2-architecture-governance` / PR #20 | Aberta, CI em execução | Documentação da Fase 2 e correção do caminho do artefato Pages |
| `evolution/native-platform-foundation` | Divergente: 107 commits à frente e 15 atrás da `main` na comparação anterior ao merge da PR #19 | Não incorporar em bloco; reconciliar e revisar por partes |
| `refactor/architecture` | Branch de trabalho existente | Cinco testes aprovados e um teste de fumaça reprovado na execução examinada |
| PR #1 | Aberta, Draft na consulta anterior | Não incorporar sem revisão de escopo e reconciliação |
| PR #12 | Aberta na consulta anterior | Revisar sobreposição e histórico antes de qualquer decisão |
| PR #18 | Incorporada na frente de evolução / histórico do repositório | Preservar migrations e correções; reconciliar com a linha principal |

Estados de PR e branches devem ser reconsultados antes de decisões futuras.

## 6. Problemas conhecidos e riscos

### Bloqueadores de produto e segurança

1. A versão pública persiste dados operacionais em `localStorage`; isso não oferece criptografia local nem isolamento por identidade/workspace.
2. A sincronização da branch de evolução cobre apenas parte das entidades e não demonstra sincronização integral de anexos, exclusões/tombstones e recuperação após falhas.
3. A seleção de workspace precisa ser explícita e persistida com validação no servidor; não se deve selecionar arbitrariamente a primeira associação.
4. Não há suíte completa demonstrando isolamento entre duas organizações com testes positivos e negativos.
5. Autenticação e provedores OAuth precisam de configuração e validação ponta a ponta antes de liberação.
6. Upload, download, autorização e ciclo de vida de anexos precisam de testes reais com Storage privado.
7. Não há lockfile versionado na `main`; workflows geram lockfile temporário, o que não assegura instalações reproduzíveis entre ambientes.
8. A aplicação principal permanece concentrada em `src/App.tsx`; a modularização ainda não foi executada.
9. A branch `refactor/architecture` possui um teste de fumaça reprovado e não deve ser incorporada sem diagnóstico.
10. O workflow Android pós-merge falhou por limitação HTTP 429 do Maven Central; retry em andamento. Não há evidência de falha de código Gradle até o ponto observado.
11. Exclusão de workspace pode propagar exclusões em cascata; retenção, confirmação e recuperação precisam ser definidas antes de disponibilizar a operação.
12. Não foi possível confirmar as regras de proteção da branch `main`.

### Qualidade e manutenção

- Existem índices não utilizados no banco observado; não removê-los sem evidência de uso e análise de plano.
- Foram observados avisos informativos de índices ausentes para algumas chaves estrangeiras; avaliar com consultas reais antes de criar índices.
- Foram observadas três vulnerabilidades moderadas em dependências transitivas do Workbox na auditoria anterior; reexecutar auditoria após consolidar lockfile.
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

## 12. Fase 3 — diagnóstico inicial (2026-12-06)

Branch de trabalho: `security/phase-3-core-auth-workspaces`, alinhada diretamente à `main` após o merge da PR #20. PR #21 permanece Draft e não foi mesclada.

Auditoria somente leitura registrada em `docs/auditoria-fase-3-identidade-workspaces.md`.

Verificado no projeto Supabase conectado: PostgreSQL 17, 14 tabelas públicas com RLS habilitado, 13 migrations registradas, bucket privado `verdeos-files`, trigger de cadastro que cria perfil/workspace/membership owner/assinatura e zero usuários/workspaces/memberships no momento da consulta. Nenhuma alteração em Auth, banco, Storage, políticas, chaves ou dados foi realizada nesta etapa.

Bloqueadores principais: a `main` ainda não inclui `@supabase/supabase-js` nem fluxo de autenticação; dados locais permanecem em chaves globais de `localStorage`; o sync encontrado em branch de evolução seleciona automaticamente a primeira associação de workspace; PR #11 e PR #12 são Drafts encadeadas sobre branches de evolução e não devem ser mescladas em bloco.

Próxima tarefa: implementar cliente Supabase seguro, camada de sessão/autenticação e carregamento de memberships com seleção explícita de workspace, em branch isolada. Testes de duas identidades devem ocorrer em ambiente local/branch de desenvolvimento, nunca criando usuários de teste no projeto de produção. Alterações de Auth/RLS/Storage/migrations em produção exigem autorização específica.

### Primeira entrega de implementação — PR #21 (Draft)

- Branch: `security/phase-3-core-auth-workspaces`.
- PR #21 aberta como Draft, agora direcionada à `main` após o merge da Fase 2: https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/pull/21.
- Adicionado `@supabase/supabase-js@2.120.0` fixado em versão exata.
- Criado cliente browser/mobile usando somente `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`; criado `.env.example` sem credenciais.
- Criado `AuthProvider` com observação de sessão e métodos de login, cadastro, logout e recuperação de senha; provider montado no bootstrap React.
- Criado serviço que lista workspaces pelas memberships da identidade autenticada e revalida membership, sem selecionar automaticamente o primeiro workspace.
- Nenhuma UI de login/cadastro/seletor foi ligada ao fluxo principal ainda. Dados locais continuam sem isolamento por identidade; não habilitar sincronização nem multiusuário até resolver esse bloqueio.
- Após o merge da PR #20, a PR #21 foi redirecionada para `main`. Os workflows Validate VerdeOS e VerdeOS Security foram disparados para o commit de merge da Fase 2; a validação da PR #21 deve ser conferida no head atual antes de qualquer merge.
- Nenhuma alteração em produção no Supabase; nenhum usuário de teste; nenhuma migration; nenhuma configuração de Auth/RLS/Storage alterada.


### Fechamento da Fase 2 — 2026-12-06

- Autorização do usuário recebida para merge da PR #20.
- PR #20 incorporada à `main` por squash; commit: `d9ae3460eafa02a8754261779eed664603e60025`.
- Checks da PR #20: Validate VerdeOS e VerdeOS Security concluídos com sucesso.
- PR #21 redirecionada de `docs/phase-2-architecture-governance` para `main`.
- Workflows de push na `main` disparados após o merge e estavam em execução na última consulta; publicação do Pages e build pós-merge ainda precisam de confirmação.


## 14. Fase 3 — implementação e bloqueios atuais

Consultar [auditoria e entrega da Fase 3](./fase-3-identidade-workspaces.md). PR #21 adiciona login/cadastro/reset, seleção de workspace, namespace local por usuário/workspace, tipos gerados do schema público e testes unitários de isolamento. O build web, typecheck e testes passaram na execução `47596222356`; CodeQL, Gitleaks e auditoria de dependências passaram na execução `47596222319`. O build Android dessa execução ainda está em andamento; um build Android anterior na mesma branch passou. A auditoria npm ainda reporta três vulnerabilidades moderadas transitivas em `workbox-build` (`glob`/`minimatch`), sem advisories high/critical. O lockfile ainda é gerado temporariamente no CI e não está versionado.

A Fase 3 não está concluída: faltam teste RLS com duas identidades em ambiente isolado, reconciliação das 13 migrations aplicadas (sem arquivos `supabase/migrations` no repositório), validação de redirect/SMTP/Auth em preview e Android, e aprovação final. Nenhuma alteração em produção foi realizada.
