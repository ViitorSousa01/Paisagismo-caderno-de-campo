# Arquitetura do Arboris Verde

**Status:** arquitetura-alvo documentada; implementação parcial.  
**Referência de estado:** [ARBORIS_VERDE_PROJECT_STATUS.md](./ARBORIS_VERDE_PROJECT_STATUS.md)

## 1. Objetivo e princípios

O Arboris Verde é um monólito modular para operação de jardinagem, paisagismo e gestão de áreas verdes. Deve atender desde o profissional individual até empresas, condomínios, clubes e equipes.

Princípios:
- domínio de negócio explícito e módulos coesos;
- mobile-first e acessibilidade;
- offline-first sem perda silenciosa de dados;
- multiempresa com isolamento aplicado no backend;
- privilégio mínimo e segurança por padrão;
- persistência e sincronização auditáveis;
- evolução incremental, com compatibilidade e migrations rastreáveis;
- nenhuma complexidade distribuída sem justificativa operacional.

## 2. Stack e responsabilidade por camada

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Cliente web | React + TypeScript + Vite | Interface, composição e experiência |
| Android | Capacitor 8 | Empacotamento e ponte para recursos nativos |
| Identidade | Supabase Auth | Cadastro, sessão, recuperação e identidade |
| API/Banco | Supabase + PostgreSQL | Persistência, integridade, autorização e consultas |
| Autorização | PostgreSQL RLS | Isolamento por workspace e papel |
| Arquivos | Supabase Storage privado | Fotos, documentos e anexos |
| Testes | Vitest/Testing Library (a consolidar) | Domínio, componentes e integração |
| CI | GitHub Actions | Build, validações, segurança e artefatos de teste |

A versão pública atual ainda é local-first e usa `localStorage`. A integração de nuvem, migrations e fundação Capacitor foram desenvolvidas em branch de evolução. A tabela descreve a stack-alvo, não declara todos os fluxos como prontos.

## 3. Arquitetura lógica

```mermaid
flowchart TB
  USER[Profissional / equipe / gestor] --> UI[React UI]
  UI --> APP[Casos de uso]
  APP --> DOMAIN[Domínio e regras]
  APP --> PORTS[Portas / contratos]
  PORTS --> LOCAL[Persistência local]
  PORTS --> CLOUD[Gateway Supabase]
  PORTS --> FILES[Gateway Storage]
  PORTS --> DEVICE[Adaptador Capacitor]
  LOCAL <--> SYNC[Motor de sincronização]
  SYNC <--> CLOUD
  CLOUD --> AUTH[Supabase Auth]
  CLOUD --> DB[(PostgreSQL + RLS)]
  FILES --> BUCKET[Bucket privado]
```

Regras:
1. Componentes React não executam consultas Supabase diretamente.
2. Casos de uso dependem de interfaces, não de SDKs concretos.
3. Regras de domínio não dependem de React, browser, Capacitor ou Supabase.
4. Adaptadores implementam contratos de persistência, identidade, arquivos e sincronização.
5. Toda operação remota trata sessão expirada, falta de rede, erro de autorização e conflito.
6. O backend valida tenant e permissões; esconder botões na interface não é controle de segurança.

## 4. Limites dos módulos de negócio

| Módulo | Responsabilidade principal | Entidades centrais |
|---|---|---|
| Core | identidade, workspaces, membros, papéis, preferências | Profile, Workspace, Membership |
| Caderno de campo | registros, vistorias, evidências e histórico | FieldEntry, Inspection, Attachment |
| Catálogo de plantas | espécies, características e referências | Plant, Species, Source |
| Áreas verdes | locais, setores, canteiros, gramados e árvores | Site, GreenArea |
| Manejo técnico | planos, intervenções e recomendações | MaintenancePlan, Treatment, Inspection |
| Ordens de serviço | solicitação, atribuição, execução e aceite | WorkOrder, WorkLog |
| Agenda | eventos, recorrência, prazos e capacidade | ScheduleItem, Recurrence |
| Clientes e contratos | contratantes, unidades, escopo e SLA | Client, Contract, Site |
| Equipes | membros, funções, alocação e produtividade | Team, Membership, Assignment |
| Materiais | catálogo, saldo, lote e movimentação | Material, MaterialMovement |
| Equipamentos | ferramentas, máquinas e manutenção | Equipment, EquipmentMaintenance |
| Financeiro operacional | orçamento, custo, consumo e margem operacional | Quote, CostEntry |
| Relatórios | indicadores e exportações | Report, MetricSnapshot |
| Administração | configurações, auditoria e políticas do workspace | WorkspaceSettings, AuditEvent |
| Inteligência | análise assistida, sugestões e explicabilidade | Insight, Evidence, Feedback |

