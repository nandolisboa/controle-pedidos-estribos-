import { describe, expect, test } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { OrderForm as Original } from './src/components/OrderFormOriginal';
import { OrderForm as Dividido } from './src/components/OrderForm';

const noop = () => {};
const base = {
  resetKey: 0,
  clientesDisponiveis: ['Ana', 'Arames Brasil'],
  editingPedido: null,
  duplicatingPedido: null,
  onCancelEdit: noop,
  onCancelDuplicate: noop,
  onRequestLaunch: noop,
};

describe('equivalência da renderização inicial do formulário', () => {
  for (const mLivre of [false, true]) {
    for (const approvalMode of [false, true]) {
      test(`mLivre=${mLivre}, approvalMode=${approvalMode}`, () => {
        const props = { ...base, mLivre, approvalMode };
        expect(renderToStaticMarkup(<Dividido {...props} />))
          .toBe(renderToStaticMarkup(<Original {...props} />));
      });
    }
  }
});
