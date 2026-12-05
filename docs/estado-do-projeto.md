# Estado do projeto

**Última revisão documental:** 2026-12-05  
**Branch de referência pública:** `main`  
**Branch de evolução técnica:** `evolution/native-platform-foundation`

Este documento é a referência para entender o que existe, o que está sendo construído e o que ainda não deve ser anunciado como disponível.

## Resumo executivo

O VerdeOS possui uma aplicação web/PWA funcional com foco em uso local. Em paralelo, há uma frente de evolução que prepara a base para Android, autenticação, dados em nuvem e operação multiusuário.

A evolução não deve ser confundida com uma versão de produção: os fluxos integrados precisam de testes, revisão e validação em aparelhos reais.

## Matriz de capacidade

| Capacidade | `main` pública | Branch de evolução | Situação de liberação |
|---|---|---|---|
| Interface web responsiva | Disponível | Em evolução | Uso/avaliação da versão pública |
| Cadastro e organização de áreas | Disponível localmente | Integração com banco preparada | Validar migração |
| Ordens e diário de campo | Disponível localmente | Sincronização em desenvolvimento | Testar cenários completos |
| Calculadoras e estimativas | Disponível | Evolução futura | Conferir dados e unidades |
| Rotinas e materiais | Disponível localmente | Modelo de dados preparado | Validar consistência |
| Backup JSON | Disponível | Deve ser preservado | Testar restauração |
| Aplicativo Android | Não é a entrega principal de `main` | Capacitor e workflow APK | Instalação em aparelhos pendente |
| GPS e câmera nativos | Não declarar como recurso da versão pública | Plugins e fluxos preparados | Testar permissões e comportamento |
| Autenticação | Não habilitada na versão pública | Supabase Auth preparado | Bloqueada até configuração e testes |
| Sincronização entre dispositivos | Não disponível na versão pública | Camada de sincronização em desenvolvimento | Bloqueada até testes de conflito |
| Isolamento entre organizações | Não aplicável ao modo local | PostgreSQL/RLS preparado | Exige testes de autorização |
| Cobrança/assinaturas | Não disponível | Apenas estrutura/planejamento | Não implementar cobrança ainda |

## Entregas já presentes na versão pública

- Painel operacional.
- Cadastro de áreas verdes.
- Ordens de serviço com prazo, prioridade, horas e status.
- Diário de campo.
- Calculadoras de planejamento.
- Rotinas recorrentes.
- Controle básico de materiais.
- Backup e restauração em JSON.
- Guias técnicos, checklists e exercício de diagnóstico.

## Evolução técnica em andamento

A branch `evolution/native-platform-foundation` contém trabalho relacionado a:

- Capacitor para empacotamento Android.
- Integrações nativas de câmera, GPS, compartilhamento e armazenamento seguro de sessão.
- Cliente Supabase.
- Migrações SQL e estrutura multi-tenant.
- Políticas RLS e bucket privado.
- Camada de sincronização com controle de versões e conflitos.

A presença desses arquivos não prova que todos os fluxos estejam prontos. O comportamento deve ser validado com ambiente configurado e dados de teste.

## Bloqueadores antes de uma liberação mais ampla

1. Testar instalação, abertura, atualização e restauração no Android real.
2. Validar permissões de câmera e localização em diferentes estados do sistema.
3. Comprovar migração local com backup e consentimento, sem perda de dados.
4. Testar sincronização online/offline, repetição de operações e conflitos entre dois aparelhos.
5. Testar isolamento entre workspaces e tentativas de acesso indevido.
6. Revisar políticas RLS, Storage, autenticação, recuperação de conta e encerramento de sessão.
7. Testar exclusões, anexos e restauração de backup.
8. Definir política de privacidade, retenção e exclusão de dados antes de uso empresarial.

## Critério de conclusão

Uma entrega só muda para **Disponível** quando:
- o fluxo está implementado;
- o comportamento esperado foi testado;
- erros e estados vazios são tratados;
- dados não são perdidos silenciosamente;
- permissões e acesso estão corretos;
- documentação e evidências de validação foram atualizadas.

## Como atualizar este documento

Ao concluir uma função, registre:
- branch e commit;
- escopo implementado;
- testes executados e seus resultados;
- limitações conhecidas;
- instruções de ativação, se houver.

Não marque como concluído apenas porque o build compilou.
