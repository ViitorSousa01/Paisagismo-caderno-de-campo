# VerdeOS — Gestão inteligente de áreas verdes

**Um espaço de trabalho para quem planeja, executa e mantém jardins, canteiros, gramados e paisagens.**

O VerdeOS está evoluindo de um caderno técnico para uma ferramenta operacional de jardinagem e paisagismo. A proposta é diminuir retrabalho, desperdício de material e perda de informação entre uma visita e outra.

<p align="center">
  <img src="./assets/profile-banner.svg" alt="Paisagismo e tecnologia" width="100%" />
</p>

## Aplicativo

A aplicação está sendo construída com **React + TypeScript + Vite**, com foco em uso no celular, instalação como PWA e operação local.

### O que já está disponível na versão inicial

| Módulo | Função |
|---|---|
| Painel operacional | Indicadores de áreas, serviços em aberto, atrasos e rotinas vencidas |
| Ordens de serviço | Criar atividades, associar áreas, definir prazo, prioridade, horas e acompanhar status |
| Cadastro de áreas | Registrar jardins, canteiros, gramados e setores com área, luminosidade e irrigação |
| Diário de campo | Registrar observações, ações realizadas e próximos acompanhamentos |
| Calculadoras | Estimar volume de solo, área de grama, quantidade de mudas, tempo teórico de irrigação e composição de orçamento |
| Plano de manutenção | Criar rotinas recorrentes e calcular a próxima execução |
| Materiais | Controlar saldo, unidade e nível mínimo com alerta de reposição |
| Base técnica | Acesso aos documentos técnicos mantidos neste repositório |
| Backup | Exportar e importar os dados locais em JSON |

## Como executar localmente

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Publicação no GitHub Pages

O repositório inclui um workflow em `.github/workflows/deploy.yml` que compila e publica a aplicação automaticamente após alterações relevantes na branch `main`.

Na primeira publicação:

1. Abra **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Aguarde a execução do workflow **Build and deploy VerdeOS**.
4. O site ficará disponível em:

   `https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/`

## Privacidade e armazenamento — importante

A versão atual é **local-first**: áreas, serviços, diário, rotinas, materiais e estimativas ficam no armazenamento do navegador do aparelho.

- Os registros não são enviados ao GitHub.
- Não há login, sincronização entre aparelhos ou colaboração entre usuários nesta versão.
- Limpar os dados do navegador pode apagar os registros.
- Use o recurso de backup JSON regularmente e guarde a cópia fora do aparelho.
- Não registre senhas, documentos pessoais ou informações sensíveis de clientes.

O aplicativo pode ser instalado pelo navegador quando estiver publicado em HTTPS. O modo offline depende de o site já ter sido carregado e armazenado em cache.

## Documentação técnica

Os documentos abaixo continuam sendo a referência técnica principal; o aplicativo oferece ferramentas para organizar a execução.

- [Preparo do solo](docs/preparo-do-solo.md)
- [Plantio e espaçamento](docs/plantio-e-espacamento.md)
- [Irrigação e adubação](docs/irrigacao-e-adubacao.md)
- [Manejo de gramados](docs/gramados.md)
- [Exercício de diagnóstico de canteiro](exercicios/01-diagnostico-de-canteiro.md)
- [Checklist de implantação](checklists/implantacao-de-canteiro.md)
- [Checklist de manutenção](checklists/manutencao-semanal.md)
- [Visão e princípios do produto](docs/visao-do-produto.md)

## Critérios de cálculo

As calculadoras são estimativas de planejamento, não substituem medição, projeto ou orientação técnica.

- **Volume de solo/substrato:** área × profundidade em metros × (1 + margem).
- **Grama/cobertura:** comprimento × largura × (1 + margem).
- **Mudas:** estimativa de malha regular a partir das dimensões e do espaçamento informado.
- **Irrigação:** lâmina desejada ÷ taxa de aplicação medida × 60.
- **Orçamento:** horas × custo/hora + outros custos; depois aplica o acréscimo definido pelo usuário.

O resultado depende dos dados inseridos. Confirme dimensões, perdas, especificações de fornecedores, porte adulto das plantas, infiltração, uniformidade e condições reais do local.

## Direção do produto

O VerdeOS não pretende ser apenas mais uma lista de tarefas. A evolução planejada é apoiar o ciclo completo do serviço:

**vistoriar → planejar → calcular → executar → registrar → acompanhar → comprovar.**

Veja o [roadmap e os problemas que queremos resolver](docs/visao-do-produto.md).

---

**Status:** versão inicial funcional em desenvolvimento.  
**Princípio:** ferramenta prática, dados transparentes, segurança no campo e evolução baseada em necessidades reais.
