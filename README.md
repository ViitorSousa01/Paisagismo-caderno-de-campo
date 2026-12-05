<!-- README principal do VerdeOS: visão geral, estado real e caminhos da documentação -->

<p align="center">
  <img src="./assets/verdeos-banner.svg" alt="VerdeOS — tecnologia para cuidar e gerir áreas verdes" width="100%" />
</p>

<h1 align="center">VerdeOS</h1>

<p align="center">
  <strong>Gestão de jardinagem, paisagismo e manutenção de áreas verdes.</strong><br/>
  Do planejamento à execução: informação organizada, histórico confiável e decisões melhores no campo.
</p>

<p align="center">
  <a href="https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/">
    <img src="https://img.shields.io/badge/ACESSAR-APLICA%C3%87%C3%83O-246b4a?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Acessar aplicação" />
  </a>
  <a href="./docs/README.md">
    <img src="https://img.shields.io/badge/DOCUMENTA%C3%87%C3%83O-CENTRAL-234e70?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Central de documentação" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-20232a?style=flat-square&logo=react" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite" alt="Vite 6" />
  <img src="https://img.shields.io/badge/PWA-Mobile%20first-5a8f3d?style=flat-square" alt="PWA mobile first" />
  <img src="https://img.shields.io/badge/Status-Em%20desenvolvimento-d69e2e?style=flat-square" alt="Em desenvolvimento" />
</p>

---

## 🌱 O que é o VerdeOS?

O **VerdeOS** é um projeto de software para apoiar profissionais autônomos, equipes, empresas, condomínios e clubes na gestão de áreas verdes.

A proposta é organizar o ciclo de trabalho em um só lugar:

```mermaid
flowchart LR
    A[Conhecer a área] --> B[Planejar o serviço]
    B --> C[Dimensionar recursos]
    C --> D[Executar]
    D --> E[Registrar evidências]
    E --> F[Acompanhar resultados]
    F --> B
```

O projeto começou como um caderno de campo digital e está evoluindo para uma plataforma operacional. A prioridade não é acumular telas: é reduzir retrabalho, evitar perda de informação, apoiar cálculos transparentes e construir um histórico útil.

## ✨ Funcionalidades da versão pública

A branch `main` contém a aplicação web/PWA com armazenamento local.

| Área | O que oferece |
|---|---|
| Painel | Visão geral de áreas, serviços, atrasos e rotinas |
| Áreas verdes | Cadastro de jardins, canteiros, gramados e setores |
| Ordens de serviço | Atividades, prazos, prioridade, horas e status |
| Diário de campo | Observações, ações executadas e próximos passos |
| Calculadoras | Estimativas de solo, grama, mudas, irrigação e orçamento |
| Manutenção | Rotinas recorrentes e previsão de próxima execução |
| Materiais | Quantidade, unidade, estoque mínimo e alertas |
| Backup | Exportação e importação de dados em JSON |
| Base técnica | Guias de preparo do solo, plantio, irrigação e gramados |

> **Importante:** esta tabela descreve a versão pública da branch `main`. Recursos de nuvem, autenticação e sincronização pertencem à evolução em desenvolvimento e não devem ser considerados liberados na versão pública.

## 🧭 Evolução da plataforma

A evolução técnica está sendo trabalhada em uma branch separada:

[**Ver branch evolution/native-platform-foundation**](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/tree/evolution/native-platform-foundation)

Essa frente inclui a fundação para:
- Aplicativo Android com Capacitor.
- Recursos nativos de câmera, localização e compartilhamento.
- Backend Supabase/PostgreSQL.
- Estrutura de workspaces e papéis de acesso.
- Políticas de Row Level Security (RLS).
- Preparação de sincronização e resolução de conflitos.

Esses componentes ainda exigem validação integrada, testes em aparelhos reais e revisão de segurança antes de qualquer liberação ampla.

## 🗺️ Mapa do produto

| Frente | Objetivo |
|---|---|
| **VerdeOS Campo** | Áreas, vistorias, ordens, diário, fotos, GPS e execução offline |
| **VerdeOS Gestão** | Clientes, contratos, equipes, custos, estoque, produtividade e relatórios |
| **VerdeOS Técnico** | Catálogo de espécies, inspeções, manejo e calculadoras com referências |
| **VerdeOS Inteligência** | Apoio ao planejamento com fontes, limites e dados verificáveis |

Consulte o [roadmap e a visão do produto](./docs/visao-do-produto.md) para acompanhar prioridades e critérios de validação.

## 🧱 Arquitetura em alto nível

### Versão pública — branch `main`

```mermaid
flowchart TB
    U[Profissional de campo] --> P[Interface React + TypeScript]
    P --> V[Vite / PWA]
    V --> L[(Armazenamento local do navegador)]
    P --> B[Backup JSON manual]
    B --> X[Arquivo sob controle do usuário]
```

