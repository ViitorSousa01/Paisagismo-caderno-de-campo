# Instalação e configuração do VerdeOS

## Android
O projeto usa Capacitor para empacotar a aplicação web em um aplicativo Android. O workflow do GitHub Actions gera um APK de depuração para testes.

1. Abra o repositório no GitHub e entre em **Actions**.
2. Selecione **Build VerdeOS Android APK**.
3. Abra a execução mais recente com resultado **Success**.
4. Na seção **Artifacts**, baixe **VerdeOS-Android-APK**.
5. Extraia o ZIP e instale `app-debug.apk` no Android.
6. Se o Android pedir, autorize temporariamente a instalação pelo aplicativo usado para abrir o APK.

O APK debug é para teste e distribuição controlada. Para publicar na Play Store será necessário gerar um Android App Bundle (AAB), assinar com uma chave de publicação guardada pelo proprietário e preparar a ficha da loja.

## Backend Supabase
O banco do VerdeOS foi preparado com autenticação, workspaces, dados operacionais, RLS e bucket privado. O cliente usa apenas a chave publicável do projeto.

Variáveis para configurar no ambiente de build:
- `VITE_SUPABASE_URL`: URL do projeto.
- `VITE_SUPABASE_ANON_KEY`: chave publicável (ou anon legada, apenas para compatibilidade).
- `VITE_ENABLE_AUTH`: deve permanecer `false` até a sincronização bidirecional e a migração dos dados locais estarem implementadas e testadas.

Nunca coloque uma chave `service_role` ou `sb_secret` no app, no repositório ou em variáveis `VITE_*`.

## Estado funcional
- O modo local continua sendo a experiência padrão e mantém os dados no aparelho.
- GPS pode ser solicitado explicitamente ao cadastrar uma área ou registrar uma visita.
- As coordenadas registradas podem abrir no aplicativo de mapas.
- O login está preparado no código, mas permanece desativado enquanto a sincronização em nuvem não estiver pronta.
- O bucket de fotos/documentos é privado e usa o UUID do workspace como primeira pasta do caminho.
- O modo offline e o backup local precisam continuar funcionando mesmo depois da ativação futura da nuvem.

## Antes de ativar contas e sincronização
1. Implementar sincronização bidirecional com fila offline e resolução de conflitos.
2. Criar fluxo de migração local com prévia, backup e consentimento.
3. Testar isolamento entre dois usuários e workspaces distintos.
4. Testar upload/download privado de fotos e documentos.
5. Testar recuperação de senha, confirmação de e-mail e encerramento de sessão.
6. Testar no Galaxy A35 e em outro Android com GPS, câmera, modo avião e atualização do app.
