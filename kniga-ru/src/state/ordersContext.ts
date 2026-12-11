import { createContext, useContext } from 'react';

import type { CartLine, Order, OrderCustomer } from '../domain/types';

export interface PlaceOrderInput {
  lines: CartLine[];
  customer: OrderCustomer;
}

export interface OrdersContext {
  /** История в порядке появления: свежие в конце. */
  orders: Order[];
  /** Собирает заказ, кладёт его в историю и возвращает, чтобы открыть страницу заказа. */
  place: (input: PlaceOrderInput) => Order;
}

export const OrdersContext = createContext<OrdersContext | null>(null);

export function useOrders(): OrdersContext {
  const orders = useContext(OrdersContext);
  if (orders === null) {
    throw new Error('useOrders вызван вне OrdersProvider');
  }
  return orders;
}
