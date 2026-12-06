# 📚 Documentação VerdeOS

Bem-vindo à central de documentação do **VerdeOS**. Este índice separa a documentação do produto, os guias de uso e as referências técnicas.

> A documentação distingue a versão pública `main` da fundação em desenvolvimento na branch `evolution/native-platform-foundation`. Não considere planejado ou experimental como recurso liberado.

## Comece por aqui

| Se você quer… | Leia |
|---|---|
| Entender o que é o VerdeOS | [Visão do produto](./visao-do-produto.md) |
| Saber o que funciona hoje | [Estado do projeto](./estado-do-projeto.md) |
| Entender como o sistema é organizado | [Arquitetura](./arquitetura.md) |
| Instalar e executar localmente | [Guia de desenvolvimento](./guia-de-desenvolvimento.md) |
| Entender os cuidados com dados | [Segurança e privacidade](./seguranca-e-privacidade.md) |

## Segurança e engenharia de confiança

| Objetivo | Documento |
|---|---|
| Consultar os riscos identificados no código | [Auditoria inicial de segurança](./auditoria-seguranca.md) |
| Entender atores, ativos e ameaças | [Modelo de ameaças](./modelo-de-ameacas.md) |
| Conferir os testes exigidos antes de liberar | [Plano de validação de segurança](./plano-de-validacao-seguranca.md) |
| Responder a vazamentos e incidentes | [Resposta a incidentes](./resposta-a-incidentes.md) |
| Acompanhar correções e fases de segurança | [Roadmap de segurança](./roadmap-seguranca.md) |
| Reportar vulnerabilidade com responsabilidade | [Política de segurança](../SECURITY.md) |

## 🌿 Conhecimento técnico de campo

| Tema | Documento |
|---|---|
| Solo | [Preparo do solo](./preparo-do-solo.md) |
| Implantação | [Plantio e espaçamento](./plantio-e-espacamento.md) |
| Manejo hídrico e nutricional | [Irrigação e adubação](./irrigacao-e-adubacao.md) |
| Gramados | [Manejo de gramados](./gramados.md) |

## 🧰 Checklists e exercícios

- [Checklist de implantação de canteiro](../checklists/implantacao-de-canteiro.md)
- [Checklist de manutenção semanal](../checklists/manutencao-semanal.md)
- [Exercício: diagnóstico de canteiro](../exercicios/01-diagnostico-de-canteiro.md)

## 🧭 Mapa de leitura recomendado

```mermaid
flowchart TD
    A[Visão do produto] --> B[Estado do projeto]
    B --> C[Arquitetura]
    C --> D[Desenvolvimento]
    D --> E[Segurança e privacidade]
    E --> F[Auditoria e modelo de ameaças]
    F --> G[Plano de validação]
    G --> H[Guias técnicos e checklists]
```

## Convenções

- **Implementado:** existe na versão indicada e pode ser conferido no código.
- **Em desenvolvimento:** existe trabalho em branch ou implementação parcial; ainda requer validação.
- **Planejado:** direção futura, sem promessa de entrega.
- **Bloqueado para liberação:** depende de teste, configuração ou revisão antes de uso amplo.

Documentação também é parte do produto: quando uma funcionalidade mudar, atualize o estado, os limites conhecidos e o guia correspondente.
