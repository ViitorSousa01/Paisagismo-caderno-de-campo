# Plano de resposta a incidentes — Arboris Verde

## 1. Objetivo

Organizar a resposta a suspeitas de comprometimento, acesso indevido, vazamento, perda, corrupção ou indisponibilidade de dados.

O plano deve ser adaptado ao ambiente real e aos contratos antes da operação comercial.

## 2. Classificação

| Nível | Exemplo | Tratamento |
|---|---|---|
| SEV-1 crítico | Acesso entre workspaces, chave administrativa exposta, vazamento amplo ou alteração maliciosa de dados | Contenção imediata e suspensão do componente afetado |
| SEV-2 alto | Conta administrativa comprometida, exposição limitada de dados, falha relevante de autorização | Revogar acesso, limitar operações e investigar |
| SEV-3 médio | Falha localizada sem evidência de exposição de dados | Corrigir, monitorar e avaliar alcance |
| SEV-4 baixo | Evento suspeito sem impacto confirmado | Registrar e acompanhar |

## 3. Fluxo de resposta

### A. Detectar e registrar
- Registrar horário, sistema, versão e sintomas.
- Preservar logs e evidências com acesso restrito.
- Não copiar dados pessoais desnecessários para tickets.
- Definir responsável pelo incidente.

### B. Conter
- Revogar sessões e credenciais comprometidas.
- Rotacionar segredos expostos.
- Desabilitar temporariamente endpoint, integração, conta ou função vulnerável.
- Restringir uploads, sincronização ou operações de escrita se houver risco de corrupção.
- Preservar evidências antes de limpeza, quando seguro.

### C. Investigar
- Determinar vetor, período, contas, workspaces e dados potencialmente afetados.
- Verificar logs de Auth, API, banco, Storage, CI e provedor.
- Distinguir acesso confirmado de mera possibilidade.
- Não realizar alterações destrutivas durante a coleta.

### D. Erradicar e recuperar
- Corrigir a causa raiz.
- Aplicar migração revisada e testada.
- Restaurar dados somente de cópia verificada.
- Rotacionar chaves e invalidar sessões conforme o impacto.
- Reabrir serviços gradualmente, com monitoramento reforçado.

### E. Comunicar
- Informar mantenedor, responsáveis operacionais e partes afetadas conforme o impacto e as obrigações aplicáveis.
- Avaliar necessidade de comunicação à ANPD e aos titulares conforme a LGPD e regulamentação vigente.
- Não divulgar publicamente dados, tokens ou detalhes exploráveis.

### F. Aprender
- Fazer análise pós-incidente sem culpabilização.
- Documentar linha do tempo, causa, impacto, decisões e ações.
- Criar testes de regressão.
- Atualizar modelo de ameaças, controles e treinamento.

## 4. Checklist inicial

- [ ] Incidente classificado e responsável nomeado.
- [ ] Evidências preservadas e acesso restrito.
- [ ] Sessões/credenciais afetadas revogadas.
- [ ] Segredos comprometidos rotacionados.
- [ ] Componente vulnerável contido.
- [ ] Escopo de usuários, workspaces e dados avaliado.
- [ ] Integridade dos dados verificada.
- [ ] Backup limpo e restauração testada, se necessário.
- [ ] Comunicação jurídica/privacidade avaliada.
- [ ] Correção e teste de regressão aprovados.
- [ ] Relatório pós-incidente concluído.

## 5. Preparação necessária antes da produção

- Definir responsáveis titulares e substitutos.
- Definir canal de emergência e escalonamento.
- Configurar alertas e retenção de logs.
- Definir RPO/RTO e política de backup.
- Definir processo de rotação e revogação.
- Realizar simulado de incidente ao menos periodicamente.
- Manter lista de fornecedores e contatos de suporte.

Este documento é um playbook técnico inicial, não substitui avaliação jurídica ou plano de resposta específico do controlador de dados.