### Fundação em evolução — branch `evolution/native-platform-foundation`

```mermaid
flowchart TB
    A[Aplicação React + TypeScript] --> C[Capacitor Android]
    A --> S[Supabase Client]
    C --> N[Câmera · GPS · Compartilhamento]
    S --> AU[Supabase Auth]
    S --> DB[(PostgreSQL)]
    S --> ST[Storage privado]
    DB --> R[RLS por workspace]
```

A segunda arquitetura representa uma frente de desenvolvimento, não uma declaração de que todos os serviços estão ativos ou prontos para produção. Consulte [Arquitetura e evolução](./docs/arquitetura.md).

## 🚀 Executar localmente

**Requisitos**
- Node.js 20 ou superior.
- npm.
- Git.

**Instalação**
```bash
git clone https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo.git
cd Paisagismo-caderno-de-campo
npm install
npm run dev
```

**Verificação de produção**
```bash
npm run build
npm run preview
```

A aplicação de desenvolvimento será disponibilizada pelo Vite no endereço local informado no terminal.

## 📱 Aplicação e publicação

- **Aplicação pública:** [GitHub Pages](https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/).
- **Publicação web:** workflow `Build and deploy VerdeOS`.
- **Validação:** workflow `Validate VerdeOS`.
- **Android:** a geração de APK está sendo trabalhada na branch de evolução; APK de depuração não equivale a uma versão pronta para Play Store.

Consulte o [guia de instalação e desenvolvimento](./docs/guia-de-desenvolvimento.md).

## 🔐 Dados, segurança e privacidade

Na versão pública da branch `main`, os registros ficam no armazenamento local do navegador. Eles não são sincronizados automaticamente entre aparelhos.

- Faça backup JSON regularmente e guarde uma cópia fora do dispositivo.
- Limpar dados do navegador pode apagar registros locais.
- Não insira senhas, documentos pessoais ou informações sensíveis de clientes.
- GPS e câmera devem ser usados somente com ação e permissão explícitas.
- Chaves administrativas e segredos nunca devem ser incluídos no frontend.

Leia a [documentação de segurança e privacidade](./docs/seguranca-e-privacidade.md) antes de usar o projeto com dados reais.

## 📚 Documentação

| Documento | Conteúdo |
|---|---|
| [Central de documentação](./docs/README.md) | Índice de todos os guias e referências |
| [Estado do projeto](./docs/estado-do-projeto.md) | O que está pronto, em evolução e pendente |
| [Visão do produto](./docs/visao-do-produto.md) | Público, problemas, princípios e roadmap |
| [Arquitetura](./docs/arquitetura.md) | Componentes atuais e arquitetura em evolução |
| [Segurança e privacidade](./docs/seguranca-e-privacidade.md) | Dados, ameaças, controles e critérios de liberação |
| [Desenvolvimento](./docs/guia-de-desenvolvimento.md) | Instalação, comandos e fluxo de contribuição |
| [Preparo do solo](./docs/preparo-do-solo.md) | Avaliação e preparo do solo |
| [Plantio e espaçamento](./docs/plantio-e-espacamento.md) | Implantação e distribuição de plantas |
| [Irrigação e adubação](./docs/irrigacao-e-adubacao.md) | Manejo hídrico e nutricional |
| [Gramados](./docs/gramados.md) | Implantação e manutenção de gramados |
| [Checklist de implantação](./checklists/implantacao-de-canteiro.md) | Conferência de execução |
| [Checklist de manutenção](./checklists/manutencao-semanal.md) | Rotina de acompanhamento |
| [Exercício de diagnóstico](./exercicios/01-diagnostico-de-canteiro.md) | Estudo prático de observação |

## 🧪 Qualidade e critérios de aceite

Uma funcionalidade só deve ser considerada concluída quando:
1. Resolve um problema operacional identificável.
2. Funciona em telas pequenas e em condições reais de campo.
3. Valida entradas e apresenta erros compreensíveis.
4. Não perde nem sobrescreve dados silenciosamente.
5. Tem documentação e testes proporcionais ao risco.
6. Respeita privacidade, permissões e isolamento de dados.

## 🤝 Contribuição e sugestões

Sugestões, relatos de falhas e melhorias são bem-vindos por meio das [Issues](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/issues). Ao relatar um problema, informe:
- O que tentou fazer.
- O que esperava que acontecesse.
- O que aconteceu de fato.
- Navegador/aparelho e versão, quando relevante.
- Passos para reproduzir, sem incluir dados pessoais.

## 📌 Estado e responsabilidade

O VerdeOS é um projeto em desenvolvimento. Estimativas e calculadoras apoiam o planejamento, mas não substituem medição, projeto, rótulo de produto, legislação ou orientação de profissional habilitado.

**Diretriz do projeto:** primeiro confiabilidade, segurança e utilidade em campo; depois expansão de funcionalidades.
