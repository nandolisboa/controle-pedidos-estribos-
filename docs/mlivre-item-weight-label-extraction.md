# Extração do rótulo de peso por item M.Livre

`getMLivreItemWeightLabel` concentra a expressão de apresentação que existia inline na lista de pedidos prontos M.Livre. Para peso positivo, preserva o separador ` · `, a localização `pt-BR`, mínimo de duas e máximo de três casas decimais e o sufixo ` kg`. Para valor ausente, zero, negativo ou `NaN`, retorna texto vazio, como a expressão JSX anterior que não renderizava um rótulo.

`mlivreItemWeightLabel.test.ts` caracteriza a expressão anterior com valores sintéticos, inclusive precisão acima de três casas. O workflow isolado aplica o helper à cópia temporária do ZIP, executa o teste e remove os testes antes do lint/tipos/build. Não muda dados, cálculo do peso total, persistência, integração Firebase nem publicação.
