# Arboris Verde — Diretrizes oficiais de identidade visual

**Versão:** 1.0  
**Status:** Aprovada pelo responsável pelo projeto em 2026-12-06  
**Direção:** Botanical Premium

## Princípios

A identidade Arboris Verde deve comunicar natureza, tecnologia e confiança profissional. O visual deve ser sóbrio, limpo, funcional e consistente em Android, web, autenticação, painel administrativo e módulos futuros. Evitar verde-limão, excesso de fundos verdes e cores decorativas sem função.

## Paleta de marca

| Token | Nome | HEX | Uso |
|---|---|---|---|
| brand-forest | Verde Floresta | #183C32 | Assinatura, navegação principal, fundos institucionais |
| brand-botanical | Verde Botânico | #285747 | Ações primárias, links e estados ativos |
| brand-sage | Sálvia | #A7B99A | Apoios, ícones, ilustrações e superfícies suaves |
| brand-sand | Areia Natural | #E8E5D9 | Bordas, divisores e superfícies neutras |
| brand-background | Off-white | #F7F8F4 | Fundo geral |
| brand-gold | Dourado Terra | #D3A45B | Destaques pontuais e foco visual |
| brand-graphite | Grafite | #263238 | Texto principal e elementos de alto contraste |

## Cores funcionais

| Token | Estado | HEX | Uso |
|---|---|---|---|
| semantic-success | Sucesso | #27845B | Concluído, confirmado e saudável |
| semantic-warning | Atenção | #D49A32 | Alertas, prazos e pendências |
| semantic-danger | Erro | #C64B45 | Falhas e ações destrutivas |
| semantic-info | Informação | #397BA5 | Ajuda, orientação e informação neutra |

As cores funcionais não substituem a paleta da marca; só devem aparecer quando o significado semântico exigir.

## Regras de aplicação

- Fundo padrão: Off-white; cards: branco; texto principal: Grafite.
- Navegação institucional: Verde Floresta; ação primária: Verde Botânico.
- Sálvia e Areia Natural devem atuar como cores de apoio, sem competir com conteúdo.
- Dourado Terra é acento, não cor de grandes superfícies nem de texto pequeno.
- Não usar apenas cor para comunicar status: combinar cor com texto, ícone ou rótulo.
- Preservar estados de foco visível, hover, pressionado, desabilitado e carregamento.
- Não criar paletas independentes por módulo. Todos os módulos consomem os mesmos tokens semânticos.
- O modo escuro deve derivar os mesmos tokens de marca, ajustando superfícies e contraste sem trocar a identidade.

## Tipografia e componentes

- Tipografia principal: DM Sans para leitura e interface; Manrope para títulos e hierarquia.
- Cantos suavemente arredondados, sombras discretas e ícones consistentes.
- Priorizar densidade informacional confortável, hierarquia clara e alvos de toque adequados.
- Fotografia real de jardins e paisagismo deve complementar a interface, nunca prejudicar a legibilidade.

## Acessibilidade e qualidade

- Validar combinações de texto/fundo segundo WCAG 2.2 AA: 4,5:1 para texto normal e 3:1 para texto grande e componentes gráficos relevantes.
- Não presumir que a presença de uma cor no token garante contraste suficiente; validar cada combinação efetivamente usada.
- Testar no Android com recortes de tela, safe areas, brilho reduzido e tamanhos de fonte ampliados.
- Mudanças de cor não podem alterar comportamento, hierarquia funcional ou feedback dos fluxos existentes.
