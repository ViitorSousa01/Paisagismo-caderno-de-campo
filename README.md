<!--
  Arboris Verde | GitHub project showcase
  Keep every capability aligned with the implementation status documented in docs/estado-do-projeto.md.
-->

<div align="center">

<img src="assets/arboris-verde-banner.svg" alt="Arboris Verde — plataforma para operação e gestão de áreas verdes" width="100%" />

<br/>

# ARBORIS VERDE

### Gestão profissional de áreas verdes. Do campo à gestão.

**Planeje melhor. Execute com método. Registre o que importa.**

<br/>

<a href="https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/">
  <img src="https://img.shields.io/badge/ABRIR%20APLICA%C3%87%C3%83O-1F6B4F?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Abrir aplicação" />
</a>
<a href="docs/README.md">
  <img src="https://img.shields.io/badge/EXPLORAR%20DOCUMENTA%C3%87%C3%83O-183B35?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Explorar documentação" />
</a>
<a href="https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/issues">
  <img src="https://img.shields.io/badge/IDEIAS%20E%20SUGEST%C3%95ES-344B46?style=for-the-badge&logo=github&logoColor=white" alt="Ideias e sugestões" />
</a>

<br/><br/>

<img src="https://img.shields.io/badge/STATUS-EM%20DESENVOLVIMENTO-D9A441?style=flat-square" alt="Em desenvolvimento" />
<img src="https://img.shields.io/badge/WEB-REACT%20%2B%20TYPESCRIPT-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="React e TypeScript" />
<img src="https://img.shields.io/badge/BUILD-VITE-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/APP-PWA-276749?style=flat-square" alt="PWA" />
<img src="https://img.shields.io/badge/IDIOMA-PORTUGU%C3%8AS-27865B?style=flat-square" alt="Português" />

</div>

---

## 🌿 Sobre o Arboris Verde

O **Arboris Verde** é uma plataforma digital para organizar a operação de jardinagem, paisagismo e manutenção de áreas verdes. Reúne registros de campo, planejamento, gestão de equipes e recursos e conhecimento técnico, com foco em uma rotina profissional mais organizada e rastreável.

A plataforma está em desenvolvimento contínuo. Esta apresentação diferencia os recursos já disponíveis das funcionalidades ainda em evolução, sem prometer integrações ou automações que não estejam validadas.

**Privacidade:** consulte a [Política de Privacidade](public/politica-de-privacidade.html) para entender quais dados são tratados e como exercer seus direitos.

## 🌿 Uma visão integrada do trabalho com áreas verdes

O **Arboris Verde** é uma plataforma em construção para organizar a operação de jardinagem, paisagismo e manutenção de áreas verdes. A ideia é conectar o planejamento à execução e transformar registros de campo em histórico útil para a tomada de decisão.

Não é apenas uma agenda de tarefas: a visão do produto reúne operação de campo, gestão de equipes e recursos, conhecimento técnico e acompanhamento de resultados.

<div align="center">
  <img src="assets/arboris-verde-product-map.svg" alt="Visão do ecossistema Arboris Verde: Campo, Gestão, Técnico e Inteligência" width="100%" />
</div>

## ✦ O que o projeto reúne

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🌱 Arboris Verde Campo</h3>
      <p>O trabalho acontece no local: áreas, vistorias, ordens de serviço, diário, evidências e acompanhamento.</p>
      <sub><strong>Direção do produto:</strong> uso móvel e operação com conectividade limitada.</sub>
    </td>
    <td width="50%" valign="top">
      <h3>📊 Arboris Verde Gestão</h3>
      <p>Organização de clientes, contratos, equipes, materiais, custos, produtividade e relatórios.</p>
      <sub><strong>Direção do produto:</strong> visão operacional e administrativa integrada.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🪴 Arboris Verde Técnico</h3>
      <p>Referências de manejo, preparo do solo, plantio, irrigação, adubação, gramados e inspeções.</p>
      <sub><strong>Direção do produto:</strong> conteúdo rastreável e apoio técnico responsável.</sub>
    </td>
    <td width="50%" valign="top">
      <h3>🧭 Arboris Verde Inteligência</h3>
      <p>Apoio ao planejamento, estimativas e leitura de indicadores com premissas explícitas.</p>
      <sub><strong>Direção do produto:</strong> decisões explicáveis, sem promessas automáticas.</sub>
    </td>
  </tr>
</table>

## 🖥️ Versão pública: o que já existe

A branch `main` disponibiliza uma aplicação web/PWA com dados armazenados localmente no navegador.

| Módulo | Recursos da versão pública |
|---|---|
| **Painel** | Visão geral de áreas, serviços, atrasos e rotinas |
| **Áreas verdes** | Cadastro de jardins, canteiros, gramados e setores |
| **Ordens de serviço** | Atividades, prioridades, prazos, horas e status |
| **Diário de campo** | Observações, ações executadas e próximos passos |
| **Calculadoras** | Estimativas de solo, grama, mudas, irrigação e orçamento |
| **Manutenção** | Rotinas recorrentes e previsão de próxima execução |
| **Materiais** | Quantidades, unidades, estoque mínimo e alertas |
| **Backup** | Exportação e importação manual em JSON |
| **Base técnica** | Guias de solo, plantio, irrigação, adubação e gramados |

