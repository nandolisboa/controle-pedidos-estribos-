# Revisão técnica isolada do Controle de Pedidos

## Objetivo e limites

A branch `refactor/isolated-validation-baseline` é uma linha de revisão/refatoração, ainda em andamento. A validação compila uma cópia temporária do aplicativo e executa testes com dados fictícios. Ela não altera o ZIP de entrada, `main`, o site oficial, Firebase de produção, regras, schema ou dados. O workflow dedicado não publica artefatos e não tem etapas de deploy. Não foi feito teste autenticado nem gravação real.

O ZIP de entrada continua sendo `controle-pedidos-fabrica-ordem-v1.zip`, com SHA-256 esperado `0cb40fef3f08ea081c183ee6353e42fdf60a89aadc51ee6333a9df63aac1a711`. As extrações de código são overlays armazenados fora do ZIP e apenas mapeados à cópia temporária em CI.

## Progresso da refatoração

- A branch mantém o baseline isolado e a validação automatizada (transformação visual, instalação congelada, testes, tipos, build e emulador Firestore demo).
- `refactor-App.tsx` serve como composição candidata, sem alterar o fonte empacotado. Na primeira extração, a construção do payload de escrita foi movida a `orderPayload.ts`, com testes sintéticos de criação, edição preservada/alterada, M.Livre e pedidos somente com outros materiais.
- `orderProgress.ts` extrai a transição pura de progresso de um item da fábrica (`buildFactoryItemProgress`). O helper é integrado ao `refactor-App.tsx`; a busca e o envio ao Firebase permanecem no componente chamador, portanto não muda a fronteira de persistência. `orderProgress.test.ts` cobre alternância do índice, precedência entre array/item, retirada de estado pronto, exclusão de outros materiais da indexação e índices sem item, com dados sintéticos.
- `mlivreLists.ts` extrai a derivação pura das listas ativas/prontas de M.Livre: filtro de data, busca normalizada por observação/horário/medida/material e ordenação de exibição. O componente segue responsável pelos dados e estado; o helper é integrado ao `refactor-App.tsx`, sem mexer em carregamento, persistência, agrupamento de prontos ou interface. `mlivreLists.test.ts` compara a extração com a lógica inline anterior em cenários de busca e data, cobre pedidos normais/entregues e status, e verifica que a derivação não muda o snapshot nem a ordem original dos itens.
- `orderSectionVisibility.ts` extrai a decisão pura de exibição/abertura das seções de pedidos normais e M.Livre (status, busca, contagens e estados de abertura). App continua passando os dados e controlando a interface; autenticação, estado, carregamento e persistência não foram movidos. `orderSectionVisibility.test.ts` compara a extração com uma cópia de compatibilidade das expressões inline anteriores e cobre combinações dos cinco status, busca vazia/com espaços/com termo, contagens, abertura manual e filtros de data/busca M.Livre, usando apenas dados sintéticos.
- `mlivreFactoryAlerts.ts` extrai a contagem de pedidos M.Livre pendentes com item de produção e os grupos prontos não vistos por dia de entrada; preserva inclusive a inclusão histórica dos membros entregues do grupo. `mlivreFactoryAlerts.test.ts` compara os helpers com a lógica inline anterior e cobre estados, agrupamento, timestamps e não mutação, usando apenas dados sintéticos.
- `normalOrderLists.ts` extrai as listas normais ativas, prontas e entregues, preservando `filtrarPedidos`, a exclusão de M.Livre e a ordem de entrega por `entregueEm` com fallback para `criadoEm`. `normalOrderLists.test.ts` caracteriza a lógica anterior para buscas, status, entregues e não mutação.
- `availableClients.ts` extrai a derivação pura dos nomes disponíveis no formulário: combina o cache com clientes dos pedidos, limpa espaços, exclui o literal `M.LIVRE`, deduplica sem distinção de caixa no locale `pt-BR` e ordena no mesmo locale; `refactor-App.tsx` continua compondo as fontes em `useMemo`. `availableClients.test.ts` compara com a lógica inline anterior e cobre duplicatas, espaços, exclusão literal, ordenação, entrada vazia e não mutação com fixtures sintéticas.
- `printOrderLists.ts` extrai as três derivações de listas usadas nos PDFs de produção, relação geral e M.Livre, preservando os filtros existentes e a ordem de pedidos pendentes antes dos prontos (com agrupamento dos prontos por data). `printOrderLists.test.ts` caracteriza as expressões anteriores com pedidos sintéticos e verifica saídas vazias e não mutação. A montagem dos dados da prévia também foi extraída para `buildPdfPreviewData`; preserva a referência da lista, e um teste cobre a saída vazia, os campos e a identidade da lista. O `refactor-App.tsx` permanece responsável pelos títulos, mensagens de lista vazia e abertura da prévia.
- `mergeDeliveredOrders.ts` extrai a união dos pedidos ativos com os carregados como entregues; mantém a identidade do array ativo quando não há entregues e o comportamento antigo para IDs repetidos. `mergeDeliveredOrders.test.ts` compara com a expressão anterior, cobre a ordem, não mutação e os casos de IDs duplicados usando fixtures sintéticas.
- `orderReadiness.ts` extrai a guarda pura que decide se um pedido pode ser marcado como pronto; mantém no App o listener, o timestamp, a chamada de atualização e o tratamento de erro. `orderReadiness.test.ts` caracteriza pedidos sem estribos, prontos, incompletos, listas de progresso desalinhadas e o fallback dos campos por item, com dados sintéticos.
- `mlivreReadyDeletion.ts` extrai a seleção pura de IDs elegíveis para excluir pedidos M.Livre prontos de um dia; preserva a guarda de data vazia, status M.Livre/pronto/não entregue e data de conclusão, mantendo chamada Firebase e efeitos de UI no App. `mlivreReadyDeletion.test.ts` compara com o filtro anterior e cobre outros dias, entregues, não prontos, pedidos normais, pedidos antigos sem `prontoEm` e não mutação.
- Nesta etapa, `deliveredOrderCache.ts` extrai três transições imutáveis da lista em cache de pedidos entregues: remoção por um ou vários IDs, substituição mantendo posição e inclusão no início removendo cópias anteriores. As transições são usadas somente para atualizar estado local depois de operações já existentes; chamadas Firebase, ordem, critérios e momentos de gravação não foram alterados. `deliveredOrderCache.test.ts` caracteriza as expressões inline anteriores, incluindo IDs duplicados, arrays sem correspondência e ausência de mutação; usa registros sintéticos.
- `validar-refatoracao-isolada.yml` mapeia os módulos candidatos e respectivos testes somente para a cópia descartável; os testes participam de Bun, lint, tipos e build. Também executa a verificação de regras no emulador Firestore demo. O workflow não publica.

