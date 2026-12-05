# Arquitetura do VerdeOS

## 1. Objetivo arquitetural

Construir uma plataforma mobile-first para operação de jardinagem e paisagismo, com uso confiável em campo, preservação dos dados e possibilidade de evoluir de profissional individual para equipes e organizações.

Princípios:
- **Offline-first:** perda de conexão não pode impedir o registro básico de trabalho.
- **Dados sob controle do usuário:** exportação, migração e restauração devem ser explícitas.
- **Segurança por padrão:** acesso mínimo, segregação por organização e armazenamento privado.
- **Permissões conscientes:** câmera e localização somente após ação clara do usuário.
- **Transparência técnica:** estimativas e recomendações precisam mostrar premissas e limites.
- **Evolução verificável:** a documentação diferencia a arquitetura pública da arquitetura em desenvolvimento.

## 2. Arquitetura da versão pública (`main`)

A versão pública é uma aplicação React + TypeScript + Vite, instalável como PWA. Os dados de trabalho ficam no armazenamento local do navegador e podem ser exportados/importados em JSON.

```mermaid
flowchart TB
    U[Usuário] --> UI[React + TypeScript]
    UI --> APP[Regras e módulos da aplicação]
    APP --> LS[(Armazenamento local)]
    APP --> BK[Exportação / importação JSON]
    BK --> FILE[Arquivo de backup do usuário]
    UI --> PWA[Vite PWA / cache da aplicação]
```

### Limites dessa arquitetura

- Dados locais não são sincronizados automaticamente.
- Outro aparelho não recebe os registros automaticamente.
- Limpar dados do navegador pode remover o conteúdo local.
- Backup JSON precisa ser guardado pelo usuário em local seguro.
- Armazenamento local não substitui cópia de segurança.

## 3. Arquitetura em evolução

A branch `evolution/native-platform-foundation` prepara uma arquitetura com:

| Camada | Tecnologia / responsabilidade |
|---|---|
| Interface | React, TypeScript e Vite |
| Aplicativo Android | Capacitor 7 |
| Serviços nativos | Câmera, GPS, compartilhamento e armazenamento seguro |
| Identidade | Supabase Auth (ainda sujeito a configuração e liberação) |
| Banco | PostgreSQL gerenciado pelo Supabase |
| Autorização | Row Level Security (RLS) por workspace |
| Arquivos | Supabase Storage com bucket privado |
| Sincronização | Fila local, mapeamento de IDs, versões e detecção de conflitos |
| CI | GitHub Actions para build e APK de depuração |

```mermaid
flowchart TB
    USER[Profissional / equipe] --> CLIENT[React + TypeScript]
    CLIENT --> LOCAL[(Dados locais)]
    CLIENT --> CAP[Capacitor Android]
    CAP --> DEVICE[Câmera · GPS · Compartilhamento]
    CLIENT --> AUTH[Supabase Auth]
    AUTH --> API[Supabase API]
    API --> DB[(PostgreSQL)]
    API --> STORAGE[Storage privado]
    DB --> RLS[RLS e papéis por workspace]
    LOCAL <--> SYNC[Fila de sincronização e conflitos]
    SYNC <--> API
```

Este diagrama é o desenho da evolução técnica. Ele não afirma que autenticação, sincronização, upload de arquivos ou publicação Android estejam liberados para uso amplo.

## 4. Domínios funcionais

- **Identidade e organização:** perfil, workspace, membros e papéis.
- **Clientes e locais:** contratantes, propriedades e unidades atendidas.
- **Cadastro verde:** áreas, canteiros, gramados, árvores, medidas e condições.
- **Operação:** ordens, agenda, execução, responsáveis e ocorrências.
- **Diário de campo:** observações, evidências, fotos e histórico.
- **Materiais:** estoque, entradas, saídas e consumo por serviço.
- **Técnico:** inspeções, espécies, manejo e calculadoras.
- **Gestão:** contratos, orçamento, custo/hora, produtividade e relatórios.
- **Inteligência:** apoio à análise e planejamento com fontes e incertezas explícitas.

## 5. Dados e sincronização

A evolução de nuvem utiliza workspaces para separar os dados de cada organização. A camada de sincronização deve preservar os registros locais, evitar sobrescrita silenciosa e detectar edições concorrentes.

Requisitos obrigatórios:
1. Criar backup antes da migração.
2. Mostrar ao usuário o destino e o volume de dados envolvidos.
3. Não importar sobre um workspace que já contenha dados sem fluxo explícito e seguro.
4. Usar identificadores estáveis e controle de versão.
5. Detectar conflitos e permitir resolução compreensível.
6. Tratar exclusão e anexos de forma consistente.
7. Manter exportação e restauração disponíveis.

## 6. Segurança por camada

- Cliente recebe somente chave publicável/anon.
- Segredos administrativos nunca podem estar em código cliente, APK ou variáveis `VITE_*`.
- Tabelas expostas precisam de RLS e testes negativos de autorização.
- Bucket de arquivos deve permanecer privado.
- Localização não deve ser coletada continuamente em segundo plano.
- Papéis devem seguir privilégio mínimo.
- Autenticação não deve ser ativada antes da validação de cadastro, sessão, recuperação e encerramento.

Detalhes: [Segurança e privacidade](./seguranca-e-privacidade.md).

## 7. Decisões e limites conhecidos

- PWA local-first foi a primeira entrega para evitar exigir backend desde o início.
- Capacitor é usado para aproximar a experiência Android dos recursos nativos.
- Supabase foi escolhido para autenticação, PostgreSQL e Storage na evolução.
- A sincronização é uma área de alto risco: requer testes de concorrência, rede instável, duplicidade, exclusão e recuperação.
- A arquitetura comercial e os planos ainda dependem de validação com usuários reais.

## 8. Referências de implementação

- [Package e scripts](../package.json)
- [Configuração Capacitor](../capacitor.config.ts)
- [Cliente Supabase na branch de evolução](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/blob/evolution/native-platform-foundation/src/lib/supabase.ts)
- [Sincronização na branch de evolução](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/blob/evolution/native-platform-foundation/src/lib/cloudSync.ts)
- [Migrações SQL na branch de evolução](https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo/tree/evolution/native-platform-foundation/supabase/migrations)