> **Transparência:** recursos de nuvem, autenticação, sincronização entre dispositivos e integrações nativas estão em evolução. Não são apresentados como funcionalidades prontas da versão pública.

## 🧩 Como o sistema está organizado

```mermaid
flowchart TB
    subgraph CAMPO["ARBORIS VERDE CAMPO"]
      A["Áreas e setores"] --> B["Vistorias e ordens"]
      B --> C["Execução e diário"]
      C --> D["Histórico e evidências"]
    end
    subgraph GESTAO["ARBORIS VERDE GESTÃO"]
      E["Clientes e contratos"] --> F["Equipes e recursos"]
      F --> G["Custos e indicadores"]
    end
    subgraph CONHECIMENTO["CONHECIMENTO TÉCNICO"]
      H["Guias e procedimentos"] --> I["Estimativas e planejamento"]
    end
    D --> G
    I --> B
```

### Arquitetura atual e evolução

| Camada | Situação |
|---|---|
| Aplicação web React + TypeScript + Vite | **Versão pública** |
| Armazenamento local e backup JSON manual | **Versão pública** |
| Capacitor para Android | Em evolução |
| Supabase / PostgreSQL / autenticação | Em evolução |
| Isolamento por workspace e políticas RLS | Em evolução e sujeito a testes |
| Sincronização offline e resolução de conflitos | Requer implementação e validação |

A arquitetura completa, os limites conhecidos e os bloqueios estão descritos em [Estado do projeto](docs/estado-do-projeto.md) e [Arquitetura](docs/arquitetura.md).

## 🚀 Experimente ou execute localmente

**Aplicação publicada:** [viitorsousa01.github.io/Paisagismo-caderno-de-campo](https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/)

**Ambiente de desenvolvimento**

```bash
git clone https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo.git
cd Paisagismo-caderno-de-campo
npm install
npm run dev
```

**Build de produção**

```bash
npm run build
npm run preview
```

Requisitos: Node.js 20 ou superior e npm.

## 📚 Central de conhecimento

A documentação foi organizada para servir tanto a quem utiliza o projeto quanto a quem contribui para seu desenvolvimento.

| Documento | Para que serve |
|---|---|
| [📌 Estado do projeto](docs/estado-do-projeto.md) | Distingue o que está implementado, em evolução e pendente |
| [🧭 Visão do produto e roadmap](docs/visao-do-produto.md) | Objetivos, público e prioridades |
| [🏗️ Arquitetura](docs/arquitetura.md) | Organização técnica e evolução planejada |
| [🔐 Segurança e privacidade](docs/seguranca-e-privacidade.md) | Dados, riscos e critérios de liberação |
| [🛠️ Guia de desenvolvimento](docs/guia-de-desenvolvimento.md) | Instalação, comandos e contribuição |
| [🌱 Preparo do solo](docs/preparo-do-solo.md) | Avaliação e preparo |
| [🪴 Plantio e espaçamento](docs/plantio-e-espacamento.md) | Implantação e distribuição de plantas |
| [💧 Irrigação e adubação](docs/irrigacao-e-adubacao.md) | Manejo hídrico e nutricional |
| [⚽ Gramados](docs/gramados.md) | Implantação e manutenção |
| [✅ Checklists](checklists/) | Conferências de implantação e manutenção |
| [📖 Índice completo](docs/README.md) | Navegação por toda a documentação |

## 🛡️ Segurança, dados e responsabilidade

Na versão pública, os dados permanecem no armazenamento local do navegador. Eles não são sincronizados automaticamente entre aparelhos.

- Exporte backups JSON e mantenha cópias fora do dispositivo.
- Limpar os dados do navegador pode apagar os registros locais.
- Não utilize a versão pública para armazenar senhas ou dados pessoais sensíveis.
- Permissões de câmera e localização devem ser explícitas e justificadas.
- Segredos administrativos nunca devem ser incluídos no código do frontend.

Estimativas e calculadoras são ferramentas de apoio. Não substituem medição em campo, projeto, rótulos de produtos, normas ou orientação de profissional habilitado.

Consulte [Segurança e privacidade](docs/seguranca-e-privacidade.md).

## 🤝 Construído com foco na realidade do campo

O Arboris Verde busca aproximar tecnologia e rotina profissional: manutenção de jardins, implantação de canteiros, gramados, irrigação, materiais, equipes e acompanhamento de serviços.

Sugestões e relatos são bem-vindos em [Issues](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/issues). Ao relatar um problema, descreva o cenário, o resultado esperado e os passos para reproduzi-lo — sem incluir dados pessoais.

---

<div align="center">

**ARBORIS VERDE**  
*Organização para o campo. Clareza para a gestão.*

<sub>Projeto independente em desenvolvimento · Brasil</sub>

</div>
