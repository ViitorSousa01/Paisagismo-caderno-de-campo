# Modelo de ameaças — Arboris Verde

## 1. Objetivo e fronteiras

O modelo identifica ativos, atores, fronteiras de confiança e cenários de abuso que devem orientar arquitetura, implementação e testes.

### Componentes

- Cliente web/PWA.
- Aplicativo Android via Capacitor.
- Armazenamento local e backups exportados.
- Supabase Auth.
- Data API / PostgREST.
- PostgreSQL e políticas RLS.
- Supabase Storage.
- GitHub Actions, repositório e artefatos de release.
- Dispositivos, contas e redes dos usuários.

### Fronteiras de confiança

1. Dispositivo do usuário ↔ aplicação.
2. Aplicação cliente ↔ API.
3. API ↔ PostgreSQL/RLS.
4. API ↔ Storage.
5. Workspace A ↔ Workspace B.
6. Repositório ↔ pipeline ↔ artefato publicado.
7. Ambiente de desenvolvimento ↔ produção.

Tudo que vem do cliente, inclusive IDs, workspace_id, metadados, arquivos, datas e conteúdo offline, deve ser considerado não confiável.

## 2. Ativos a proteger

| Ativo | Confidencialidade | Integridade | Disponibilidade |
|---|---|---|---|
| Dados de clientes e contratos | Alta | Alta | Média |
| Áreas, endereços e coordenadas | Alta | Alta | Média |
| Fotos e documentos de campo | Alta | Alta | Média |
| Ordens, equipes e rotinas | Média/Alta | Alta | Alta |
| Estoque, custos e orçamentos | Alta | Alta | Média |
| Credenciais e sessões | Crítica | Crítica | Alta |
| Dados de workspace e papéis | Crítica | Crítica | Alta |
| Backups e exportações | Alta | Crítica | Alta |
| Segredos de CI e infraestrutura | Crítica | Crítica | Alta |
| Logs e trilhas de auditoria | Alta | Crítica | Alta |

## 3. Atores e capacidades

- Usuário legítimo com papel viewer, worker, supervisor, admin ou owner.
- Usuário malicioso autenticado que tenta ultrapassar seu papel.
- Ex-funcionário cuja associação foi revogada.
- Usuário de outro workspace que tenta enumerar ou alterar IDs.
- Pessoa com acesso físico a aparelho desbloqueado ou backup.
- Atacante externo sem conta.
- Dependência ou action comprometida na cadeia de suprimentos.
- Mantenedor com credenciais ou permissões excessivas.

## 4. Cenários de ameaça

| Cenário | Objetivo do atacante | Controles exigidos |
|---|---|---|
| BOLA/IDOR | Ler ou alterar registros de outro workspace | RLS por linha, autorização por operação, testes A/B |
| Elevação de privilégio | Tornar-se admin/owner ou alterar papéis | RBAC no servidor, política owner-only, trilha auditável |
| Reatribuição de tenant | Mover registro para outro workspace | workspace_id imutável em updates comuns e integridade por tenant |
| Referência cruzada | Vincular registros de empresas diferentes | FKs compostas/constraints e testes de integridade |
| Roubo de sessão | Reutilizar token em aparelho ou navegador | PKCE, armazenamento seguro, expiração, revogação e MFA administrativo |
| Abuso de recuperação | Tomar conta via reset/OAuth/deep link | Redirect allowlist, proteção de fluxo, testes Android/web |
| Backup exposto | Ler dados de clientes fora do app | Criptografia, aviso de sensibilidade, controle de retenção |
| Arquivo malicioso | Explorar upload/importação | Limites, MIME real, validação de conteúdo, schema estrito |
| XSS/injeção | Executar código ou manipular consultas | codificação contextual, validação, queries parametrizadas, CSP |
| Abuso de API | Exaurir recursos ou automatizar operações | rate limiting, limites por usuário/workspace e monitoramento |
| Supply chain | Inserir código malicioso por dependência/action | lockfile, auditoria, pinning, revisão e provenance |
| Ransomware/exclusão | Destruir ou corromper dados | backups isolados, retenção, restauração testada e logs |
| Vazamento por logs | Expor tokens, e-mails, GPS ou dados pessoais | redaction, minimização e acesso restrito |
| Dispositivo compartilhado | Expor dados entre contas | armazenamento por identidade, logout e bloqueio de contexto |

## 5. Regras arquiteturais obrigatórias

- O cliente não decide sua própria autorização.
- Nenhum identificador fornecido pelo cliente é prova de propriedade.
- Toda tabela em schema exposto precisa de RLS e grants mínimos.
- Toda política UPDATE precisa validar estado antigo e novo.
- workspace_id deve ser imutável em operações comuns; mudança administrativa exige fluxo privilegiado auditado.
- Toda relação entre entidades deve respeitar o mesmo tenant.
- Views, RPCs, triggers e funções privilegiadas precisam de revisão específica.
- Arquivos privados nunca devem receber URL pública permanente.
- Dados offline e backups são tratados como dados sensíveis.
- Operações de sincronização devem ser idempotentes, versionadas e resistentes a replay/conflito.
- Segredos administrativos nunca são enviados ao cliente.
- Logs não podem conter senha, token, chave, conteúdo privado ou coordenada desnecessária.

## 6. Priorização

Prioridade 0: isolamento multi-tenant, autenticação, segredos e integridade de dados.  
Prioridade 1: backup, sessão, upload, sincronização, auditoria e pipeline.  
Prioridade 2: endurecimento de dispositivo, detecção, continuidade e revisão independente.

## 7. Revisão do modelo

Revisar este modelo quando:
- entrar novo módulo ou tipo de dado;
- for criada nova tabela, view, RPC ou Edge Function;
- houver novo papel ou fluxo de convite;
- entrar integração externa ou pagamento;
- mudar o modelo de sincronização;
- ocorrer incidente ou finding relevante;
- houver mudança de fornecedor ou arquitetura.