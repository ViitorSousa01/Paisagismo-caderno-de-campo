# Modelo de ameaças e requisitos de segurança — VerdeOS

**Versão:** 1.0  
**Data:** 04/12/2026  
**Status:** referência de engenharia; controles marcados como pendentes não podem ser tratados como implementados.

## 1. Objetivo e princípio

O VerdeOS processará dados operacionais e comerciais de clientes, condomínios, clubes e empresas. A segurança precisa proteger confidencialidade, integridade, disponibilidade e rastreabilidade, sem destruir a capacidade offline do produto.

**Princípio:** autorização no banco e no Storage; identidade e workspace explícitos; mínimo privilégio; nenhuma sincronização silenciosa que perca ou misture dados.

## 2. Ativos que precisam de proteção

- Identidade, e-mail, sessão, tokens e credenciais.
- Cadastro de clientes, contatos, endereços e locais atendidos.
- Plantas, áreas, mapas, coordenadas e fotos.
- Ordens, diário de campo, ocorrências e histórico de manejo.
- Estoque, movimentações, equipamentos e custos.
- Orçamentos, contratos, valores, margens e informações comerciais.
- Backups, anexos, logs e filas offline.
- Papéis, convites, memberships e configurações de cada workspace.

Dados de localização são especialmente sensíveis: coletar somente por ação explícita e finalidade operacional; nunca rastrear continuamente trabalhadores.

## 3. Atores e ameaças

| Ator / evento | Ameaça principal | Controle obrigatório |
|---|---|---|
| Usuário autenticado malicioso | Ler ou alterar dados de outro workspace (BOLA/IDOR) | RLS por membership e FKs compostas por workspace |
| Worker tentando elevar privilégio | Alterar papel, atribuir-se ordem ou editar dados administrativos | Matriz de papéis, políticas RLS, UI coerente e testes negativos |
| Usuário com múltiplos workspaces | Misturar dados por contexto selecionado incorretamente | Seletor explícito, validação server-side e namespace local por workspace |
| Dispositivo perdido/compartilhado | Exposição de cache, arquivos e dados locais | Criptografia local, bloqueio de sessão e logout seguro |
| Atacante via conteúdo web | XSS, roubo de sessão e execução no WebView | CSP, sanitização, dependências controladas e revisão de renderização |
| Arquivo malicioso | Upload de conteúdo executável ou acesso a arquivo de outro tenant | Bucket privado, allowlist MIME/tamanho, paths por workspace e RLS Storage |
| Rede instável ou repetição de requisições | Duplicação, replay ou ressurreição de registros apagados | Idempotência, tombstones, versionamento e fila persistente |
| Dependência comprometida | Código malicioso no build | Lockfile, audit, atualização revisada, permissões mínimas no CI |
| Insider/conta comprometida | Exportação ou alteração indevida | Auditoria administrativa, menor privilégio e revogação de membership |
| Falha de infraestrutura | Perda ou indisponibilidade | Backups testados, restauração ensaiada e observabilidade |

## 4. Fronteiras de confiança

1. **Android/PWA:** não confiar em valores, IDs, workspace ou permissões enviados pelo cliente.
2. **Auth:** JWT identifica a sessão; claims editáveis de `user_metadata` não podem conceder autorização.
3. **Data API/PostgREST:** cada tabela exposta precisa de RLS; filtro na aplicação não substitui RLS.
4. **Postgres:** constraints garantem integridade mesmo se o cliente enviar referências manipuladas.
5. **Storage:** bucket privado e policies próprias; policies de tabelas não protegem arquivos automaticamente.
6. **Serviços externos:** credenciais somente em ambiente server-side; nunca no bundle do cliente.
7. **Backups e logs:** tratar como dados de produção, com controle de acesso e retenção.

## 5. Controles técnicos obrigatórios

### Identidade e sessão
- PKCE para OAuth.
- Senhas com política forte e recuperação segura.
- Revogação de sessão no logout e tratamento de remoção de membros.
- MFA para papéis administrativos antes de escala empresarial.
- Nunca usar `raw_user_meta_data` como fonte de autorização.
- Não distribuir service-role/secret keys no app, APK, PWA ou repositório.

### Multi-tenant e autorização
- Toda consulta e mutação vinculada a workspace autorizado.
- Seleção explícita de workspace e validação de membership no servidor.
- RLS com `USING` e `WITH CHECK` adequados em UPDATE.
- FKs compostas para impedir referências entre workspaces.
- Papéis owner/admin/supervisor/worker/viewer com matriz publicada e testada.
- Testes de acesso cruzado para SELECT, INSERT, UPDATE e DELETE.

