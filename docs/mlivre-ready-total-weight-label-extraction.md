# Rótulo do peso total dos pedidos prontos M.Livre

`mlivreReadyTotalWeightLabel.ts` extrai somente a formatação de apresentação que ficava inline na célula do peso total em cada pedido pronto M.Livre. A expressão original era:

```ts
pesoTotal > 0 ? `${pesoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} kg` : '—'
```

O `App` continua calculando o total com `getDisplayedTotalWeightKg`; o helper recebe apenas esse número e conserva a condição `> 0`, os parâmetros de localização e casas decimais, o sufixo ` kg` e o fallback `—`. Não há mudança no cálculo, layout, valores persistidos, chamadas Firebase ou demais fluxos.

`mlivreReadyTotalWeightLabel.test.ts` caracteriza a saída comparando-a com a expressão inline anterior para totais sintéticos zero, negativo, `NaN`, fracionário e com agrupamento de milhar. O workflow `validar-refatoracao-isolada.yml` copia helper e teste apenas para o overlay temporário do ZIP, roda o teste e remove o arquivo de teste antes de lint, tipos e build. A validação é automatizada, não autenticada; não acessa Firebase real nem publica.
