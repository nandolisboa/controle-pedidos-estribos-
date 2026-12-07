# Extração do prefixo de embalagem em itens prontos M.Livre

`getMLivreReadyItemPackageLabel` isola somente o prefixo textual de embalagem exibido antes da medida de cada item pronto. A função preserva a expressão anterior: itens diferentes de `outro` usam `embalagemDoItem(item, true)` para decidir se recebem `Cx `, exibem `item.caixaNumero || itemIndex + 1` e terminam com ` · `; itens `outro` continuam sem prefixo e sem consultar a embalagem.

A função recebe a consulta de embalagem como callback para manter a avaliação preguiçosa da ramificação antiga. `mlivreReadyItemPackageLabel.test.ts` compara o helper com a expressão inline em fixtures sintéticas e caracteriza a chamada ao callback, o prefixo de caixa e o fallback do número do item.

O workflow `validar-refatoracao-isolada.yml` copia o helper e o teste apenas para o overlay temporário do ZIP, executa o teste e remove os arquivos de teste antes do lint, da verificação de tipos e do build. Esta alteração de refatoração não move estado, persistência, regras, chamadas ao Firebase ou outros efeitos; não testa fluxos autenticados nem publica alterações.