### Dados locais e offline
- Não carregar dados antes de resolver identidade e workspace autorizado.
- Separar armazenamento por usuário e workspace.
- Android: banco local criptografado; chave protegida por Android Keystore.
- PWA: documentar limites do armazenamento web; não alegar equivalência ao Keystore.
- Migração transacional, backup prévio, rollback e recuperação após falha.
- Fila de sincronização persistente, idempotente e com tombstones.
- Logout/troca de conta sem exibir dados da sessão anterior.

### Arquivos e Storage
- Bucket privado.
- Allowlist de tipos, tamanho e extensão; validar conteúdo real quando possível.
- Paths iniciados pelo workspace autorizado.
- Upload, download, update e delete testados com dois workspaces.
- Nunca confiar em nome de arquivo fornecido pelo cliente.

### Cliente web e Android
- Política CSP restritiva compatível com os serviços usados.
- Evitar HTML não confiável e sinks perigosos.
- Dependências fixadas em lockfile e revisadas.
- Permissões Android mínimas; GPS/câmera somente quando necessário.
- Logs sem tokens, senhas, dados pessoais, fotos ou coordenadas desnecessárias.
- Atualizações e service worker com estratégia segura de cache e invalidação.

### Operação e governança
- Auditoria de ações administrativas e alterações de papéis.
- Backup com restauração ensaiada; política de retenção e descarte.
- Processo de resposta a incidentes e revogação de sessões.
- Exportação e exclusão de dados com verificação de anexos e cópias.
- Avaliação LGPD: finalidade, base legal, transparência, minimização, direitos do titular e operadores.
- Monitoramento de erros, latência, falhas de sync e tentativas de acesso negadas.

## 6. Matriz mínima de testes de autorização

Cada teste deve usar pelo menos dois workspaces A/B e identidades com papéis diferentes.

| Cenário | Resultado esperado |
|---|---|
| Membro A consulta registro de A | Permitido conforme papel |
| Membro A consulta registro de B | Negado/nenhuma linha |
| Membro A insere registro com workspace_id B | Negado |
| Membro A altera workspace_id de registro A para B | Negado |
| Registro A referencia site/área/material de B | FK composta rejeita |
| Worker altera ordem não atribuída | Negado |
| Worker altera ordem atribuída | Permitido somente nos campos/ações autorizados |
| Viewer tenta inserir, editar ou excluir | Negado |
| Usuário removido tenta usar sessão antiga | Acesso negado nas operações sensíveis |
| Usuário A tenta ler arquivo de B | Negado pelo Storage |
| Upload de MIME não permitido ou arquivo excessivo | Rejeitado |
| Delete offline e retry em outro aparelho | Exclusão converge sem ressuscitar registro |

## 7. Critérios de liberação

### Bloqueadores P0
- Isolamento local por usuário/workspace e proteção dos dados em repouso.
- RLS/Storage com testes positivos e negativos multi-tenant.
- Integridade de todas as FKs tenant-scoped.
- Tombstones, retry idempotente, conflitos e recuperação.
- Ausência de segredos privilegiados no cliente.
- CI verde e revisão de dependências.

### Antes do piloto externo
- Instalação e testes no Android físico.
- Fluxos offline e restauração testados.
- Upload/download e autorização de anexos testados.
- Política de privacidade, retenção e resposta a incidentes documentadas.
- Logs e monitoramento sem vazamento de dados pessoais.

### Antes de escala empresarial
- MFA administrativo.
- Auditoria administrativa consultável.
- Backup e recuperação com RPO/RTO definidos.
- Teste de carga, rate limiting e proteção contra abuso.
- Processo de suporte, incidentes e gestão de vulnerabilidades.
- Revisão independente de segurança.

## 8. Estado em 04/12/2026

**Verificado:** RLS nas 14 tabelas públicas; bucket privado com policies de workspace; 11 FKs tenant-scoped compostas; ausência de SECURITY DEFINER no schema público; helpers privados com `auth.uid()`; baseline SQL estrutural aprovado.

**Pendente:** armazenamento local criptografado e por workspace; seletor explícito; tombstones; testes reais com duas identidades/workspaces; testes funcionais de Storage; paginação e sync completo; CSP/XSS e auditoria de dependências aprofundadas; Android físico; backups/restauração; MFA e trilha de auditoria administrativa.

Este documento é uma lista de controles e critérios, não uma declaração de conformidade ou certificação.
