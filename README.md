# Controle de Pedidos — Arames Brasil

## Como esta versão é montada

O código-fonte usado para gerar o site está em `controle-pedidos-fabrica-ordem-v1.zip`. O publicador oficial confere o SHA-256 do pacote, extrai os arquivos, aplica o visual azul da Fábrica M.Livre e verifica a ordem das filas. Depois instala as dependências, verifica os tipos, compila e executa testes de autorização num emulador Firestore isolado. Apenas depois dessas etapas publica no GitHub Pages.

O script `visual_fabrica_azul.py` contém o ajuste visual de forma legível. Ele exige os trechos exatos da versão prevista e interrompe o processo se eles forem diferentes. Não altera regras, dados ou configuração do Firebase.

## Testes sem publicação

`python3 -m unittest test_visual_fabrica_azul.py` testa o ajuste isoladamente. O fluxo `validar-melhoria.yml` também extrai o pacote, aplica o ajuste, valida os tipos e compila em ambiente de teste; não tem etapa de deploy nem acesso aos dados reais. A branch de revisão também usa `validar-refatoracao-isolada.yml` para testar overlays e helpers puros (incluindo `availableClients.ts`, `printOrderLists.ts`, `mergeDeliveredOrders.ts`, `orderReadiness.ts`, `mlivreReadyDeletion.ts`, `deliveredOrderCache.ts`, `cachedClientPolicy.ts`, `itemWeightTotal.ts`)na cópia temporária, com Bun, lint, build e emulador demo; esse fluxo não publica; o novo `cachedClientPolicy.ts` centraliza apenas o predicado de inclusão de nomes no cache (o trim permanece no App), e `cachedClientPolicy.test.ts` caracteriza o comportamento anterior com fixtures sintéticas. `itemWeightTotal.ts` extrai a soma pura dos pesos por item exibida em M.Livre, mantendo a condição de exibição no App; `itemWeightTotal.test.ts` caracteriza a expressão anterior com mapas vazios e valores numéricos/coercíveis, sem mutação.

## Cuidados antes de qualquer publicação

- Manter cópia da versão original e comparar as alterações.
- Não alterar credenciais, regras do Firebase ou dados de pedidos sem revisão específica.
- Alterações em `main` que afetem o publicador oficial podem disparar a publicação. Revisar e obter autorização antes de integrá-las.
- Compilação e testes automatizados não substituem teste funcional autenticado dos fluxos de pedidos, fábrica e conferência.

A fonte de `src/App.tsx` mantém o fluxo principal; `src/avisos.ts` concentra as notificações e `src/cacheClientes.ts`, o cache local de clientes. Os testes `regras_pedidos.test.ts` usam somente dados fictícios para verificar pacotes, ordenação e status, sem acesso ao Firebase.