Os módulos compartilham entidades canônicas. Exemplo: uma ordem referencia workspace, local, área verde, responsável e movimentos de materiais; o diário registra a execução dessa ordem. Não criar cadastros paralelos para a mesma entidade.

## 5. Organização de código proposta

```text
src/
  app/                 # bootstrap, rotas, providers e composição
  core/                # identidade, workspace, autorização e contratos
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

Esta é uma estrutura-alvo. Não representa a organização atual do repositório, que ainda concentra grande parte da interface em `src/App.tsx`. A migração será incremental: extrair um módulo por vez, mantendo comportamento e testes.

### Regras de dependência

- `core` não importa módulos de negócio.
- Um módulo não importa detalhes internos de outro módulo.
- Integrações ocorrem por casos de uso, contratos ou eventos internos tipados.
- `shared` contém apenas utilitários realmente transversais.
- `infrastructure` implementa portas definidas pela aplicação/core.
- Componentes de apresentação não contêm regras críticas de autorização ou cálculo.

## 6. Multiempresa e autorização

O workspace é o tenant. Cada registro pertencente a uma organização deve carregar `workspace_id` e ter integridade referencial composta sempre que houver referência a outra entidade do mesmo tenant.

Modelo conceitual:
- um usuário possui um profile;
- um usuário pode participar de vários workspaces;
- cada membership associa usuário, workspace, papel e estado;
- o usuário seleciona explicitamente o workspace ativo;
- toda operação recebe contexto do workspace e o backend valida membership e papel;
- o cliente nunca escolhe livremente um `workspace_id` sem validação do servidor.

Matriz de papéis sugerida, a validar na Fase 3:

| Papel | Escopo |
|---|---|
| Owner | administração integral do workspace e membros |
| Admin | configurações e gestão operacional, sem poderes de plataforma |
| Manager | coordenação de locais, equipes e ordens |
| Supervisor | inspeção, distribuição e validação de execução |
| Field worker | execução e registros atribuídos |
| Viewer | leitura autorizada |

Papéis e permissões precisam ser implementados como autorização no backend/RLS, não apenas como condicionais na UI. A matriz final deve permitir permissões granulares sem criar dezenas de papéis rígidos.

## 7. Modelo de dados e integridade

O projeto Supabase consultado possui tabelas para profiles, workspaces, workspace_members, subscriptions, clients, sites, green_areas, field_entries, work_orders, maintenance_routines, materials, material_movements, quotes e attachments.

Esse schema é uma fundação, não o modelo final completo. Entidades de plantas, contratos detalhados, equipes, equipamentos, agenda, auditoria e sincronização podem exigir evolução futura por migrations.

Requisitos:
- chaves primárias estáveis;
- `workspace_id` obrigatório em entidades tenant-scoped;
- FKs compostas para impedir referências cruzadas entre workspaces;
- timestamps de criação/atualização;
- autor de criação e trilha de alterações quando necessário;
- constraints para estados, quantidades e unidades;
- exclusão lógica ou política de retenção para registros operacionais;
- migrations pequenas, sequenciais, revisáveis e testadas em ambiente não produtivo.

## 8. Offline-first e sincronização

A solução final não deve usar `localStorage` como banco operacional. Deve adotar armazenamento local estruturado, com transações e migrações de schema, por meio de adaptador adequado ao browser/Capacitor.

Cada mutação offline deve gerar uma operação com:
- `operation_id` UUID;
- `workspace_id` e identidade do autor;
- entidade e identificador estável;
- tipo de operação;
- payload validado;
- versão-base;
- timestamps local e servidor;
- estado pendente, enviada, confirmada, em conflito ou rejeitada;
- tentativas e último erro.

Garantias necessárias:
1. idempotência por `operation_id`;
2. repetição segura após timeout;
3. tombstones para exclusões;
4. cursor/paginação estável;
5. detecção de concorrência por versão;
6. política explícita por tipo de dado para merge ou conflito;
7. anexos em fila separada, com hash, tamanho e estado;
8. checkpoint e recuperação após encerramento do app;
9. não apagar dados locais antes de confirmação remota e backup;
10. resolução compreensível de conflito pelo usuário.

A sincronização não será declarada pronta apenas por enviar e baixar registros em um cenário simples. Testes devem cobrir rede intermitente, duplicidade, edição simultânea, exclusão, troca de workspace, sessão expirada e reinstalação/restauração.

## 9. Segurança e privacidade

- Usar somente chave publicável do Supabase no cliente.
- Nunca incluir `service_role`, tokens administrativos ou segredos em bundle, APK, `VITE_*` ou logs.
- Aplicar RLS em toda tabela exposta.
- Testar acesso negado entre workspaces e papéis.
- Manter Storage privado e emitir URLs assinadas com duração adequada.
- Validar MIME, extensão, tamanho, ownership e workspace no servidor.
- Solicitar câmera, localização e arquivos somente no momento de uso.
- Coletar localização apenas quando a finalidade operacional exigir.
- Minimizar dados pessoais e definir retenção/exportação/exclusão.
- Proteger dados locais sensíveis e chaves com armazenamento seguro do dispositivo; não tratar secure storage de token como criptografia do banco local.

## 10. Estratégia de testes e CI

Obrigatórios por camada:
- unitários de regras de domínio, cálculos, unidades e validação;
- componentes para formulários, navegação, acessibilidade e estados de erro;
- integração para persistência local e adaptadores Supabase;
- testes RLS com pelo menos dois usuários e dois workspaces;
- testes Storage para proprietário, membro, não membro e arquivo inválido;
- testes de sincronização com operações repetidas, conflitos e exclusões;
- smoke/E2E dos fluxos de maior valor;
- build e typecheck;
- lint e auditoria de dependências;
- Android em dispositivo/emulador para permissões, câmera, GPS, armazenamento e lifecycle.

O workflow atual deve ser revalidado após o merge da PR #19. A ausência de lockfile versionado deve ser corrigida em tarefa própria, com instalação limpa e CI reproduzível.

## 11. Decisões arquiteturais e questões abertas

| Decisão | Direção atual | Validação pendente |
|---|---|---|
| Estilo arquitetural | Monólito modular | Confirmar limites ao extrair primeiro módulo |
| Frontend | React + TypeScript + Vite | Modularização incremental |
| Android | Capacitor 8 | Testes físicos e permissões |
| Backend | Supabase | Contratos e fluxos ponta a ponta |
| Tenant | Workspace | Seleção e autorização na Fase 3 |
| Dados offline | Banco local estruturado + outbox | Selecionar tecnologia e testar migração |
| Conflitos | Controle de versão e política por entidade | Definir semântica por domínio |
| Arquivos | Storage privado | Validar uploads e lifecycle |
| Auditoria | Eventos críticos de negócio e segurança | Definir retenção e schema |
| Testes | Vitest + integração + RLS + E2E | Consolidar infraestrutura e cobertura |

## 12. Critério de conclusão arquitetural

A arquitetura será considerada validada quando:
- limites dos módulos estiverem refletidos no código;
- fluxos principais tiverem contratos de aplicação;
- workspace e permissões forem aplicados no backend;
- persistência local e sincronização tiverem semântica documentada e testada;
- migrations e schema forem reproduzíveis;
- build, testes, lint e CI forem executáveis de forma determinística;
- nenhum segredo privilegiado estiver exposto;
- documentação refletir o estado real do código.
