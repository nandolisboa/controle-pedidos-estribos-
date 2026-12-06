export type OrderEditorSources<T> = {
  editingPedido: T | null;
  duplicatingPedido: T | null;
};

/** Preserve the inline precedence and mode matching for edit/duplicate form inputs. */
export function selectOrderEditorSources<T extends { mLivre?: unknown }>(
  editingPedido: T | null,
  duplicatingPedido: T | null,
  activeIsMLivre: boolean,
): OrderEditorSources<T> {
  return {
    editingPedido:
      editingPedido && Boolean(editingPedido.mLivre) === activeIsMLivre
        ? editingPedido
        : null,
    duplicatingPedido:
      !editingPedido &&
      duplicatingPedido &&
      Boolean(duplicatingPedido.mLivre) === activeIsMLivre
        ? duplicatingPedido
        : null,
  };
}
