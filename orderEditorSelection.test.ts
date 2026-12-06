import { describe, expect, it } from 'bun:test';
import { selectOrderEditorSources } from './src/orderEditorSelection';

type SyntheticOrder = { id: string; mLivre?: unknown };

// Compatibility oracle: the previous inline OrderForm prop expressions.
function legacySelection(
  editingPedido: SyntheticOrder | null,
  duplicatingPedido: SyntheticOrder | null,
  activeIsMLivre: boolean,
) {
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

describe('selectOrderEditorSources', () => {
  it('matches the former inline expressions across synthetic editor states', () => {
    const regular: SyntheticOrder = { id: 'regular', mLivre: false };
    const mlivre: SyntheticOrder = { id: 'mlivre', mLivre: true };
    const legacyFalsy: SyntheticOrder = { id: 'legacy-falsy', mLivre: undefined };
    const sources: Array<SyntheticOrder | null> = [null, regular, mlivre, legacyFalsy];

    for (const activeIsMLivre of [false, true]) {
      for (const editingPedido of sources) {
        for (const duplicatingPedido of sources) {
          expect(
            selectOrderEditorSources(editingPedido, duplicatingPedido, activeIsMLivre),
          ).toEqual(legacySelection(editingPedido, duplicatingPedido, activeIsMLivre));
        }
      }
    }
  });

  it('keeps edit precedence: a mismatched edit still suppresses a duplicate', () => {
    const editingPedido = { id: 'editing', mLivre: true };
    const duplicatingPedido = { id: 'duplicate', mLivre: false };

    expect(selectOrderEditorSources(editingPedido, duplicatingPedido, false)).toEqual({
      editingPedido: null,
      duplicatingPedido: null,
    });
  });
});
