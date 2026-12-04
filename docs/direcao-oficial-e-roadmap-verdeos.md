# VerdeOS — Direção oficial do produto, mapa de execução e roadmap

**Versão:** 1.0  
**Data:** 04/12/2026  
**Status:** documento de referência estratégico e operacional.

> Este documento define a direção permanente do projeto. Novas tarefas, decisões de arquitetura e funcionalidades devem ser avaliadas em relação a esta visão. O objetivo não é criar apenas um caderno digital, mas uma plataforma profissional de gestão de paisagismo e manutenção de áreas verdes.

## 1. Visão e posicionamento

O VerdeOS deve evoluir para uma plataforma especializada que conecte a operação de campo à gestão administrativa e técnica de áreas verdes.

**Ciclo central:** vistoriar → planejar → calcular → programar → executar → registrar → comprovar → analisar → melhorar.

O produto deverá atender progressivamente:
- jardineiros autônomos;
- pequenas e médias empresas de jardinagem e paisagismo;
- condomínios e equipes próprias;
- clubes esportivos, hotéis, hospitais, escolas e universidades;
- empresas de facilities e operações com grandes áreas externas.

O diferencial será unir gestão operacional e conhecimento real de jardinagem, paisagismo, gramados, irrigação, manejo, equipamentos e manutenção.

## 2. Produto-alvo: dois ambientes integrados

### VerdeOS Campo — Android/PWA
- agenda e tarefas do dia;
- ordens de serviço, checklists e instruções;
- diário de campo, vistorias e ocorrências;
- fotos antes/depois e anexos;
- GPS pontual, quando necessário;
- materiais e horas aplicados;
- histórico da área;
- operação offline e sincronização recuperável.

### VerdeOS Gestão — painel web
- clientes, contratos, unidades e locais;
- cadastro técnico e mapa das áreas verdes;
- programação e distribuição dos serviços;
- equipes, papéis e supervisão;
- materiais, estoque, máquinas e ferramentas;
- relatórios, indicadores, custos e orçamentos;
- gestão administrativa e visão de rentabilidade.

Os dois ambientes devem compartilhar identidade, workspaces, permissões, dados e regras de negócio. O painel será otimizado para gestão; o app, para execução no campo.

## 3. Mapa completo de capacidades do produto

### A. Cadastro técnico e geográfico das áreas
- clientes, empreendimentos, unidades e setores;
- jardins, canteiros, gramados, árvores, taludes e sistemas de irrigação;
- área, dimensões, localização, tipo de vegetação e espécies;
- solo, drenagem, relevo, insolação e irrigação, quando conhecidos;
- histórico de poda, corte, adubação, irrigação, plantio, ocorrências e tratamentos;
- fotos históricas e evolução;
- mapas com pontos e polígonos, camadas e setores de manejo (fase avançada).

### B. Operação e ordens de serviço
- abertura, priorização, atribuição e programação;
- serviços recorrentes e planos de manutenção;
- checklists por atividade;
- execução parcial, impedimentos, pendências e aprovação;
- diário de campo e histórico auditável;
- horas, materiais, fotos e evidências;
- relatórios por visita, ordem, área, cliente e período.

### C. Equipes e pessoas
- cadastro, convite e desligamento de membros;
- papéis, permissões e equipes;
- atribuição de tarefas e escalas;
- horas e produtividade por serviço;
- supervisão, ocorrências e histórico;
- trilha de auditoria para ações administrativas.

Não implementar rastreamento contínuo de funcionários. Qualquer uso de localização deve ser pontual, transparente, proporcional e juridicamente adequado.

### D. Inteligência técnica e agronômica
- cadastro botânico e base de conhecimento;
- calculadoras de solo, substrato, mudas, grama, irrigação, insumos, horas e custos;
- planos de manejo e manutenção;
- apoio à vistoria de gramados, plantas, pragas e doenças;
- recomendações contextuais baseadas em espécie, local, histórico e dados disponíveis;
- apoio por IA para organizar observações, levantar hipóteses e produzir relatórios;
- comparação de imagens e evolução.

