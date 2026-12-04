# VerdeOS — Especificação de Produto e Plano Comercial

**Versão:** 1.0  
**Status:** Documento de direção; requisitos sujeitos à validação com usuários reais.  
**Objetivo:** transformar o VerdeOS em um produto sustentável para profissionais e pequenas operações de jardinagem e paisagismo.

---

## 1. Visão do produto

O VerdeOS será uma plataforma de operação e gestão de áreas verdes. Seu propósito é organizar o ciclo completo do trabalho:

**vistoriar → planejar → calcular → executar → registrar → comprovar → acompanhar.**

O produto deve funcionar para quem está com as mãos na terra e também para quem coordena serviços, equipes e contratos.

### Problema que resolvemos

Pequenos prestadores e empresas de jardinagem frequentemente distribuem informações entre WhatsApp, papel, planilhas e memória dos funcionários. Isso dificulta:
- saber o que foi solicitado, executado e ficou pendente;
- manter o histórico de cada jardim, canteiro ou gramado;
- comprovar a execução ao cliente;
- prever materiais, horas e custos;
- acompanhar rotinas e evitar manutenção esquecida;
- transferir conhecimento quando muda o funcionário responsável.

### Posicionamento

**Gestão prática de serviços de jardinagem e paisagismo, com ferramentas técnicas pensadas para a realidade do campo.**

Não competir inicialmente com ERPs generalistas. O diferencial deve ser o conhecimento operacional específico de áreas verdes.

---

## 2. Público inicial

### Segmento prioritário

1. Jardineiros autônomos que atendem vários clientes.
2. Pequenas empresas de jardinagem e paisagismo.
3. Prestadores de manutenção de condomínios e pequenas áreas comerciais.

### Segmentos posteriores

- Condomínios com equipe própria.
- Clubes, escolas, hotéis e instalações esportivas.
- Empresas maiores de facilities e gestão de áreas externas.

### Perfil do primeiro cliente ideal

Profissional ou pequena empresa que:
- mantém pelo menos 3 locais ou áreas;
- executa serviços recorrentes;
- precisa registrar o que foi feito;
- perde tempo organizando informações;
- aceita testar uma ferramenta digital e dar retorno.

Não desenvolver funcionalidades exclusivas para grandes empresas antes de comprovar demanda no segmento inicial.

---

## 3. Proposta de valor

O usuário deve conseguir responder rapidamente:
- O que precisa ser feito hoje?
- Em qual área?
- O que foi executado e por quem?
- Quais materiais foram utilizados?
- O que foi observado e precisa de acompanhamento?
- Como comprovar o serviço ao cliente?
- Quanto tempo e dinheiro o serviço consumiu?

O VerdeOS precisa reduzir retrabalho, esquecimentos, desperdício e tempo gasto montando relatórios.

---

## 4. Produto: módulos

### 4.1 VerdeOS Campo — prioridade máxima

Experiência mobile-first para uso durante a execução.

- Painel diário com tarefas previstas, atrasadas e concluídas.
- Ordens de serviço com local, prioridade, prazo, instruções e status.
- Diário de campo com observação, ação executada e próximo acompanhamento.
- Fotografias de antes e depois vinculadas ao serviço e à área.
- Registro de materiais e tempo de execução.
- Captura de localização somente quando solicitada pelo usuário.
- Operação offline com fila de sincronização visível.
- Relatório simples de execução compartilhável.

**Critério de qualidade:** registrar uma visita ou concluir uma ordem deve exigir poucos passos e funcionar sem conexão.

### 4.2 Cadastro técnico de áreas verdes

Cada área deve ter:
- nome, tipo, cliente/local e dimensões;
- fotos e observações;
- condições de insolação e irrigação;
- espécies ou composição vegetal, quando conhecida;
- características do solo, drenagem e relevo, quando cadastradas;
- histórico de serviços, vistorias e ocorrências;
- rotinas e recomendações de acompanhamento.

