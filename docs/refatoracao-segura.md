# Revisão técnica isolada do Controle de Pedidos

## Etapa incremental atual — 6 de dezembro de 2026

Branch de trabalho: `refactor/isolated-validation-baseline` (não integrar à `main` sem autorização). Esta etapa extrai a construção do payload de gravação de pedidos de `App.tsx` para a função pura `orderPayload.ts`, cobrindo criação, edição preservada, alteração de estribos, M.Livre e pedidos compostos só por outros materiais. A função mantém os mesmos campos, regras de status, pesos, identificadores e datas determinísticas; o código que efetua `addPedido`/`updatePedido` e as atualizações de estado continua no App.

O `App.tsx` candidato passou de 1.458 para 1.380 linhas (redução de 78 linhas); a lógica extraída ficou em módulo de 91 linhas. Foram adicionados testes unitários puros com dados sintéticos. Esta é uma etapa parcial, não uma refatoração completa.

## Isolamento do publicador

A fonte oficial segue encapsulada em `controle-pedidos-fabrica-ordem-v1.zip`. Seu SHA-256 esperado permanece `0cb40fef3f08ea081c183ee6353e42fdf60a89aadc51ee6333a9df63aac1a711`; nesta etapa o ZIP e a configuração do publicador oficial permanecem byte a byte inalterados. A cópia candidata fica fora dele em `refactor-App.tsx` e `orderPayload.ts`, e o workflow de revisão a sobrepõe somente à pasta temporária `app/` criada pelo job de CI. Assim, o overlay é compilado e testado em CI, mas não alimenta o fluxo oficial de publicação. Integrar a refatoração ao ZIP exige uma etapa futura específica, preservando primeiro a verificação de hash/publicação existente e uma revisão do efeito operacional.

O ajuste visual azul continua sendo aplicado pelo script existente ao app temporário, nunca ao ZIP original. Não foram alteradas regras, credenciais ou configurações do Firebase; não foram usados dados reais, autenticação ou gravações de pedidos.

## Análise da arquitetura e dependências

A fonte foi inspecionada dentro do ZIP. `App.tsx` concentrava estado, listeners, composição e handlers; componentes já separados incluem `OrderForm` (que distribui campos, itens e rodapé entre subcomponentes), `OrderCard`, `FactoryView`, diálogos, aprovação e impressão. As regras puras estão em `utils.ts`; autenticação/persistência ficam em `firebase.ts`; cache de clientes e avisos já estão separados. O recorte desta etapa foi o construtor de payload, sem tocar nos listeners Firebase ou no ciclo de vida dos componentes.

O manifesto e o lockfile foram preservados, incluindo `motion`. Uma busca preliminar por imports diretos não prova que dependências são dispensáveis no bundling, nos plugins ou nas etapas de publicação; não houve remoção nem atualização. Uma auditoria completa precisa seguir o grafo de dependências do ZIP, `vite.config.ts`, lockfile, assets públicos, scripts e execução limpa.

## Validação

O workflow `validar-refatoracao-isolada.yml` é branch-only e não publica nem faz deploy. Valida: hash original do ZIP; testes do transformador visual; overlay candidato; instalação congelada; testes existentes e novos com Bun; TypeScript e build com base correta. O segundo job executa os testes de regras no Firestore Emulator em projeto `demo-order-flow`, sem Firebase real.

Após o commit da etapa, conferir os resultados reais do GitHub Actions antes de tratar o código como validado. A máquina de trabalho não dispõe de Bun/Node/Git para repetir esses comandos localmente. Testes automatizados e build não substituem verificação manual autenticada dos fluxos; nenhum teste autenticado foi realizado.

## O que falta

- Aguardar e revisar os checks do commit na branch isolada; corrigir eventuais falhas antes de avançar.
- Acrescentar testes de caracterização adicionais e refatorar incrementalmente os grupos de listeners/estado de `App.tsx`, seleção e handlers, sem alterar a ordem de filas nem os IDs de documentos.
- Confirmar comportamento dos fluxos autenticados de pedidos, fábrica, M.Livre, aprovação e entrega num ambiente de teste autorizado; nenhum dado real.
- Auditar dependências com evidência de bundling e execução limpa; manter Motion até prova técnica segura para eventual remoção.
- Planejar como levar um candidato aceito ao ZIP de publicação sem enfraquecer o checksum e o publicador. Nada foi mesclado nem publicado nesta etapa.
