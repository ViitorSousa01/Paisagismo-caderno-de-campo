# Política de segurança do Arboris Verde

A segurança e a privacidade dos dados de profissionais, equipes, clientes e organizações são prioridades do Arboris Verde.

## Reportar uma vulnerabilidade

**Não publique detalhes de uma vulnerabilidade explorável em issues públicas, discussões, pull requests ou screenshots.**

Use o recurso **Report a vulnerability** do GitHub em Security → Advisories, caso esteja habilitado para este repositório. Se o recurso não estiver disponível, entre em contato privadamente com o mantenedor pelo perfil do GitHub e solicite um canal privado para o relato.

Inclua, quando possível:
- descrição objetiva e impacto;
- versão, branch e componente afetados;
- passos mínimos para reproduzir em ambiente próprio;
- evidências sem dados pessoais, credenciais ou conteúdo de terceiros;
- sugestão de mitigação, se conhecida.

Não faça testes contra contas, dados, dispositivos ou infraestrutura de terceiros. Não extraia, altere ou exclua dados. Interrompa o teste assim que confirmar o problema.

## Escopo

O escopo inclui o código, os fluxos de autenticação, as APIs, as políticas de banco, o armazenamento de arquivos, o aplicativo Android/PWA e os processos de build e publicação mantidos neste repositório.

Serviços externos e infraestrutura de fornecedores devem ser testados somente em ambientes e contas autorizados.

## Compromisso de tratamento

O mantenedor deverá:
1. confirmar o recebimento quando houver canal de resposta;
2. avaliar gravidade, alcance e possibilidade de exploração;
3. preparar correção e testes de regressão;
4. comunicar medidas de mitigação quando necessário;
5. publicar correção sem divulgar dados ou detalhes que facilitem ataques.

## Dados de teste

Use exclusivamente dados sintéticos. Nunca envie senhas, tokens, chaves, dados de clientes, localização real ou backups pessoais em issues ou relatórios públicos.

## Limites

Esta política não representa certificação, garantia de ausência de falhas ou autorização para testes fora do escopo.