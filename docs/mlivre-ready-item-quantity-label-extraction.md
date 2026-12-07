# Extracao do rotulo de quantidade do item pronto M.Livre

`getMLivreReadyItemQuantityLabel` isolates the quantity text displayed for each ready M.Livre item. It preserves the former conditional exactly: items with `tipo === 'outro'` delegate to the supplied `textoQtdOutro` callback; all other items use `Number(item.qtd || 0).toLocaleString('pt-BR')` followed by ` estribos`. The callback remains lazy and receives the original item reference.

`mlivreReadyItemQuantityLabel.test.ts` compares the helper with the previous inline expression using synthetic fixtures for grouped numbers, zero, empty and missing quantities, invalid text, and a non-matching case variant. It also verifies that the callback is not called for normal items and is called once for `outro`.

The no-deploy workflow copies the helper and test into the temporary ZIP overlay, runs this characterization test, and removes test files before lint, type-checking, and build. No state, screen structure, persistence, Firebase calls, production rules/data, or deployment is changed. This is not an authenticated functional test.
