# Plano de validação de segurança — Arboris Verde

## 1. Objetivo

Transformar requisitos de segurança em testes reproduzíveis. O plano deve ser executado em ambiente de desenvolvimento/staging com dados sintéticos, nunca contra dados reais sem autorização formal.

Referencial principal: OWASP ASVS 5.0.0. A cobertura deve ser mapeada por requisito e evidência; não basta executar scanners.

## 2. Portões de qualidade

| Portão | Condição para aprovação |
|---|---|
| PR | Build, análise estática, segredos e dependências verificados |
| Banco | RLS, grants, FKs por tenant e funções privilegiadas testadas |
| Autenticação | Cadastro, confirmação, login, MFA administrativo, reset, logout e revogação testados |
| Android/PWA | Sessão, permissões, deep links, armazenamento e cache testados |
| Sincronização | Idempotência, conflitos, troca de conta, replay e perda de conexão testados |
| Release | Nenhuma vulnerabilidade crítica/alta sem mitigação aprovada; backup/restauração demonstrados |
| Produção | Monitoramento, resposta a incidentes, contatos e responsáveis definidos |

## 3. Matriz de testes obrigatórios

### Identidade e sessão
- Cadastro exige confirmação de e-mail quando habilitada.
- Senha fraca é rejeitada; recuperação não revela se um e-mail existe.
- Tokens expirados, revogados ou de sessão encerrada não autorizam operações sensíveis.
- MFA é exigida para funções administrativas conforme política.
- Redirect OAuth aceita somente destinos explicitamente permitidos.
- Deep link Android não permite que outro aplicativo capture ou injete sessão.
- Logout encerra sessão e limpa o contexto local conforme a política de retenção.

### Isolamento multi-tenant
Criar workspace A e workspace B, com usuários e papéis independentes.

Para cada tabela, testar SELECT, INSERT, UPDATE e DELETE:
- A não lê B.
- A não cria registro com workspace_id de B.
- A não muda workspace_id de registro de A para B.
- A não altera papel de usuário de B.
- worker não executa operações exclusivas de supervisor/admin/owner.
- usuário removido perde acesso nas operações seguintes.
- filtros por ID, joins, RPCs e views não contornam RLS.

### Integridade referencial
- Impedir que site de B seja associado a cliente de A.
- Impedir que área de B seja associada a ordem de A.
- Impedir que movimento de estoque de A use material de B.
- Impedir que anexo de A aponte para ordem/área de B.
- Testar exclusões, cascatas e referências órfãs.

### Storage
- Bucket privado não permite leitura anônima.
- Usuário A não lê, substitui ou remove arquivo de B.
- Caminho do objeto não pode ser usado para trocar tenant.
- Tipo real, tamanho, extensão e conteúdo são validados.
- URL assinada expira no prazo definido.
- Upsert só funciona com INSERT + SELECT + UPDATE autorizados quando aplicável.

### Aplicação e importação
- Entrada do usuário é renderizada sem execução de HTML/script.
- JSON inválido, excessivo, versão desconhecida ou com campos inesperados é rejeitado.
- Importação não substitui dados antes de validar o arquivo inteiro.
- Backup exportado não inclui token, sessão ou segredo.
- Dados pessoais não aparecem em console, logs, telemetria ou mensagens de erro.
- Limites de texto, número, arquivo e quantidade são aplicados.

### Offline e sincronização
- Alteração offline não ganha autorização ao sincronizar.
- Requisição repetida não duplica operações.
- Versão antiga não sobrescreve silenciosamente uma versão nova.
- Conflitos são detectados e resolvidos com decisão explícita.
- Troca de conta bloqueia dados da identidade anterior.
- Revogação de membro impede novos envios.
- Falha parcial preserva backup e estado recuperável.

### Plataforma e supply chain
- Nenhuma chave administrativa aparece em bundle, APK, source map ou log.
- Dependências têm lockfile versionado e auditoria.
- Actions de terceiros são revisadas e fixadas por SHA em pipelines críticos.
- CodeQL e secret scanning não têm alertas críticos/altos sem tratamento.
- Headers, CSP e configuração de cache são revisados para web.
- APK release usa assinatura protegida fora do repositório.

### Continuidade
- Backup automático e cópia isolada existem para dados de produção.
- Restauração é testada periodicamente.
- RPO/RTO são definidos pelo produto e pelo contrato.
- Exclusão e retenção são testadas, inclusive backups e anexos.
- Plano de incidente é exercitado.

## 4. Evidências

Para cada teste, guardar:
- ID do caso;
- versão/commit testado;
- ambiente;
- dados sintéticos usados;
- passos executados;
- resultado esperado e obtido;
- logs redigidos;
- responsável e data;
- finding vinculado, se falhar.

Nunca guardar tokens, senhas ou dados reais nas evidências.

## 5. Política de bloqueio

- Crítico: bloqueia imediatamente merge e release.
- Alto: bloqueia release; correção obrigatória ou exceção formal com prazo, responsável e mitigação.
- Médio: correção priorizada e avaliação de risco documentada.
- Baixo: correção planejada, sem ignorar recorrência.

Nenhum scanner substitui revisão manual, teste de autorização e teste de invasão independente.