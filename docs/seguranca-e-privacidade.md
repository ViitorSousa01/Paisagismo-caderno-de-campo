# Segurança e privacidade

## Objetivo

Este documento define os princípios mínimos para proteger dados de profissionais, clientes, condomínios, clubes e equipes que possam utilizar o VerdeOS.

A documentação não é uma certificação nem substitui uma auditoria técnica. Os controles precisam ser testados no código e no ambiente real antes de declarar o produto pronto para produção.

## 1. Classificação dos dados

| Categoria | Exemplos | Tratamento esperado |
|---|---|---|
| Operacionais | tarefas, áreas, rotinas e materiais | Acesso restrito ao usuário/workspace |
| Comerciais | clientes, contatos, contratos e orçamentos | Acesso mínimo por função |
| Evidências | fotos, documentos e relatórios | Privado por padrão |
| Localização | coordenadas de áreas e visitas | Coleta explícita e finalidade definida |
| Credenciais | senhas, tokens e segredos | Nunca registrar em logs ou versionar |

Evite inserir dados pessoais reais em issues, screenshots, exemplos e ambientes de teste.

## 2. Versão pública local-first

Na branch `main`, os dados são armazenados localmente no navegador.

Riscos e cuidados:
- Limpar dados do site pode apagar registros.
- Backup manual deve ser exportado e guardado fora do aparelho.
- Arquivos JSON podem conter informações comerciais: proteja-os como documentos privados.
- Não utilize dispositivos compartilhados sem encerrar a sessão do navegador e proteger o aparelho.
- A aplicação local não oferece isolamento multiusuário.

## 3. Regras para a evolução em nuvem

Na branch `evolution/native-platform-foundation`, a estrutura Supabase prevê workspaces, membros, papéis, RLS e Storage privado.

Antes de habilitar acesso externo:
- Revisar RLS em todas as tabelas expostas.
- Testar leitura, inserção, atualização e exclusão com usuários de workspaces diferentes.
- Garantir que um usuário não consiga alterar o `workspace_id` para acessar dados de outra organização.
- Validar políticas de Storage para leitura, upload, atualização e remoção.
- Conferir privilégios SQL e funções `SECURITY DEFINER`.
- Ativar confirmação de e-mail e recuperação segura.
- Configurar MFA para contas administrativas quando disponível.
- Restringir URLs de retorno OAuth.
- Definir limites contra abuso e automação indevida.

## 4. Segredos e configuração

Nunca colocar no repositório, frontend, APK ou variáveis com prefixo `VITE_`:
- `service_role`;
- chaves `sb_secret`;
- Client Secret OAuth;
- tokens administrativos;
- senhas ou credenciais de banco.

Somente chaves publicáveis/anon apropriadas podem ser utilizadas no cliente, sempre com RLS ativa e validada. Segredos devem ficar em gerenciadores de segredo do ambiente de execução/CI.

## 5. Câmera, localização e arquivos

- Solicitar permissão no contexto da ação que precisa dela.
- Explicar por que a permissão é necessária.
- Não coletar localização contínua ou em segundo plano como padrão.
- Registrar coordenadas somente quando o usuário solicitar uma ação compatível.
- Manter fotos e documentos privados por padrão.
- Validar tipo, tamanho e origem dos arquivos.
- Não expor links permanentes públicos para evidências privadas.

## 6. Backup, migração e exclusão

Qualquer migração de dados locais para nuvem deve:
1. Criar backup exportável antes de iniciar.
2. Mostrar claramente o que será enviado.
3. Exigir confirmação do usuário.
4. Interromper a operação se houver risco de sobrescrever dados existentes.
5. Informar o resultado e os registros que falharam.
6. Permitir exportar os dados após a migração.

Exclusões devem ser explícitas, auditáveis quando apropriado e cobertas por testes. A política de retenção e exclusão definitiva precisa ser definida antes da operação comercial.

## 7. Checklist de liberação

- [ ] RLS revisada em todas as tabelas e testada com usuários distintos.
- [ ] Testes negativos de acesso entre workspaces aprovados.
- [ ] Storage privado validado para todos os papéis.
- [ ] Nenhum segredo administrativo incluído em artefatos cliente.
- [ ] Autenticação, confirmação, recuperação e logout testados.
- [ ] OAuth e deep links testados em Android real.
- [ ] Permissões de câmera e GPS verificadas.
- [ ] Backup, migração, restauração e exclusão testados.
- [ ] Sincronização offline/online e conflitos testados.
- [ ] Política de privacidade, termos e canal de contato publicados.
- [ ] Logs revisados para evitar dados pessoais e tokens.
- [ ] Plano de resposta a incidentes definido.

## 8. Reporte responsável de falhas

Ao relatar uma vulnerabilidade, não publique tokens, dados de clientes, screenshots com informações pessoais ou instruções que exponham usuários. Abra uma comunicação privada ao mantenedor quando houver canal apropriado.

**Regra de liberação:** um build aprovado comprova compilação; não comprova segurança, privacidade, integridade de dados nem prontidão para produção.