Não exigir que o usuário preencha todos os dados técnicos para começar a usar o sistema.

### 4.3 Ordens de serviço e manutenção

- Criar, atribuir, priorizar e programar serviços.
- Status: planejada, em andamento, aguardando, concluída e cancelada.
- Checklist configurável por tipo de serviço.
- Registro de impedimentos e materiais pendentes.
- Recorrência de tarefas com próxima data calculada.
- Histórico de alterações e responsável.

### 4.4 Relatórios e comprovação

- Relatório por visita, ordem, área e período.
- Fotos, observações, materiais e horas.
- Identificação do profissional responsável.
- Exportação em PDF e compartilhamento.
- Linguagem clara para síndicos e clientes.

Relatórios devem mostrar dados registrados, sem inventar medições ou conclusões técnicas.

### 4.5 Materiais e equipamentos

Primeiro ciclo:
- cadastro de materiais, unidades, saldo e estoque mínimo;
- entradas, saídas e consumo vinculado a serviços;
- alertas de reposição.

Ciclo posterior:
- máquinas e ferramentas;
- marca, modelo, patrimônio e horímetro;
- manutenção preventiva, peças, falhas e custos;
- histórico de utilização.

### 4.6 Calculadoras e base técnica

Manter e evoluir as calculadoras existentes:
- volume de solo e substrato;
- grama e cobertura;
- quantidade de mudas por espaçamento;
- estimativa de irrigação;
- estimativa de horas e orçamento.

Cada cálculo deve informar fórmula, unidade, premissas e limitações. Não apresentar estimativa como projeto executivo ou prescrição agronômica.

A base técnica deve separar observação, hipótese e recomendação. Orientações sobre fertilizantes, defensivos, segurança e manejo devem ter fonte, contexto e avisos adequados.

### 4.7 Gestão de equipes

Após validar o fluxo individual:
- cadastro de membros e convites;
- papéis e permissões;
- atribuição de ordens;
- acompanhamento de conclusão e horas;
- histórico de atividades.

Não implementar rastreamento contínuo de funcionários. Localização deve ser pontual, transparente, proporcional e sujeita à legislação aplicável e à política da empresa.

### 4.8 Gestão comercial e financeira

Somente após validar a operação:
- clientes e contratos;
- propostas e orçamentos;
- custos de mão de obra, materiais e deslocamento;
- margem estimada;
- contas a receber e recorrência contratual;
- portal de acompanhamento do cliente.

O VerdeOS não deve se apresentar como sistema contábil ou fiscal sem cumprir os requisitos legais e técnicos correspondentes.

---

## 5. Arquitetura de produto

### Experiências

- **VerdeOS Campo:** aplicativo Android e PWA, otimizado para celular e uso offline.
- **VerdeOS Gestão:** painel web para cadastro, programação, relatórios, equipe e visão financeira.

Ambos compartilham backend, identidade, permissões e modelo de dados. A interface de gestão deve ser responsiva, mas não precisa reproduzir a navegação do celular.

### Princípios técnicos

1. Local-first: o trabalho essencial não pode parar quando a internet cai.
2. Sincronização explícita e recuperável: estados pendentes, erros e conflitos precisam ser visíveis.
3. Isolamento por workspace: dados de uma empresa nunca podem aparecer para outra.
4. Menor privilégio: permissões por papel e por recurso.
5. Backup e restauração testados.
6. Observabilidade: erros de sincronização e falhas críticas devem gerar registros úteis.
7. Acessibilidade, desempenho e interface simples.
8. Migrações de banco versionadas e reversíveis quando tecnicamente possível.

### Modelo de acesso

Papéis iniciais:
- **Proprietário:** configura o workspace, gerencia membros e dados.
- **Administrador/Supervisor:** organiza clientes, áreas, serviços e equipe conforme permissão.
- **Operador:** consulta e executa serviços atribuídos; registra atividades.
- **Leitor/Cliente:** acesso restrito a relatórios ou áreas autorizadas, em etapa posterior.

