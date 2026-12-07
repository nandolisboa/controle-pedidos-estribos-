import type { SnapshotEvents } from './firebase';
import type { AvisosConfig } from './avisos';
import type { Pedido, UserRole } from './types';

type ListenPedidos = (
  role: UserRole,
  onData: (pedidos: Pedido[], events: SnapshotEvents, isFirstLoad: boolean) => void,
  onError: (error: Error) => void,
) => () => void;

export interface OrderListenerDependencies {
  listenPedidos: ListenPedidos;
  setPedidos: (pedidos: Pedido[]) => void;
  getAvisos: () => AvisosConfig;
  pushNotice: (title: string, body: string, id: string) => void;
  summarizeNotice: (pedido: Pedido) => string;
  reportError: (error: Error) => void;
}

/** Keeps role-scoped order listener callbacks and cleanup together without owning React state or I/O. */
export function subscribeToOrderUpdates(
  role: UserRole | null,
  dependencies: OrderListenerDependencies,
): (() => void) | undefined {
  if (!role || role === 'patrao') return undefined;

  return dependencies.listenPedidos(
    role,
    (pedidos, events, isFirstLoad) => {
      dependencies.setPedidos(pedidos);
      if (isFirstLoad) return;

      if (role === 'fabrica') {
        if (dependencies.getAvisos().novos) {
          events.novos.forEach((pedido) => dependencies.pushNotice(
            'Novo pedido para a fábrica',
            dependencies.summarizeNotice(pedido),
            pedido.id,
          ));
        }
      } else if (role === 'lancamento') {
        if (dependencies.getAvisos().prontos) {
          events.prontosAgora.forEach((pedido) => dependencies.pushNotice(
            'Pedido pronto',
            dependencies.summarizeNotice(pedido),
            pedido.id,
          ));
        }
      }
    },
    dependencies.reportError,
  );
}
