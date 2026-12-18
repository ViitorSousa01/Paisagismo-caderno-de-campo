# Roadmap de engenharia de segurança — Arboris Verde

## Princípios

- Segurança é requisito de produto e critério de aceite.
- Não habilitar recursos de nuvem antes dos testes de autorização.
- Não tratar build aprovado como prova de segurança.
- Não armazenar segredos administrativos no cliente.
- Não publicar afirmações de certificação sem auditoria e evidência.

## Fases

### Fase 0 — Governança e diagnóstico
- [x] Inspecionar arquitetura publicada e branch de evolução.
- [x] Identificar riscos iniciais e registrar evidências.
- [x] Criar modelo de ameaças.
- [x] Definir política de reporte e resposta a incidentes.
- [x] Definir plano de validação.
- [ ] Revisão independente dos achados de alta gravidade.

### Fase 1 — Corrigir isolamento e integridade
- [x] Revogar privilégios excessivos de tabela e corrigir defaults SQL (CRUD apenas para authenticated).
- [x] Impedir alteração de `workspace_id` em UPDATE com triggers nas 12 tabelas multi-tenant.
- [x] Confirmar e versionar FKs compostas por workspace (migração remota reconciliada).
- [ ] Revisar todas as policies, grants, views e funções.
- [ ] Criar testes RLS para todos os papéis e workspaces.
- [ ] Criar testes de Storage por workspace.
- [x] Executar Security Advisors e complementar com revisão manual do catálogo PostgreSQL.

### Fase 2 — Proteção do cliente e dados
- [ ] Separar armazenamento local por usuário/workspace.
- [ ] Implementar bloqueio seguro ao trocar de conta.
- [ ] Validar schema e limites dos backups.
- [ ] Projetar backup criptografado e recuperação de chave.
- [ ] Rever armazenamento de sessão web e Android.
- [ ] Rever deep links, OAuth e PKCE.
- [ ] Aplicar política de minimização e retenção de dados.

### Fase 3 — Pipeline e cadeia de suprimentos
- [ ] Gerar e versionar package-lock.json.
- [ ] Substituir npm install por npm ci em CI.
- [x] Adicionar CodeQL e Gitleaks ao CI.
- [x] Adicionar `npm audit --audit-level=high`; 3 findings moderados de Workbox permanecem monitorados.
- [x] Fixar Actions críticas do pipeline por SHA.
- [ ] Proteger branches e exigir revisão/checks.
- [ ] Assinar e proteger artefatos de release.

### Fase 4 — Operação e continuidade
- [ ] Definir logs de auditoria resistentes a adulteração.
- [ ] Configurar alertas de autenticação, autorização e abuso.
- [ ] Definir rate limits e limites por tenant.
- [ ] Automatizar backups e retenção.
- [ ] Testar restauração e recuperação.
- [ ] Definir RPO/RTO.
- [ ] Formalizar resposta a incidentes e privacidade.

### Fase 5 — Verificação independente
- [ ] Revisão manual de arquitetura e código.
- [ ] Teste de invasão web/API/Android.
- [ ] Testes de isolamento multi-tenant.
- [ ] Reteste das correções.
- [ ] Avaliação de privacidade/LGPD.
- [ ] Aprovação formal de release.

## Critérios de produção

A autenticação e sincronização multiusuário só poderão ser habilitadas quando as Fases 1 e 2 tiverem os controles críticos concluídos e comprovados. A operação comercial deve ainda cumprir os portões das Fases 3 e 4 e passar por verificação independente proporcional ao risco.

## Status

Governança, pipeline inicial e duas correções críticas do banco conectado foram implementadas. O histórico de migrações foi reconciliado na branch de evolução. Permanecem pendentes lockfile versionado, testes RLS multiusuário/Storage, revisão integral de privilégios e views, proteção do armazenamento local, backups/recuperação, monitoramento e auditoria independente. A autenticação continua desabilitada por padrão.