# Controle de Pedidos — Arames Brasil

## Como esta versão é montada

O código-fonte usado para gerar o site está em `controle-pedidos-fabrica-ordem-v1.zip`. O publicador oficial confere o SHA-256 do pacote, extrai os arquivos, aplica o visual azul da Fábrica M.Livre e verifica a ordem das filas. Depois instala as dependências, verifica os tipos, compila e executa testes de autorização num emulador Firestore isolado. Apenas depois dessas etapas publica no GitHub Pages.

O script `visual_fabrica_azul.py` contém o ajuste visual de forma legível. Ele exige os trechos exatos da versão prevista e interrompe o processo se eles forem diferentes. Não altera regras, dados ou configuração do Firebase.

## Testes sem publicação

`python3 -m unittest test_visual_fabrica_azul.py` testa o ajuste isoladamente. O fluxo `validar-melhoria.yml` também extrai o pacote, aplica o ajuste, valida os tipos e compila em ambiente de teste; não tem etapa de deploy nem acesso aos dados reais.

A branch de revisão `refactor/isolated-validation-baseline` usa `validar-refatoracao-isolada.yml` para aplicar `refactor-App.tsx` e helpers puros (`orderPayload.ts`, `orderProgress.ts`, `mlivreLists.ts`, `orderSectionVisibility.ts`, `mlivreFactoryAlerts.ts`, `normalOrderLists.ts`, `availableClients.ts`, `printOrderLists.ts`, `mergeDeliveredOrders.ts`, `orderReadiness.ts`, `mlivreReadyDeletion.ts`, `deliveredOrderCache.ts`, `cachedClientPolicy.ts`, `itemWeightTotal.ts` e `shouldLoadDeliveredOrders.ts` e `factoryItemWeightKey.ts`, `deliveredOrderFromWrite.ts`) somente numa cópia temporária do ZIP. Os testes de caracterização correspondentes usam fixtures sintéticas; o workflow executa testes, lint, verificação de tipos, build e regras no Firestore Emulator com projeto demo. Ele não publica e não acessa Firebase real.

`cachedClientPolicy.ts` centraliza o predicado de inclusão e a atualização imutável/ordenação do cache de nomes (o trim permanece no App; `null` significa não gravar); `itemWeightTotal.ts` extrai a soma pura dos pesos por item exibida em M.Livre; `shouldLoadDeliveredOrders.ts` encapsula o critério puro para carregar o histórico entregue sob demanda, mantendo a chamada assíncrona no App; e `mlivreReadyDeletion.ts` compartilha entre a seleção de IDs e a contagem da confirmação os mesmos critérios de pedido M.Livre pronto, não entregue e do dia escolhido. Os testes sintéticos caracterizam esses comportamentos, incluindo duplicidade sem distinção de caixa, ordenação pt-BR, data vazia e não mutação; `factoryItemWeightKey.ts` preserva a chave numérica de M.Livre e o prefixo `f` dos pedidos normais, com os casos caracterizados em `factoryItemWeightKey.test.ts`; `deliveredOrderFromWrite.ts` rebuilds the locally cached delivered order after a successful edit without I/O, preserving App's existing optional-field normalization; `deliveredOrderFromWrite.test.ts` characterizes the former shape with synthetic fixtures.`; `deliveredOrderFromWrite.ts` rebuilds the locally cached delivered order after a successful edit without I/O, preserving App's existing optional-field normalization; `deliveredOrderFromWrite.test.ts` characterizes the former shape with synthetic fixtures.`; `deliveredOrderFromWrite.ts` rebuilds the locally cached delivered order after a successful edit without I/O, preserving App's existing optional-field normalization; `deliveredOrderFromWrite.test.ts` characterizes the former shape with synthetic fixtures.`.

## Cuidados antes de qualquer publicação

- Manter cópia da versão original e comparar as alterações.
- Não alterar credenciais, regras do Firebase ou dados de pedidos sem revisão específica.
- Alterações em `main` que afetem o publicador oficial podem disparar a publicação. Revisar e obter autorização antes de integrá-las.
- Compilação e testes automatizados não substituem teste funcional autenticado dos fluxos de pedidos, fábrica e conferência.

A fonte de `src/App.tsx` mantém o fluxo principal; `src/avisos.ts` concentra as notificações e `src/cacheClientes.ts`, o cache local de clientes. Os testes `regras_pedidos.test.ts` usam somente dados fictícios para verificar pacotes, ordenação e status, sem acesso ao Firebase.