A IA não poderá apresentar hipótese como diagnóstico confirmado nem inventar dosagens ou prescrições. Orientações sobre defensivos, fertilizantes, segurança e manejo exigem fontes, contexto, limitações e validação humana.

### E. Materiais, estoque, máquinas e ferramentas
- catálogo de materiais, unidades e estoque;
- entradas, saídas, consumo por ordem e alertas;
- equipamentos com marca, modelo, patrimônio e horímetro;
- inspeções, defeitos, manutenção preventiva e corretiva;
- peças, custos, histórico de utilização e responsabilidade.

### F. Gestão comercial, contratos e finanças
- clientes, propostas, orçamentos e contratos;
- composição de custos de mão de obra, materiais, equipamentos e deslocamento;
- margem estimada e rentabilidade por contrato/local;
- contas a receber e recorrência;
- portal do cliente e relatórios compartilhados;
- indicadores gerenciais.

Não tratar o produto como ERP contábil/fiscal sem implementar e validar os requisitos legais correspondentes.

### G. Diferenciais avançados
- GIS com polígonos e camadas de manejo;
- histórico visual inteligente;
- integração meteorológica e alertas contextuais;
- previsão de manutenção baseada em histórico;
- assistência técnica por IA com fontes e incerteza;
- integrações com sistemas externos quando houver demanda comprovada.

## 4. Requisitos transversais obrigatórios

1. **Segurança multiempresa:** isolamento por workspace em banco, Storage e armazenamento local.
2. **Offline-first:** tarefas essenciais continuam funcionando sem internet.
3. **Sincronização recuperável:** fila persistente, retry idempotente, tombstones, conflitos explícitos e observabilidade.
4. **Integridade:** referências entre registros sempre pertencem ao mesmo workspace.
5. **Permissões:** UI e RLS devem aplicar a mesma matriz de papéis; menor privilégio.
6. **Backup e restauração:** fluxo documentado e testado antes do lançamento.
7. **Qualidade:** testes unitários, integração, E2E e validação em dispositivos físicos.
8. **Privacidade:** finalidade, retenção, exportação e exclusão de dados definidas; localização transparente.
9. **Usabilidade de campo:** fluxos curtos, legíveis e resistentes a conexão ruim.
10. **Evolução segura:** migrações versionadas, CI, logs e documentação atualizada.

## 5. Mapa de situação do repositório — 04/12/2026

Este inventário separa o que foi observado no código/documentação do que ainda precisa ser provado em execução. “Existe no código” não significa “pronto para produção”.

