import type { Pedido, PedidoWritePayload } from './types';
import type { DraftOrderPayload } from './components/OrderForm';

/**
 * Builds the Firestore write shape for a new order or an edit without performing
 * I/O. Kept behavior-compatible with the former inline logic in App.tsx.
 */
export function buildPedidoWritePayload(
  pendingLaunch: DraftOrderPayload,
  anterior: Pedido | null,
  emailAtual: string,
  agora: number,
): PedidoWritePayload {
  const itensSalvos = pendingLaunch.itens.map((i) => ({ ...i }));
  const somenteEstoque = itensSalvos.length > 0 && itensSalvos.every((i) => i.tipo === 'outro');
  const estribosAntes = (anterior?.itens || []).filter((i) => i.tipo !== 'outro');
  const estribosDepois = itensSalvos.filter((i) => i.tipo !== 'outro');

  const mudouEstribos =
    estribosAntes.length !== estribosDepois.length ||
    estribosAntes.some((a, idx) => {
      const b = estribosDepois[idx];
      return a.medida !== b.medida || a.material !== b.material || a.qtd !== b.qtd;
    });

  const pesosPreservados: Record<string, number> = {};
  if (anterior && !mudouEstribos) {
    if (anterior.mLivre) {
      Object.assign(pesosPreservados, anterior.pesoKgPorItem || {});
    } else {
      const indicesAntigos = anterior.itens.map((item, index) => item.tipo !== 'outro' ? index : -1).filter((index) => index >= 0);
      const indicesNovos = itensSalvos.map((item, index) => item.tipo !== 'outro' ? index : -1).filter((index) => index >= 0);
      indicesNovos.forEach((_novo, index) => {
        const peso = anterior.pesoKgPorItem?.[`f${index}`] ?? anterior.pesoKgPorItem?.[String(indicesAntigos[index])];
        if (peso !== undefined) pesosPreservados[`f${index}`] = peso;
      });
    }
  }

  const estribosProntos = estribosDepois.map(
    (item, idx) =>
      !mudouEstribos &&
      (anterior?.estribosProntos?.[idx] === true ||
        (!Array.isArray(anterior?.estribosProntos) && item.pronto === true))
  );

  let eIdx = 0;
  for (const item of itensSalvos) {
    if (item.tipo !== 'outro') item.pronto = estribosProntos[eIdx++] === true;
  }

  const todosEstribosProntos =
    estribosDepois.length > 0 &&
    estribosProntos.length === estribosDepois.length &&
    estribosProntos.every(Boolean);

  return {
    cliente: pendingLaunch.mLivre ? 'M.LIVRE' : pendingLaunch.cliente,
    numeroPedido: anterior?.numeroPedido || '',
    kg: anterior?.kg ?? 0,
    pesoKgPorItem: pesosPreservados,
    ...(pendingLaunch.mLivre
      ? {
          mLivre: true,
          entregaMLivre: pendingLaunch.entregaMLivreHora,
          mLivreVisto: Boolean(anterior?.mLivreVisto && !mudouEstribos),
        }
      : {}),
    criadoEm: anterior?.criadoEm || agora,
    criadoPor: anterior?.criadoPor || emailAtual,
    atualizadoEm: agora,
    atualizadoPor: emailAtual,
    dataEntrada: pendingLaunch.dataEntrada,
    pretensaoEntrega: pendingLaunch.mLivre ? '' : pendingLaunch.pretensaoEntrega,
    urgente: pendingLaunch.mLivre ? false : pendingLaunch.urgente,
    obs: pendingLaunch.obs,
    pronto: somenteEstoque || todosEstribosProntos,
    estribosProntos,
    temEstribo: estribosDepois.length > 0,
    prontoEm: somenteEstoque
      ? anterior?.prontoEm || agora
      : todosEstribosProntos
      ? anterior?.pronto && !mudouEstribos
        ? anterior.prontoEm || agora
        : agora
      : null,
    entregue: anterior?.entregue === true,
    entregueEm: anterior?.entregueEm || null,
    itens: itensSalvos,
  };
}