## Estrutura e dependências

O ZIP original já separa algumas responsabilidades em `src/components/` (formulário, cartões, fábrica, diálogos, impressão e aprovação), `src/utils.ts`, `src/types.ts`, `src/firebase.ts`, `src/avisos.ts` e `src/cacheClientes.ts`. `App.tsx` ainda coordena estado, autenticação, listeners e fluxos. As extrações atuais são incrementais; não movem componentes nem remodelam fluxos.

A auditoria de imports não encontrou uso direto no código-fonte para alguns pacotes candidatos, mas isso não comprova que sejam dispensáveis em plugins, tooling, dependências transitivas ou publicação. `package.json`, `bun.lock` e a dependência Motion foram preservados; nenhuma dependência foi removida ou atualizada.

## Segurança e validação

- A cópia do ZIP é verificada antes do build; a transformação visual ocorre somente em `app/`, dentro do job.
- Os overlays `refactor-App.tsx`, `orderPayload.ts`, `orderProgress.ts`, `mlivreLists.ts`, `orderSectionVisibility.ts`, `mlivreFactoryAlerts.ts`, `normalOrderLists.ts`, `availableClients.ts`, `printOrderLists.ts`, `mergeDeliveredOrders.ts`, `orderReadiness.ts`, `mlivreReadyDeletion.ts` e `deliveredOrderCache.ts` são aplicados apenas à cópia temporária; não estão incorporados ao ZIP oficial.
- Os testes de caracterização existentes e os novos testes puros usam dados inventados; nenhuma conta ou credencial de produção é usada.
- A verificação de autorização roda somente no Firestore Emulator com o ID demo `demo-order-flow`.
- O job de validação usa somente permissão `contents: read`; não tem artefatos Pages, `deploy-pages`, credenciais ou gravação em serviços reais.
- O status de CI deve ser conferido novamente para cada novo commit; aprovações anteriores não substituem o resultado do workflow atualizado.

## Ainda não concluído

1. A refatoração integral de `App.tsx` não foi feita; `refactor-App.tsx` permanece com mais de 1.200 linhas e coordena autenticação, estado, listeners, fluxos e outras derivações. Restam responsabilidades a mapear e extrair com testes de caracterização.
2. Esta é uma sequência incremental, não uma revisão técnica completa. O resultado de CI precisa ser conferido no commit mais recente desta branch; execuções anteriores não substituem essa verificação.
3. Não foi realizada validação manual autenticada dos fluxos, nem testes em produção; isso continua fora do escopo autorizado desta branch. Uma validação manual deve usar fixture/conta de teste isolada ou receber aprovação separada, sem ler ou gravar dados reais.
4. Não há PR nem merge autorizado. Nenhum deploy ou alteração oficial deve ser inferido a partir deste trabalho.
5. Qualquer revisão futura de dependências requer verificar configurações, plugins, tooling, importações transitivas e artefatos de publicação antes de considerar remoções.

Esta documentação registra progresso parcial, não certificação de comportamento total nem autorização de publicação.
