# Factory PDF title extraction

`getFactoryPrintTitle(mLivre)` extracts the existing title selection used by the factory PDF preview. It preserves the exact output for each mode:

- `true`: `Pedidos em Produção · M.Livre`
- `false`: `Pedidos em Produção`

Only the inline title ternary in `handlePdfFactory` moves to this pure helper. The empty-list guard, error message, preview data and timestamp remain in `refactor-App.tsx` unchanged.

`factoryPrintTitle.test.ts` compares both synthetic boolean cases against the previous inline expression. The isolated validation workflow copies the helper and test into the temporary app overlay, runs the characterization test, and removes the test file before lint, type checking and build. No Firebase production environment, real data, authentication or deployment is involved.
