# Contas, autenticação e sincronização do VerdeOS

## Métodos de acesso planejados
- E-mail e senha com confirmação de endereço.
- Login social com Google via OAuth 2.0 e retorno por deep link no Android.
- Recuperação de senha por e-mail.
- Sessão persistente gerenciada pelo Supabase Auth; no Android, tokens guardados por plugin de armazenamento seguro baseado no Android Keystore.
- Contas individuais, empresas, condomínios e clubes, com papéis de proprietário, administrador, supervisor, trabalhador e consulta.

O aplicativo nunca recebe nem armazena o segredo OAuth do Google. O Client ID e o Client Secret ficam somente na configuração do provedor Google do Supabase.

## Configuração obrigatória do Google
O código do botão e o retorno Android estão preparados. O provedor não pode ser ativado sem credenciais OAuth criadas pelo proprietário do projeto.

1. No Google Cloud Console, crie ou selecione um projeto e configure Google Auth Platform.
2. Configure a tela de consentimento, nome VerdeOS, e-mail de suporte, política de privacidade e público permitido.
3. Crie um OAuth Client ID do tipo **Web application**.
4. Em **Authorized JavaScript origins**, adicione `https://viitorsousa01.github.io` (e `http://localhost:5173` somente para desenvolvimento local).
5. Em **Authorized redirect URIs**, adicione exatamente:
   \`https://moigudfkdovasmthsoty.supabase.co/auth/v1/callback\`
6. No Supabase Dashboard, abra **Authentication → Sign In / Providers → Google**.
7. Ative Google e informe o Client ID e Client Secret gerados pelo Google. Salve.
8. Em **Authentication → URL Configuration → Redirect URLs**, adicione:
   - \`https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/**\`
   - \`br.com.verdeos.app://auth/callback\`
9. Não coloque o Client Secret no GitHub, no APK, em variáveis \`VITE_*\` ou no código-fonte.

Esta versão usa OAuth pelo navegador e retorno por deep link no Capacitor. Se futuramente migrarmos para o Google Credential Manager nativo, será necessário também criar um OAuth Client ID do tipo Android com o SHA-1 da assinatura e adicioná-lo ao provedor Supabase.

A tela de consentimento do Google pode exigir verificação de marca para uso público. Até concluir essa configuração, o botão Google poderá retornar que o provedor não está habilitado.

## Endurecimento recomendado no Supabase Auth
Antes de abrir cadastro ao público:
- Exigir confirmação de e-mail.
- Definir senha mínima de 12 caracteres e habilitar proteção contra senhas vazadas, se disponível no plano.
- Configurar SMTP próprio e confiável para confirmação e recuperação; não depender do serviço de e-mail limitado de testes para produção.
- Restringir URLs de redirecionamento aos domínios e deep links do VerdeOS.
- Ativar CAPTCHA/anti-bot para cadastro e recuperação se houver abuso.
- Ativar MFA TOTP para proprietários e administradores; exigir MFA para ações administrativas quando a operação crescer.
- Revisar limites de tentativas e alertas de segurança.
- Nunca expor \`service_role\`, chaves secretas ou tokens administrativos no cliente.

A validação de 12 caracteres no formulário melhora a experiência, mas a regra definitiva também deve ser aplicada no serviço Supabase Auth.

## Migração local para nuvem
Ao entrar pela primeira vez em um aparelho com dados locais, o VerdeOS apresenta duas opções:
- **Migrar estes registros para a nuvem:** exporta um backup JSON antes e tenta importar as áreas, ordens, diário, rotinas, materiais e orçamentos.
- **Usar os dados que já estão na nuvem:** exporta um backup local e baixa os registros do espaço de trabalho.

A migração é interrompida se já houver dados na nuvem, para evitar sobrescrever registros de outro aparelho. O usuário pode continuar no modo local enquanto decide.

## Sincronização e conflitos
- Alterações locais são enfileiradas e enviadas quando há conexão.
- A nuvem é isolada por espaço de trabalho com Row Level Security.
- O aplicativo usa timestamps do servidor para detectar edições simultâneas.
- Em conflito, o app não sobrescreve automaticamente: o usuário escolhe usar a versão da nuvem ou manter a versão deste aparelho.
- O backup JSON continua disponível.
- A exclusão sincronizada e a resolução granular de anexos ainda exigem testes específicos antes de uso empresarial intensivo.

## Android e privacidade
- Deep link de autenticação: \`br.com.verdeos.app://auth/callback\`.
- GPS é solicitado somente após ação explícita; não há rastreamento contínuo ou em segundo plano.
- Fotos e documentos devem permanecer no bucket privado do workspace.
- Não coletar localização de trabalhadores continuamente. Check-in futuro deve ser explícito, visível e vinculado a uma ordem de serviço.

## Estado de liberação
Não ativar \`VITE_ENABLE_AUTH\` na versão publicada até:
1. Concluir configuração do provedor Google e URLs de retorno.
2. Passar build web e Android.
3. Passar teste de instalação e abertura em emulador.
4. Instalar no Galaxy A35 e testar login, retorno Google, GPS, câmera e permissões.
5. Testar dois usuários em workspaces distintos, sincronização offline/online e conflitos.
6. Fazer backup e ensaiar migração de dados locais reais.
