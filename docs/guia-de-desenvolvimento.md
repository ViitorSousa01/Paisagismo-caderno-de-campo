# Guia de desenvolvimento

## Requisitos

- Git.
- Node.js 20 ou superior.
- npm.
- Android Studio e JDK compatível apenas para trabalho nativo local.

## Clonar e instalar

```bash
git clone https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo.git
cd Paisagismo-caderno-de-campo
npm install
```

## Executar em desenvolvimento

```bash
npm run dev
```

O Vite informa no terminal o endereço local. Abra-o no navegador e teste também em viewport móvel.

## Validar antes de enviar alterações

```bash
npm run build
```

O script executa a verificação TypeScript e gera o bundle de produção. Para visualizar o bundle:

```bash
npm run preview
```

## Estrutura principal

```text
.
├── assets/                 # Identidade visual e recursos do repositório
├── checklists/             # Listas operacionais de campo
├── docs/                   # Documentação do produto e técnica
├── exercicios/             # Exercícios de estudo e diagnóstico
├── public/                 # Arquivos públicos da aplicação
├── src/                    # Código da aplicação React
├── .github/workflows/      # CI, validação e publicação
├── capacitor.config.ts     # Configuração do Capacitor
└── package.json            # Dependências e scripts
```

## Fluxo recomendado

1. Abra uma issue descrevendo problema ou melhoria.
2. Crie uma branch curta a partir da branch de trabalho apropriada.
3. Faça uma alteração pequena e focada.
4. Execute `npm run build`.
5. Teste em viewport móvel e desktop.
6. Atualize documentação e estado do projeto.
7. Abra Pull Request explicando motivação, comportamento e limitações.

## Regras para alterações sensíveis

- Não alterar a estratégia de armazenamento sem plano de migração.
- Não remover nem sobrescrever dados existentes silenciosamente.
- Não ativar autenticação ou sincronização apenas porque o build passou.
- Não incluir segredos em arquivos versionados ou variáveis `VITE_*`.
- Não alterar políticas RLS sem testes positivos e negativos.
- Não introduzir dependências sem necessidade clara.
- Não declarar uma funcionalidade como pronta sem teste reproduzível.

## Android na branch de evolução

A branch `evolution/native-platform-foundation` contém a fundação Capacitor e o workflow de APK de depuração.

Para sincronizar um projeto Android já inicializado localmente:

```bash
npm run android:sync
npm run android:open
```

O projeto Android pode exigir configuração de SDK, JDK, permissões e credenciais locais. Não versione keystores, arquivos de assinatura ou segredos.

O APK debug é artefato de teste. Publicação na Play Store exige AAB release, assinatura segura, política de privacidade, ficha da loja e testes adicionais.

## CI e publicação

Workflows disponíveis no repositório:
- `Validate VerdeOS`: validação e build.
- `Build and deploy VerdeOS`: publicação web no GitHub Pages.
- `Build VerdeOS Android APK`: geração de APK de depuração na branch de evolução.

Consulte a aba **Actions** para os resultados reais. Não confunda workflow verde com validação completa de uso, segurança ou integridade de dados.
