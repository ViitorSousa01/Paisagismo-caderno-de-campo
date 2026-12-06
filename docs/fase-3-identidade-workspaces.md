# Fase 3 — Identidade, organizações e isolamento

## Entregas implementadas nesta branch

- Supabase Auth com login por e-mail/senha, cadastro, encerramento de sessão, recuperação de senha e atualização de senha após fluxo de recuperação.
- Cadastro envia metadados descritivos de perfil e tipo/nome do workspace. A atribuição de papel continua no trigger confiável do banco; o cliente não define papel.
- Seleção explícita de workspace após autenticação. A seleção salva é revalidada contra as memberships retornadas pelo servidor.
- Serviço de workspaces exige identidade confirmada com `auth.getUser()`, lista apenas memberships visíveis e não escolhe arbitrariamente uma organização.
- Dados locais do caderno e estimativas passam a usar namespace composto por usuário + workspace. Trocar organização remonta a aplicação com outro namespace.
- Dados legados globais (`verdeos-data-v2` e `verdeos-quotes`) não são importados automaticamente. A tela de configuração oferece exportação do backup legado; a migração/importação deve ser uma ação posterior explícita.
- Interface exibe o workspace e oferece troca; o botão de perfil encerra a sessão.
- Cliente browser/mobile usa apenas URL e publishable key; não contém service_role/secret.
- Tipos TypeScript do schema público foram gerados a partir do projeto Supabase conectado e vinculados ao cliente e ao serviço de workspaces. Eles refletem o schema consultado, mas não substituem migrations versionadas.
- Testes unitários para namespace e matriz básica de capacidades de papel.

## Modelo de autorização observado no Supabase

- 14 tabelas públicas observadas, todas com RLS habilitado.
- 13 migrations registradas no projeto conectado.
- Roles existentes: owner, admin, supervisor, worker e viewer.
- As funções privadas `is_workspace_member` e `has_workspace_role` consultam membership vinculada a `auth.uid()`; wrappers públicos delegam às funções privadas.
- Trigger `private.handle_new_user` cria perfil, workspace, membership owner e assinatura free; papel owner é atribuído pelo banco, não por metadados enviados pelo cliente.
- Bucket `verdeos-files` é privado segundo a auditoria anterior.

## Limitações e bloqueios que impedem declarar produção pronta

1. A aplicação principal ainda mantém os módulos operacionais em armazenamento local; esta entrega isola esses dados por identidade/workspace, mas não implementa sincronização cloud dos módulos.
2. Não foram criados usuários de teste nem executados testes positivos/negativos com duas identidades reais no ambiente conectado.
3. As 13 migrations aplicadas no projeto Supabase não estão versionadas no repositório (não há árvore `supabase/migrations` na branch consultada). Não é seguro alterar o schema nem declarar o banco reproduzível até reconciliar e versionar o histórico.
4. Não foram alteradas configurações Auth, redirect URLs, SMTP, OAuth, RLS, Storage ou dados no projeto conectado.
5. Configuração de variáveis e URLs de redirect ainda precisa ser validada em ambiente de preview e Android.
6. Testes de RLS/Storage ponta a ponta e revisão independente continuam obrigatórios antes de liberar multiusuário.

## Critérios de aceite

- [x] Login/cadastro/reset de senha implementados no cliente.
- [x] Seleção explícita de workspace e revalidação de membership.
- [x] Namespaces locais por usuário e workspace.
- [x] Dados globais antigos preservados e exportáveis, sem migração automática.
- [x] Capacidades de papel explicitadas em helper (não substituem RLS).
- [x] Build web, typecheck e testes unitários aprovados em CI (execução `47596222356`).
- [ ] Build Android da execução mais recente; execução anterior na mesma branch passou.
- [ ] Testes de isolamento positivos e negativos com duas identidades em ambiente de teste.
- [ ] Reconciliação das migrations aplicadas com arquivos versionados.
- [ ] Validação de Auth/redirects/Storage em preview e Android.
- [x] CodeQL, Gitleaks e auditoria npm sem findings high/critical aprovados na execução `47596222319`.
- [ ] Revisão final e aprovação antes do merge.

**Conclusão:** implementação de cliente substancialmente concluída, mas Fase 3 permanece em validação e bloqueada para merge/liberação até os critérios pendentes serem comprovados.


## Resultados de CI observados na primeira execução

- Build web e Android falharam no primeiro check por dois erros TypeScript no adaptador da aplicação (`userId` ausente no destructuring e export default antigo). Correção aplicada na branch; aguarda novo CI.
- A auditoria npm identificou vulnerabilidades transitivas no Vitest 3.2.7, incluindo advisories críticos em `tinypool`. Vitest atualizado para 5.1.2 após confirmar requisito Vite >=6.4 e Node >=22.12; nova auditoria precisa confirmar resolução.
- CodeQL e Gitleaks passaram na execução mais recente.
- Auditoria npm passou no limite high/critical, mas reportou três advisories moderados transitivos em `workbox-build` (`glob`/`minimatch`); não foram forçados overrides potencialmente incompatíveis.