| Área | Situação observada | Próximo trabalho |
|---|---|---|
| App web/React | Base existente e build anterior aprovado | Testes funcionais e regressão |
| Capacitor/Android | Integração e build debug existentes | Instalar e testar no Android físico |
| GPS/permissões | Integração inicial existente | Validar concessão, recusa e revogação |
| Dados locais | Namespacing por usuário implementado; JSON ainda em localStorage e sem namespace por workspace | Criptografia/armazenamento protegido, escopo por workspace e migração segura (issue #13) |
| Migração legado | Fluxo explícito e backup documentado/implementado | Testar cenários reais sem perda de dados |
| Supabase/Auth | Integração preparada; autenticação ficou desabilitada no CI | Validar login, sessão, logout e recuperação em projeto de teste |
| Multi-workspace | Tabelas e membership existentes | Seleção explícita e persistência do workspace ativo |
| RLS | Policies e papéis existentes | Matriz completa de testes positivos/negativos |
| Storage/fotos | Bucket privado existente | Upload, download e autorização cross-tenant |
| Sincronização | Pull/push inicial e controle de versões existentes | Fila robusta, retry, conflitos, idempotência e telemetria |
| Exclusões | Não há propagação completa de deletes confirmada | Tombstones e testes offline/multidispositivo |
| Paginação | Pull sem paginação foi identificado | Paginação estável e teste de volume |
| Integridade de FKs | 11 relações tenant-scoped agora usam FKs compostas `(workspace_id, id)`; baseline SQL aprovado | Testes negativos autenticados e revisão contínua de novas relações |
| Permissões UI/RLS | Divergências foram identificadas | Matriz de papéis e atribuição de ordens |
| Clientes e locais | Modelo/tabelas parciais; cobertura de sync incompleta | Inventário e integração completa ao fluxo |
| Ordens/diário/rotinas | Funcionalidades e tabelas existentes | Testes E2E, histórico e atribuição |
| Materiais | Cadastro parcial existente | Movimentações e consumo sincronizados |
| Relatórios PDF | Não comprovado como fluxo completo | Implementar após estabilidade do fluxo operacional |
| Equipes/escala | Estrutura de papéis inicial; módulo completo pendente | Fase de gestão de equipes |
| Máquinas/equipamentos | Não comprovado como módulo completo | Cadastro, horímetro e manutenção |
| Gestão de contratos/financeira | Não comprovado como módulo completo | Fase empresarial |
| GIS avançado | Não implementado como capacidade completa | Fase avançada após validação de clientes |
| IA técnica | Não implementada como produto validado | Só após base técnica, fontes e guardrails |
| Cobrança SaaS | Não implementada | Validar disposição de pagamento antes do billing |
| Testes automatizados | CI de build existente; cobertura de testes insuficiente | Testes unitários, integração e E2E |

### Evidências e limites conhecidos
- A auditoria estática inicial está em `docs/auditoria-tecnica-inicial.md`.
- A estratégia comercial anterior está em `docs/especificacao-produto-comercial.md`.
- O build web e o APK debug passaram em uma execução anterior de CI; isso não comprova instalação nem operação em aparelho real.
- O teste com emulador falhou por timeout de inicialização/dispositivo não encontrado, não por um teste funcional concluído.
- O CI anterior utilizou autenticação desabilitada; portanto, não validou login real nem isolamento de sessões.
- A correção de isolamento local está em revisão na PR #11. Não considerar aprovada/produção até CI e testes reais.
- A auditoria de segurança do banco está em `docs/auditoria-seguranca-verdeos-2026-12-04.md`; o baseline SQL passou e o bucket de Storage foi confirmado privado. O armazenamento operacional no cliente ainda é texto puro em `localStorage` e está bloqueado para dados reais (issue #13).
- O modelo de ameaças e os critérios de liberação estão em `docs/modelo-ameacas-e-requisitos-seguranca.md`; controles pendentes permanecem bloqueadores, não promessas de implementação.
- A auditoria de segurança do banco em 04/12/2026 está em `docs/auditoria-seguranca-verdeos-2026-12-04.md`; as 11 FKs tenant-scoped foram endurecidas e o baseline SQL passou. Isolamento local por workspace, tombstones, testes RLS/Storage com duas identidades e validação física ainda são bloqueios.

## 6. Roadmap oficial e ordem de execução

### Fase 0 — Fundação, segurança e integridade (prioridade imediata)
1. Concluir isolamento local por usuário e workspace.
2. Implementar seleção explícita de workspace.
3. Implementar tombstones e sincronização de exclusões.
4. Corrigir integridade cross-workspace de FKs.
5. Alinhar UI, papéis e RLS.
6. Completar sincronização de entidades do MVP e anexos.
7. Implementar paginação, retry idempotente, recuperação e conflitos.
8. Criar testes automatizados de segurança, dados e sync.

**Critério de saída:** nenhuma falha crítica conhecida de vazamento, perda ou mistura de dados; cenários de sync cobertos por testes; CI verde.

### Fase 1 — Android e operação de campo confiáveis
1. Validar instalação no Android físico.
2. Testar câmera, anexos, GPS sob demanda e permissões.
3. Testar offline, encerramento forçado, retorno da rede e restauração.
4. Melhorar estado de sincronização e mensagens de erro.
5. Validar fluxos com um profissional em campo.

**Critério de saída:** trabalho real pode ser registrado offline e recuperado/sincronizado sem perda ou duplicação.

### Fase 2 — MVP operacional completo
1. Completar clientes, locais e áreas.
2. Completar ordens, rotinas e diário.
3. Ligar fotos e consumo de materiais às ordens.
4. Histórico técnico por área e cliente.
5. Relatórios de execução compartilháveis.
6. Painel web de operação.

**Critério de saída:** um profissional gerencia clientes e comprova serviços sem depender de planilhas/WhatsApp para o fluxo principal.

### Fase 3 — Piloto e validação comercial
1. Recrutar 5–10 profissionais ou pequenas empresas.
2. Acompanhar tarefas reais por pelo menos quatro semanas.
3. Medir ativação, frequência, retenção e problemas.
4. Testar disposição real de pagamento.
5. Corrigir as fricções mais frequentes.

**Critério de saída:** uso recorrente e evidência de que clientes pagariam e continuariam pagando.

### Fase 4 — Gestão de equipes e operação empresarial
- convites, papéis, equipes e atribuição;
- escalas e produtividade;
- máquinas, equipamentos e estoque avançado;
- contratos, propostas, orçamentos e custos;
- portal do cliente e indicadores.

### Fase 5 — Inteligência paisagística e diferenciais
- base botânica e técnica;
- mapas/GIS;
- clima e alertas;
- histórico visual e comparações;
- assistente técnico com IA e validação humana.

### Fase 6 — Escala SaaS
- planos e limites;
- cobrança recorrente;
- suporte, monitoramento e observabilidade;
- políticas de privacidade, retenção e exclusão;
- capacidade, desempenho e custos por workspace;
- integrações conforme demanda comprovada.

## 7. Regras para condução do projeto

- Manter esta visão como referência em toda nova tarefa e conversa sobre o VerdeOS.
- Não confundir “compila” com “funciona” ou “está pronto para produção”.
- Não adicionar módulos avançados enquanto houver bloqueios críticos de segurança, sincronização ou perda de dados.
- Não fazer merge na branch principal sem CI, revisão e critérios de aceite cumpridos.
- Trabalhar em branches de feature/fix; preservar a branch principal.
- Cada mudança deve ter escopo, critérios de aceite, testes e evidências.
- Atualizar este mapa sempre que uma funcionalidade mudar de estado.
- Manter backlog de issues priorizado e vinculado ao roadmap.
- Preferir decisões reversíveis e migrações seguras.
- Não pedir confirmação para cada próximo passo técnico de baixo risco; avançar autonomamente dentro deste escopo.
- Pedir intervenção do responsável apenas para credenciais, permissões externas, custos, decisões irreversíveis ou escolhas de produto que realmente dependam dele.

## 8. Modelo de negócio e validação

O modelo provável é assinatura mensal por profissional/equipe, mas preços e planos são hipóteses até entrevistas e pilotos. Começar pelo problema operacional que gera valor recorrente: planejar serviços, registrar execução, manter histórico e comprovar trabalho. Expandir para gestão empresarial quando houver evidência de uso e demanda.

Métricas iniciais:
- profissionais ativos semanalmente;
- ordens concluídas com registro;
- sincronizações concluídas e falhas;
- tempo para registrar visita;
- retenção em 4 e 8 semanas;
- pilotos convertidos em pagantes;
- receita recorrente e cancelamentos;
- custo de infraestrutura e suporte por cliente.

**Princípio de produto:** confiabilidade → utilidade de campo → validação comercial → gestão empresarial → inteligência e escala.