O usuário poderá pertencer a mais de um workspace. A seleção do workspace ativo deve ser explícita; nunca depender de uma associação arbitrária retornada pelo banco.

### Segurança e privacidade

- RLS validada em todas as tabelas e políticas negativas entre workspaces.
- Políticas de Storage para anexos e fotos, com autorização por workspace.
- Testes de acesso indevido, convites, troca de conta, logout e recuperação de sessão.
- Dados locais isolados por usuário e workspace.
- Não deixar dados de uma conta visíveis após logout ou troca de usuário.
- Segredos e chaves administrativas nunca no aplicativo.
- Consentimento e finalidade claros para localização e dados pessoais.
- Política de privacidade, retenção e exclusão de dados antes do lançamento comercial.

---

## 6. Sincronização e modo offline — requisito crítico

A sincronização é parte central do produto, não um detalhe técnico.

Casos obrigatórios de teste:
- criar e editar registros offline e sincronizar depois;
- interromper conexão durante envio;
- repetir sincronização sem duplicar registros;
- resolver conflito de edição em dois aparelhos;
- propagar exclusões com tombstones ou mecanismo equivalente;
- alternar entre contas e workspaces;
- restaurar backup em aparelho novo;
- impedir importação acidental sobre dados remotos existentes;
- recuperar fila após encerramento forçado do aplicativo.

Toda operação pendente deve permanecer recuperável. O aplicativo não pode mostrar sucesso se o servidor não confirmou a operação.

---

## 7. MVP comercial

### O que entra na primeira versão vendável

1. Cadastro de clientes/locais e áreas verdes.
2. Ordens de serviço e rotinas recorrentes.
3. Diário de campo com fotos e observações.
4. Registro de materiais utilizados.
5. Histórico por área e por cliente.
6. Relatório de execução compartilhável.
7. Backup, restauração e sincronização confiável.
8. Uso individual e workspace simples.
9. Aplicativo Android instalável e painel web básico.

### O que fica fora do MVP

- rastreamento contínuo de funcionários;
- folha de pagamento;
- emissão fiscal;
- contabilidade completa;
- marketplace;
- inteligência artificial que faça diagnóstico autônomo;
- GIS avançado e mapas poligonais;
- integrações complexas com ERP.

Esses itens aumentam custo e risco antes de provar o valor central.

---

## 8. Modelo de receita a validar

Modelo inicial sugerido: assinatura mensal por profissional ou por equipe, com limites claros e upgrade simples.

Possíveis pacotes para testar — **hipóteses, não preços definidos**:
- **Essencial:** uso individual, áreas, ordens e diário.
- **Profissional:** relatórios, fotos, histórico ampliado, materiais e backup em nuvem.
- **Equipe:** membros, atribuição de serviços, supervisão e gestão de clientes.

Antes de fixar preços:
1. entrevistar pelo menos 10 profissionais/pequenas empresas;
2. observar 3 a 5 usuários executando tarefas reais;
3. oferecer piloto acompanhado;
4. testar disposição real de pagamento, não apenas elogios;
5. medir retenção e frequência de uso.

Evitar plano gratuito caro de manter. O plano gratuito deve ter limites de armazenamento, usuários ou histórico, definidos após medir custos.

---

## 9. Métricas de sucesso

### Produto
- tempo para registrar uma visita;
- percentual de ordens concluídas com registro;
- taxa de sincronização concluída;
- quantidade de falhas ou conflitos não resolvidos;
- usuários ativos semanalmente;
- retenção após 4 e 8 semanas.

### Negócio
- pilotos iniciados;
- pilotos convertidos em pagantes;
- receita recorrente mensal;
- cancelamentos;
- custo de infraestrutura por cliente;
- tempo de suporte por cliente.

A métrica principal inicial será: **quantos clientes usam o VerdeOS toda semana para organizar e comprovar serviços reais.**

---

## 10. Roadmap por fases e critérios de conclusão

