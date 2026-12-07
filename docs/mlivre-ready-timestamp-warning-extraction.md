# Extração: aviso de pedidos M.Livre sem data de conclusão

`mlivreReadyTimestampWarning.ts` concentra o predicado que exibe o aviso quando algum pedido pronto do grupo não tem `prontoEm` positivo. Mantém a coerção numérica anterior (`Number(prontoEm) > 0`) e a regra de que basta um pedido legado para mostrar o mesmo aviso; JSX, texto, estilo e dados permanecem no App.

`mlivreReadyTimestampWarning.test.ts` compara a função com a condição inline anterior usando fixtures sintéticas para lista vazia, número positivo/numeric string, zero, negativo, null, string vazia, valor inválido, ausência de campo e grupos mistos. O workflow copia o helper e roda o teste no overlay temporário; remove o teste antes do lint, tipos e build. Não usa Firebase real, não altera persistência ou dados e não publica.
