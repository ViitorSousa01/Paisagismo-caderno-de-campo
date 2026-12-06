# VerdeOS — arquitetura de evolução

## Objetivo
Transformar o MVP local em um produto de operação de jardinagem e paisagismo: autônomo, pequena empresa, condomínio, clube e equipes de manutenção.

## Princípios
- Mobile-first, ações rápidas e linguagem de campo.
- Offline-first: o profissional não pode parar porque perdeu sinal.
- Dados pertencem ao espaço de trabalho e têm isolamento por organização.
- GPS e câmera só são acessados após ação e permissão explícita do usuário.
- Recomendações técnicas exibem fonte, contexto, limites e dados faltantes.
- Nenhuma dose de defensivo/adubo ou diagnóstico definitivo é inferido apenas por foto.
- Não apagar nem sobrescrever os dados locais existentes durante a migração.

## Arquitetura alvo
- Cliente: React + TypeScript, empacotado para Android com Capacitor.
- Serviços nativos: geolocalização, câmera, filesystem, preferências e compartilhamento.
- Backend: Supabase Auth, PostgreSQL, Storage e políticas RLS.
- Sincronização: fila local de operações, IDs UUID, timestamps e resolução explícita de conflitos.
- Mapas: OpenStreetMap/Leaflet no início; dados de coordenadas opcionais.
- Build: GitHub Actions para APK de teste e, depois, AAB assinado para Play Store.

## Módulos de produto
1. Identidade: perfil, workspace individual/empresa, convites, funções e permissões.
2. Clientes e contratos: contatos, locais atendidos, frequência e escopo contratado.
3. Cadastro verde: áreas, setores, canteiros, gramados, árvores, irrigação e coordenadas.
4. Operação: agenda, ordens, atribuição, check-in/out, execução e ocorrências.
5. Diário: notas, fotos, geolocalização opcional, antes/depois e assinatura de responsável.
6. Materiais: estoque, compras, consumo vinculado a ordem e alertas.
7. Técnico: calculadoras, inspeções, catálogo de espécies e plano de manejo contextual.
8. Gestão: orçamento, custo/hora, produtividade, relatórios PDF e indicadores.
9. Planos: Free, Profissional, Equipes e Empresa, com limites aplicados no servidor.
10. Assistente: resumos, planejamento e sugestões rastreáveis; nunca substitui responsável técnico.

## Sequência de implantação
### Fase A — base segura
- Criar projeto Supabase do usuário e configurar URL/anon key em secrets.
- Aplicar migração SQL e revisar RLS.
- Criar camada de autenticação, workspace e perfil.
- Preservar modo local e permitir exportação/backup.
- Criar testes de isolamento entre workspaces.

### Fase B — experiência de campo
- Migrar áreas e ordens com consentimento e prévia.
- Clientes, locais, setores e atribuição de ordens.
- GPS sob demanda, mapa e captura de fotos.
- Fila offline e sincronização observável.
- Relatório de serviço compartilhável.

### Fase C — Android
- Capacitor com plugins nativos de geolocalização, câmera, arquivos, status bar e splash screen.
- APK debug para testes em aparelhos.
- AAB release assinado pelo proprietário da conta de publicação.
- Testes em Android real: permissões, câmera, GPS, offline, atualização e restauração.

### Fase D — produto comercial
- Medir uso e validar limites por plano.
- Assinaturas e pagamentos somente após política comercial e fiscal definidas.
- Painel de administração e suporte.
- Telemetria mínima, sem coletar localização contínua.

## Planos propostos (não ativar cobrança ainda)
- Gratuito: 1 usuário, até 3 clientes, 5 locais e recursos básicos.
- Profissional: histórico completo, fotos, relatórios, mapa e orçamento avançado.
- Equipes: membros, atribuição, permissões, aprovações e painel de produtividade.
- Empresa: múltiplos contratos, indicadores, exportações e gestão multi-equipe.
- Inteligência Premium: assistente técnico contextual, recomendações com fontes e automações.

Os limites e preços precisam ser validados com jardineiros e empresas antes de cobrança.

## Segurança e privacidade
- Nunca colocar service_role key no aplicativo.
- Somente anon/publishable key no cliente; RLS obrigatória em todas as tabelas.
- Segredos de build e credenciais ficam em GitHub Secrets/Supabase, nunca no código.
- Localização precisa ser coletada só em ações explícitas (marcar área, check-in, ocorrência).
- Fotos privadas por padrão, acesso limitado ao workspace.
- Política de privacidade, termos, exclusão/exportação de dados e retenção antes de produção.

## Auditoria e estado de segurança
Consulte [Auditoria operacional do banco Supabase](./auditoria-banco-supabase.md) para o estado real de RLS, privilégios, funções, constraints e migrações. A auditoria encontrou e corrigiu privilégios excessivos de tabela e bloqueou alterações de `workspace_id`; os testes multiusuário e a revisão independente continuam pendentes.

## Estado atual
O app publicado é um MVP PWA com armazenamento local. A configuração Capacitor e workflow de APK já existem, mas o APK ainda precisa de build validado. Esta documentação descreve a evolução planejada; não significa que autenticação, sincronização ou pagamentos já estejam ativos.
