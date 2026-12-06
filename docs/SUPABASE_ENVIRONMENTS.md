# Arboris — ambientes e infraestrutura gratuita

## Decisão de custo

Não criar Supabase Branching pago nem segundo projeto hospedado neste momento.
A branch de desenvolvimento do GitHub é gratuita; o Supabase local é gratuito e não consome quota do projeto hospedado.

- **Produção:** projeto Supabase existente `moigudfkdovasmthsoty`.
- **Desenvolvimento/testes:** stack local definida em `supabase/config.toml`.
- **CI:** GitHub Actions já executa build web, testes Vitest e build Android. A stack local pode ser iniciada com Supabase CLI em runner com Docker quando adicionarmos testes de integração ao pipeline.
- **E-mail local:** Inbucket, incluído na stack local, captura confirmações e recuperação sem enviar e-mails reais.

## Configurar localmente

1. Instale Docker Desktop ou Podman e Node.js 22.
2. Instale/execute a Supabase CLI conforme a documentação oficial.
3. Inicie a stack local:

```bash
npx supabase start
```

4. Copie `.env.development.example` para `.env.development`.
5. Substitua a Publishable Key local pela chave mostrada pelo comando `supabase status`.
6. Em outro terminal:

```bash
npm ci
npm run dev
```

7. Abra o Studio local em `http://127.0.0.1:54323` e a caixa de e-mails em `http://127.0.0.1:54324`.

Para recriar o banco local a partir das migrations versionadas, use `npx supabase db reset`. **Esse comando deve ser executado somente com a stack local iniciada; nunca aponte testes destrutivos para produção.**

## Ambientes Vite

Vite carrega automaticamente arquivos por modo:

- `.env.development`: desenvolvimento local, Supabase local.
- `.env.production`: build de produção, projeto hospedado.
- `.env.example`: referência sem credenciais.

Os arquivos reais `.env.*` estão ignorados pelo Git. Não versionar nenhum deles. A Publishable Key é própria para cliente público; chaves Secret e `service_role` não podem estar em `VITE_*`, no código cliente ou no APK.

Os workflows existentes mantêm a URL e a Publishable Key públicas do projeto de produção para os builds publicados. Não é necessário criar GitHub Secrets para uma chave publicável. Segredos de servidor, se forem introduzidos futuramente, devem ficar em GitHub Actions Secrets e nunca no bundle do Vite.

## Autenticação

O `config.toml` define URLs permitidas e confirmação de e-mail para o ambiente local. Os e-mails são capturados pelo Inbucket, sem SMTP externo.

Na produção, o SMTP padrão do Supabase é limitado a endereços previamente autorizados e atualmente a 2 mensagens/hora; não é adequado para lançamento público. Opções gratuitas para quando o Arboris for abrir cadastro ao público:

- **Resend Free:** 3.000 e-mails/mês, limite de 100/dia; exige domínio de envio verificado para uso de produção.
- **Brevo Free:** até 300 e-mails/dia; validar disponibilidade SMTP/limites da conta antes de escolher.

Não inserir credenciais fictícias. A configuração SMTP de produção depende de criar uma conta, verificar domínio e fornecer credenciais SMTP. Até isso ser feito, manter cadastro público em fase de teste controlado.

## URLs de autenticação de produção

No Supabase Dashboard → Authentication → URL Configuration:

- Site URL: `https://viitorsousa01.github.io/Paisagismo-caderno-de-campo/`
- Redirect allow list: a mesma URL e, se houver domínio próprio, as URLs explícitas desse domínio.

Não usar curingas amplos. O redirect Android atual retorna ao site hospedado para concluir confirmação e recuperação de senha.

## Limites e operação

O plano Free do Supabase permite até dois projetos ativos por organização, mas pode pausar projetos com baixa atividade após sete dias. A stack local evita pagar por branches de banco e não afeta a produção. Para usuários reais, monitorar pausa automática, quota, backups e entrega de e-mail; Free não oferece backups automáticos diários.

## Verificações já realizadas no projeto conectado

- 14 tabelas públicas com RLS habilitado.
- Baseline de segurança: PASS.
- Teste transacional de isolamento entre workspaces e Storage: PASS; fixtures revertidas.
- 15 migrations registradas no histórico remoto; não reaplicar nem renomear.

## Pendências que exigem acesso ao Dashboard/contas externas

- Confirmar Site URL e Redirect URLs no Auth de produção.
- A proteção contra senhas vazadas (HaveIBeenPwned) é exclusiva do Pro+. No Free, usar mínimo de 8 caracteres e exigir maiúsculas, minúsculas, números e símbolos em Authentication → Sign In / Providers → Email.
- Criar conta Resend ou Brevo, verificar domínio e cadastrar SMTP.
- Executar smoke test de cadastro/login/recuperação com um endereço externo autorizado após SMTP.
