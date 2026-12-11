/**
 * Состояние заказов этого браузера.
 *
 * place собирает снимок заказа, дописывает его в историю и сохраняет, а
 * страница оформления получает готовый заказ и переходит на /order/:id.
 */

import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { buildOrder, nextOrderNumber } from '../domain/orders';
import type { Order } from '../domain/types';
import { browserStorage } from '../storage/browserStorage';
import { loadOrders, saveOrders } from '../storage/ordersStorage';
import { OrdersContext, type PlaceOrderInput } from './ordersContext';

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => loadOrders(browserStorage));

  const place = useCallback(
    ({ lines, customer }: PlaceOrderInput): Order => {
      const created = buildOrder({
        id: createOrderId(),
        number: nextOrderNumber(orders),
        createdAt: new Date().toISOString(),
        lines,
        customer,
      });
      const next = [...orders, created];
      setOrders(next);
      saveOrders(browserStorage, next);
      return created;
    },
    [orders],
  );

  const value = useMemo(() => ({ orders, place }), [orders, place]);

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

/** Идентификатор заказа: crypto.randomUUID, а если его нет — читаемая запасная строка. */
function createOrderId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `order-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
