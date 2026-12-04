# Visão do produto — VerdeOS

## Problema que queremos resolver

A manutenção de áreas verdes é frequentemente administrada com informação fragmentada: ordens passadas verbalmente, medidas anotadas em papel, compras calculadas de cabeça, rotinas que dependem da memória e histórico que desaparece quando muda o profissional responsável.

Isso cria custos reais:

- Serviço repetido porque o que foi feito não ficou registrado.
- Compra excessiva ou insuficiente de terra, grama, mudas e insumos.
- Falhas de irrigação e manutenção percebidas tarde.
- Dificuldade para demonstrar o que foi executado.
- Conhecimento técnico concentrado em uma pessoa e perdido na troca de equipe.
- Orçamentos sem composição clara de horas, materiais e custos indiretos.

O VerdeOS quer transformar o trabalho de campo em um processo rastreável, simples e mensurável.

## Para quem

1. Jardineiros autônomos que precisam organizar clientes, áreas e serviços.
2. Pequenas empresas de jardinagem e paisagismo que coordenam equipes.
3. Condomínios, clubes e gestores de áreas verdes que precisam de histórico de manutenção.
4. Profissionais em formação que querem documentar procedimentos e aprender com resultados.

## Princípio de produto

O fluxo central é:

1. **Conhecer a área:** cadastro, dimensões, luminosidade, irrigação e observações.
2. **Planejar o serviço:** ordem, prioridade, prazo, tempo estimado e materiais.
3. **Dimensionar:** estimativas de quantidades e composição de custos.
4. **Executar:** registrar observações, ação e responsável.
5. **Acompanhar:** rotinas recorrentes, vencimentos e ocorrências.
6. **Comprovar:** histórico, fotos autorizadas, relatórios e exportação.

## O que a versão inicial já entrega

- Cadastro local de áreas verdes.
- Ordens de serviço com prazo, prioridade e status.
- Diário de campo estruturado.
- Calculadoras básicas de materiais, irrigação e orçamento.
- Plano de manutenção recorrente.
- Controle simples de estoque e alerta de mínimo.
- Backup e restauração em JSON.
- Interface responsiva e instalação PWA.

## Próximas entregas prioritárias

### P0 — confiabilidade operacional

- Testes automatizados das fórmulas e dos fluxos de dados.
- Edição de cadastros e ordens, além de exclusão.
- Registro de consumo de material vinculado a uma ordem.
- Histórico de alterações e trilha de execução.
- Exportação de relatório de serviço em PDF.
- Melhorias de acessibilidade e validação de formulários.

### P1 — inteligência de manutenção

- Agenda visual semanal/mensal.
- Plano de manejo por tipo de área e sazonalidade, sem calendário universal.
- Registro fotográfico antes/depois com armazenamento local adequado.
- Comparação da evolução de uma área por visitas.
- Fichas de inspeção para gramados, irrigação, árvores e canteiros.
- Indicadores de produtividade: horas, custo estimado e recorrência de ocorrências.

### P2 — trabalho em equipe

- Contas, permissões e múltiplos usuários.
- Sincronização segura entre dispositivos.
- Atribuição de ordens a profissionais.
- Aprovação de serviços e registro de evidências.
- Relatórios por cliente, condomínio, setor ou contrato.

### P3 — dados e inteligência

- Catálogo de espécies com fontes, porte, exigências e alertas contextualizados.
- Recomendações de manejo com transparência de fonte e limites.
- Histórico climático integrado, quando houver fonte confiável e localização autorizada.
- Planejamento de irrigação apoiado por medições reais.
- Análise de custos e consumo por área ao longo do tempo.

## Regras para não criar um produto perigoso

- Não diagnosticar pragas, doenças ou deficiência nutricional apenas por uma foto ou sintoma isolado.
- Não recomendar dose de fertilizante ou defensivo sem espécie, produto, rótulo, contexto e orientação adequada.
- Não tratar estimativa de irrigação como projeto hidráulico.
- Não substituir responsável técnico, normas, legislação ou treinamento.
- Não coletar localização, fotos ou dados de clientes sem consentimento.
- Toda recomendação técnica deve mostrar origem, contexto e incerteza.

## Arquitetura atual

- React + TypeScript + Vite.
- PWA para instalação e cache da interface.
- Armazenamento local no navegador.
- Exportação/importação JSON para backup manual.
- GitHub como fonte do código e da documentação técnica.
- GitHub Actions para build e publicação no Pages.

### Limite importante

O armazenamento local não sincroniza entre aparelhos, não oferece acesso compartilhado e não é backup automático. A arquitetura foi escolhida para entregar uma primeira ferramenta sem exigir servidor ou custos de hospedagem. Sincronização multiusuário exige backend, autenticação, regras de acesso, política de privacidade e cópias de segurança.

## Como validar se o produto está resolvendo problemas reais

Cada nova função deve responder a uma pergunta operacional:

- Evita qual erro ou retrabalho?
- Quem vai usar e em que momento do serviço?
- Qual dado precisa ser registrado?
- Como o usuário confere se o resultado está correto?
- O que acontece quando não há informação suficiente?
- A função economiza tempo ou apenas adiciona preenchimento?

A prioridade é utilidade em campo, inclusive em telas pequenas, com luvas, conexão ruim e pouco tempo para registrar.
