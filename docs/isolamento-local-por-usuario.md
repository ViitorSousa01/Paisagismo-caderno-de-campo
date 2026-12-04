# Isolamento de dados locais por usuário

## Regra de armazenamento

Quando a autenticação está habilitada, os dados operacionais e os metadados de sincronização são gravados em chaves locais com o identificador do usuário autenticado:

- Dados do caderno de campo: `verdeos-data-v2:user:<user-id>`
- Orçamentos: `verdeos-quotes:user:<user-id>`
- Fila de alterações pendentes, versões, mapa de IDs e workspace: chaves próprias com o mesmo sufixo de usuário.

A versão sem autenticação continua usando as chaves legadas, para não alterar o modo local/offline.

## Troca de conta

O componente do espaço de trabalho é remontado quando o usuário autenticado muda. Assim, o estado React da conta anterior não é reaproveitado. A nova conta carrega somente seu namespace local.

O identificador global de último usuário permanece apenas como marcador de migração; ele não contém registros operacionais.

## Migração de dados legados

Os dados que já existiam nas chaves antigas não são carregados automaticamente em uma conta autenticada. Quando encontrados, o usuário recebe uma escolha explícita para:

1. Exportar um backup e importar os registros legados para o workspace atual; ou
2. Exportar um backup e baixar os registros que já estão na nuvem.

Se a nuvem já tiver registros e o usuário tentar importar o legado como carga inicial, a sincronização interrompe a operação para evitar sobrescrita.

## Validação manual obrigatória

Antes de habilitar autenticação para usuários finais, validar em um Android físico:

1. Criar registros na conta A e confirmar que aparecem após fechar e reabrir o app.
2. Sair da conta A, entrar na conta B e confirmar que nenhum registro local da conta A aparece.
3. Criar registros na conta B, voltar para A e confirmar que cada conta mantém somente seus próprios registros.
4. Repetir o teste com o aparelho offline e depois online.
5. Confirmar que fila pendente, versões, mapa de IDs e workspace permanecem separados por usuário.
6. Testar a migração do armazenamento legado com backup exportado e confirmar que os dados antigos não são descartados.

A separação local é uma camada de proteção no cliente. O isolamento definitivo entre empresas e usuários também depende das políticas RLS e da integridade das relações no banco Supabase.
