# Controle de Pedidos — Arames Brasil

## Como esta versão é montada

O código-fonte usado para gerar o site está em `controle-pedidos-fabrica-ordem-v1.zip`. O publicador oficial confere o SHA-256 do pacote, extrai os arquivos, aplica o visual azul da Fábrica M.Livre e verifica a ordem das filas. Depois instala as dependências, verifica os tipos, compila e executa testes de autorização num emulador Firestore isolado. Apenas depois dessas etapas publica no GitHub Pages.

O script `visual_fabrica_azul.py` contém o ajuste visual de forma legível. Ele exige os trechos exatos da versão prevista e interrompe o processo se forem diferentes. Não altera regras, dados ou configuração do Firebase.

## Testes sem publicação

`python3 -m unittest test_visual_fabrica_azul.py` testa o ajuste isoladamente. O fluxo `validar-melhoria.yml` também extrai o pacote, aplica o ajuste, valida os tipos e compila em ambiente de teste; não tem etapa de deploy nem acesso aos dados reais.

A branch de revisão `refactor/isolated-validation-baseline` usa `validar-refatoracao-isolada.yml` para aplicar `refactor-App.tsx` e helpers puros (`orderPayload.ts`, `orderProgress.ts`, `mlivreLists.ts`, `orderSectionVisibility.ts`, `mlivreFactoryAlerts.ts`, `normalOrderLists.ts`, `availableClients.ts`, `printOrderLists.ts`, `mergeDeliveredOrders.ts`, `orderReadiness.ts`, `mlivreReadyDeletion.ts`, `deliveredOrderCache.ts`, `cachedClientPolicy.ts`, `itemWeightTotal.ts`, `shouldLoadDeliveredOrders.ts`, `factoryItemWeightKey.ts`, `deliveredOrderFromWrite.ts`, `hasProductionItems.ts`, `shouldShowBrowserNotification.ts`, `appendToastNotice.ts`, `roleStartTab.ts` e `shouldRenderOrderForm.ts`, `orderEditorTab.ts`) somente numa cópia temporária do ZIP. Os testes de caracterização usam fixtures sintéticas; o workflow executa testes, lint, verificação de tipos, build e regras no Firestore Emulator com projeto demo. Não publica e não acessa Firebase real.

Entre as extrações, `cachedClientPolicy.ts` mantém a política pura do cache de nomes; `itemWeightTotal.ts` soma os pesos dos itens; `shouldLoadDeliveredOrders.ts` calcula quando o histórico entregue deve ser carregado; `factoryItemWeightKey.ts` preserva a chave numérica de M.Livre e o prefixo `f` dos pedidos normais; e `deliveredOrderFromWrite.ts` reconstrói o pedido entregue no cache local depois de uma edição bem-sucedida, mantendo os defaults históricos e sem executar I/O. Os testes correspondentes caracterizam essas regras com dados sintéticos. `hasProductionItems.ts` extrai a classificação pura dos itens de produção usada no status da entrega, preservando a regra `item.tipo !== 'outro'`; `hasProductionItems.test.ts` compara a saída com a expressão anterior em listas sintéticas.

A extração `shouldShowBrowserNotification.ts` concentra somente a decisão pura de elegibilidade do aviso externo (visibilidade/teste, disponibilidade do navegador/API e permissão concedida). O `App` continua responsável por ler o ambiente e executar o envio; o teste sintético compara os estados com a conjunção inline anterior. Nenhuma notificação real é enviada pelos testes. `appendToastNotice.ts` preserva a atualização pura da fila de avisos: mantém os dois avisos anteriores mais recentes e acrescenta o novo, sem mutar a fila recebida; o teste sintético compara com o `slice(-2)` inline anterior.

A extração `roleStartTab.ts` isola a escolha da aba inicial depois da autenticação: fábrica permanece em `fabrica`, conferência em `mlivre` e lançamento/administrador em `pedidos`. `roleStartTab.test.ts` compara a função com o ternário anterior para os quatro papéis, usando valores sintéticos. `shouldRenderOrderForm.ts`, `orderEditorTab.ts` extrai a decisão pura de renderização do formulário (somente lançamento/conferência nas abas pedidos/M.Livre); o teste compara a nova função à condição inline anterior para cada combinação de papel e aba, incluindo papel ainda não resolvido. O overlay usa ambos os helpers e o workflow copia helpers e testes para a cópia temporária do aplicativo, removendo os testes antes do lint/build. Nenhuma autenticação, permissão, persistência ou navegação posterior é movida ou alterada. A extração `orderEditorTab.ts` centraliza a escolha da aba compartilhada pelos handlers de edição e duplicação (`mLivre` leva a `mlivre`; caso contrário, `pedidos`); `orderEditorTab.test.ts` compara ambos os modos com o ternário anterior usando valores sintéticos.

## Cuidados antes de qualquer publicação

- Manter cópia da versão original e comparar as alterações.
- Não alterar credenciais, regras do Firebase ou dados de pedidos sem revisão específica.
- Alterações em `main` que afetem o publicador oficial podem disparar a publicação. Revisar e obter autorização antes de integrá-las.
- Compilação e testes automatizados não substituem teste funcional autenticado dos fluxos de pedidos, fábrica e conferência.

A fonte de `src/App.tsx` mantém o fluxo principal; `src/avisos.ts` concentra as notificações e `src/cacheClientes.ts`, o cache local de clientes. Os testes `regras_pedidos.test.ts` usam somente dados fictícios para verificar pacotes, ordenação e status, sem acesso ao Firebase.
