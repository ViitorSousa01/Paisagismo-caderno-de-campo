# Guia de desenvolvimento

## Requisitos

- Git.
- Node.js 22 (alinhado aos workflows Android e GitHub Pages).
- npm.
- Android Studio e JDK 21 para desenvolvimento Android com Capacitor 8.

## Clonar e instalar

```bash
git clone https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo.git
cd Paisagismo-caderno-de-campo
npm install
```

> O repositório ainda não possui lockfile versionado na `main`. Até a inclusão de um `package-lock.json` revisado, `npm install` resolve versões conforme os intervalos declarados. Os workflows geram um lockfile temporário no runner e executam `npm ci`; isso é uma mitigação transitória, não substitui versionar o lockfile.

## Configurar autenticação Supabase

O aplicativo precisa das duas variáveis públicas do projeto para inicializar o login. Copie o modelo e preencha com a URL do projeto e a chave **publishable** obtidas no painel Supabase (Connect ou Settings > API Keys):

```bash
cp .env.example .env.local
```

No arquivo `.env.local`, preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. A chave publishable é própria para clientes web/mobile e fica visível no bundle; nunca use `service_role` ou uma chave `sb_secret_*` no aplicativo.

Os workflows de Android, validação e publicação web recebem a configuração pública do projeto durante o build. O Vite agora interrompe qualquer build de produção se essas variáveis estiverem ausentes ou inválidas, evitando gerar outro APK sem autenticação.

## Executar em desenvolvimento

```bash
npm run dev
```

O Vite informa no terminal o endereço local. Teste em viewports móveis e desktop.

## Validar antes de enviar alterações

```bash
npm run build
```

O script atual executa `tsc -b` e `vite build`. Ainda não existem scripts oficiais de lint ou testes na `main`; não os considere executados sem configurar e rodar as ferramentas.

Para visualizar o bundle:

```bash
npm run preview
```

## Estrutura principal atual

```text
.
├── assets/
├── checklists/
├── docs/
├── exercicios/
├── public/
├── src/
├── .github/workflows/
├── capacitor.config.ts
└── package.json
```

A aplicação atual ainda concentra boa parte da interface e da persistência em `src/App.tsx`. Consulte [Arquitetura](./arquitetura.md) para a estrutura modular de destino. Não crie pastas de módulos vazias como se fossem implementações.

## Fluxo recomendado

1. Consulte o estado oficial em [ARBORIS_VERDE_PROJECT_STATUS.md](./ARBORIS_VERDE_PROJECT_STATUS.md).
2. Abra ou atualize uma issue com escopo e critérios de aceite.
3. Crie uma branch curta a partir da base apropriada.
4. Faça uma alteração pequena e focada.
5. Execute build, typecheck e testes disponíveis.
6. Revise segurança, acessibilidade e regressões.
7. Atualize documentação e estado do projeto.
8. Abra PR com motivação, comportamento, testes e limitações.

## Regras para alterações sensíveis

- Não alterar a estratégia de armazenamento sem plano de migração e backup.
- Não remover nem sobrescrever dados existentes silenciosamente.
- Não ativar autenticação ou sincronização apenas porque o build passou.
- Não incluir segredos em arquivos versionados ou variáveis `VITE_*`.
- Não alterar políticas RLS sem testes positivos e negativos.
- Não executar migrations de produção sem revisão e autorização.
- Não introduzir dependências sem necessidade clara.
- Não declarar uma funcionalidade como pronta sem teste reproduzível.

## Android e Capacitor

O projeto usa Capacitor 8 nas configurações e workflows atuais. O APK gerado pelo workflow é um artefato debug para avaliação, não um release comercial.

Para sincronizar um projeto Android já inicializado localmente:

```bash
npm run android:sync
npm run android:open
```

O ambiente local pode exigir SDK Android, JDK 21, permissões e configurações próprias. Não versione keystores, arquivos de assinatura ou segredos.

Publicação na Play Store exige AAB release, assinatura segura, política de privacidade, ficha da loja e testes adicionais.

## CI e publicação

Workflows existentes:
- `Validate Arboris Verde`: validação/build.
- `Build and deploy Arboris Verde`: build e publicação web no GitHub Pages.
- `Build Arboris Verde Android APK`: geração de APK debug.

A PR #19 alinhou os workflows Android e Pages a Node 22, `npm ci` e Actions fixadas por SHA. Consulte a aba Actions para verificar cada execução. Não confunda workflow verde com validação completa de uso, segurança ou integridade de dados.
