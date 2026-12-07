# M.Livre ready-order customer subtitle extraction

`getMLivreReadyOrderCustomerLabel(numeroPedido, cliente)` isolates only the customer subtitle shown beneath a numbered order in the ready M.Livre table. It returns the existing customer text (or the literal `M.LIVRE` fallback) when an order number is truthy, and `undefined` otherwise. The `App` still owns the row, visibility/layout classes, and all order data; the extracted helper only replaces the inline condition and text choice, so the screen's appearance is unchanged.

`mlivreReadyOrderCustomerLabel.test.ts` compares the helper to the previous inline expression with synthetic numbered, unnumbered, empty-customer, and whitespace cases. The isolated no-deploy workflow copies the helper and test only into its temporary app overlay, runs the characterization, and removes the test before lint, type checking, and build. No authentication, real Firebase, production data, or deployment is involved.
