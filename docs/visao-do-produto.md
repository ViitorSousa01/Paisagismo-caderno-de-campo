# Visão do produto — Arboris Verde

## 1. Propósito

O Arboris Verde é uma plataforma de operação e gestão para jardinagem, paisagismo e manutenção de áreas verdes.

O objetivo é ajudar profissionais autônomos, pequenas empresas, condomínios, clubes e equipes a organizar o trabalho desde a vistoria até o histórico de execução.

**Ciclo central:** conhecer a área → planejar → dimensionar → executar → registrar → acompanhar.

## 2. Problemas que queremos resolver

- Ordens transmitidas verbalmente e sem histórico.
- Medidas e estimativas anotadas em lugares diferentes.
- Compra excessiva ou insuficiente de materiais.
- Rotinas que dependem exclusivamente da memória.
- Dificuldade de comprovar serviços executados.
- Falta de continuidade quando muda o profissional responsável.
- Orçamentos sem composição clara de horas, materiais e custos indiretos.

O produto deve reduzir retrabalho e melhorar a qualidade da informação, sem criar burocracia desnecessária para quem está no campo.

## 3. Público e contexto de uso

1. Jardineiros autônomos que organizam seus próprios clientes e serviços.
2. Pequenas empresas que coordenam profissionais e equipes.
3. Condomínios, clubes e gestores de áreas verdes.
4. Profissionais em formação que precisam documentar procedimentos e resultados.

A interface deve funcionar em telas pequenas, com ações rápidas e tolerância a conexão instável.

## 4. Frentes do produto

### Arboris Verde Campo
Cadastro de áreas, vistorias, ordens, diário, fotos, localização opcional, execução e operação offline.

### Arboris Verde Gestão
Clientes, contratos, locais, equipes, materiais, custos, produtividade, aprovações e relatórios.

### Arboris Verde Técnico
Calculadoras, inspeções, catálogo de espécies, planos de manejo e referências técnicas contextualizadas.

### Arboris Verde Inteligência
Apoio ao planejamento e análise, com explicação das fontes, premissas, limites e incertezas. Não substitui responsável técnico.

## 5. Estado da entrega

A versão pública na branch `main` oferece uma aplicação web/PWA local-first com painel, áreas, ordens, diário, calculadoras, rotinas, materiais e backup JSON.

A branch `evolution/native-platform-foundation` prepara a fundação Android/Capacitor e Supabase. Autenticação, sincronização, isolamento multiusuário e uso empresarial amplo continuam condicionados a testes e revisão.

Consulte [Estado do projeto](./estado-do-projeto.md) para a matriz atualizada de capacidades.

## 6. Roadmap por prioridade

### P0 — Integridade e confiabilidade
- Testes automatizados de cálculos e fluxos de dados.
- Edição e exclusão com confirmação e proteção contra perda.
- Backup, restauração e migração verificáveis.
- Tratamento consistente de erros e estados vazios.
- Acessibilidade, responsividade e validação de formulários.

### P1 — Experiência de campo
- Agenda visual e rotinas recorrentes mais completas.
- Inspeções específicas para gramados, irrigação, árvores e canteiros.
- Registro fotográfico antes/depois.
- Relatórios de serviço exportáveis.
- Histórico de evolução por área.

### P2 — Gestão e equipes
- Clientes, contratos e múltiplos locais.
- Membros, atribuição de ordens e papéis.
- Custos, consumo de materiais e produtividade.
- Aprovação de serviços e relatórios por contrato.

### P3 — Inteligência técnica
- Catálogo de espécies com fontes e critérios.
- Recomendações contextualizadas e explicáveis.
- Planejamento hídrico apoiado por medições reais.
- Histórico climático apenas com fonte confiável e localização autorizada.

## 7. Regras de responsabilidade técnica

- Não diagnosticar pragas, doenças ou deficiência nutricional apenas por foto.
- Não indicar dose de fertilizante ou defensivo sem produto, rótulo, contexto e orientação adequada.
- Não apresentar estimativa de irrigação como projeto hidráulico.
- Não substituir responsável técnico, normas, legislação ou treinamento.
- Toda recomendação deve mostrar origem, contexto, limites e dados ausentes.
- Fotos, coordenadas e dados de clientes exigem finalidade clara e consentimento.

## 8. Como avaliar uma nova funcionalidade

Antes de desenvolver, responder:
1. Qual problema operacional ela resolve?
2. Quem vai utilizá-la e em qual etapa do serviço?
3. Quais dados são realmente necessários?
4. Como o usuário confere o resultado?
5. O que acontece se faltar informação ou conexão?
6. Qual risco existe de perda, exposição ou cálculo incorreto?
7. Como será testada e documentada?

A prioridade é utilidade em campo, confiabilidade e segurança. Novas funções não devem aumentar o número de etapas sem benefício claro.