### Fase 0 — Auditoria e estabilização

- revisar a branch de evolução e comparar com a versão principal;
- executar build e testes;
- revisar dependências, configuração e segredos;
- corrigir isolamento local por conta/workspace;
- corrigir seleção de workspace;
- auditar RLS e Storage;
- validar backup e restauração.

**Pronto quando:** não houver falhas críticas conhecidas de isolamento, build e recuperação de dados; testes automatizados cobrirem os fluxos essenciais.

### Fase 1 — Campo confiável

- concluir integração Android;
- validar instalação no aparelho físico;
- validar GPS sob demanda, câmera, anexos e permissões;
- validar modo offline e sincronização em cenários de falha;
- melhorar mensagens de erro e estado da sincronização.

**Pronto quando:** usuário consegue executar o fluxo de trabalho em campo, inclusive sem internet, e recuperar os dados depois.

### Fase 2 — MVP operacional

- completar clientes/locais;
- vincular fotos e consumo de materiais às ordens;
- melhorar histórico por área;
- gerar relatório de execução;
- melhorar painel web.

**Pronto quando:** um profissional consegue gerenciar um cliente real e comprovar a execução de serviços sem recorrer a planilhas para o fluxo principal.

### Fase 3 — Piloto comercial

- recrutar 5 a 10 profissionais ou pequenas empresas;
- acompanhar uso durante 4 semanas;
- corrigir problemas prioritários;
- testar planos e cobrança manual inicialmente, sem automatizar billing prematuramente.

**Pronto quando:** houver uso recorrente e evidência de disposição de pagamento.

### Fase 4 — Equipes e escala

- convites, papéis e atribuição de serviços;
- gestão de equipamentos;
- contratos, orçamentos e custos;
- cobrança recorrente e suporte;
- monitoramento, termos, privacidade e processos operacionais.

### Fase 5 — Diferenciais avançados

- mapa técnico das áreas;
- previsão de manutenção baseada em histórico;
- clima e alertas contextuais;
- assistência por IA para organizar observações e documentação;
- diagnóstico por imagem apenas com validação humana e comunicação explícita de incerteza.

---

## 11. Riscos e controles

| Risco | Controle |
|---|---|
| Construir demais sem clientes | Piloto e entrevistas antes de módulos avançados |
| Perder dados offline | Backups, fila persistente e testes de recuperação |
| Vazamento entre empresas | RLS, Storage policies e testes cross-tenant |
| Conflitos de sincronização | Versionamento, resolução explícita e logs |
| Produto difícil no campo | Testes com jardineiros em tarefas reais |
| Custos maiores que a receita | Limites por plano e monitoramento de infraestrutura |
| IA fornecer orientação errada | Fontes, incerteza e aprovação humana |

---

## 12. Primeiras tarefas técnicas

Ordem recomendada:

1. Criar inventário de funcionalidades existentes e divergências entre branches.
2. Executar build e testes na branch de evolução.
3. Mapear todas as chaves de armazenamento local e definir isolamento por usuário/workspace.
4. Corrigir seleção e troca de workspace.
5. Auditar políticas RLS e Storage por tabela e operação.
6. Escrever testes de sincronização, exclusão, conflito, retry e troca de conta.
7. Validar APK em aparelho Android físico.
8. Só então consolidar a base para o MVP.

Cada tarefa deve virar issue com descrição, prioridade, critérios de aceite e evidência de teste. Nenhuma funcionalidade crítica será marcada como concluída apenas porque compila.

---

## 13. Princípio de lançamento

O primeiro lançamento comercial não precisa ter todos os módulos. Precisa resolver muito bem um problema específico: **organizar serviços de jardinagem e comprovar o que foi executado.**

A ordem é confiabilidade → utilidade → validação comercial → expansão.

O VerdeOS será considerado um negócio em validação quando houver clientes reais usando o produto, pagando voluntariamente e renovando porque ele resolve um problema recorrente.
