# Editor-tab selection extraction

This increment isolates the existing editor destination rule shared by the edit and duplicate handlers.

- `getOrderEditorTab(mLivre)` returns `mlivre` for M.Livre orders and `pedidos` otherwise.
- `refactor-App.tsx` uses the helper in both handlers; order lookup, state changes, scroll behavior, and the save/persistence flow remain in the component.
- `orderEditorTab.test.ts` compares both boolean modes with the previous inline ternary and asserts the exact destination, using synthetic values only.
- `validar-refatoracao-isolada.yml` copies the helper and test into the temporary ZIP overlay, runs the test, and removes test files before lint/build. The isolated job does not deploy or connect to production Firebase.

This is one small step in the broader refactor, not a completion claim. The full `App.tsx` refactor and separate CI/manual review remain outstanding. No PR, merge, official ZIP, deployment, production Firebase access, or live-flow test is part of this increment.
