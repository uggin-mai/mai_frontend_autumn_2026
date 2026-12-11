/**
 * Заказ как данные.
 *
 * Позиции и покупатель пишутся снимком: цены и названия фиксируются в момент
 * покупки и не меняются, если потом поправят JSON каталога.
 */

import { computeTotals } from './cart';
import { unitPrice } from './money';
import type { CartLine, Order, OrderCustomer, OrderLine } from './types';

export interface OrderDraft {
  /** Уникальный в этом браузере идентификатор. */
  id: string;
  /** Локальный номер заказа. */
  number: number;
  /** ISO-строка момента создания. */
  createdAt: string;
  lines: readonly CartLine[];
  customer: OrderCustomer;
}

/** Следующий номер заказа: максимум по истории плюс один. */
export function nextOrderNumber(orders: readonly Order[]): number {
  return orders.reduce((max, order) => Math.max(max, order.number), 0) + 1;
}

export function snapshotLines(lines: readonly CartLine[]): OrderLine[] {
  return lines.map((line) => ({
    title: line.product.title,
    author: line.product.author,
    unitPrice: unitPrice(line.product),
    quantity: line.quantity,
  }));
}

/** Сборка заказа из корзины. Итоги считаются теми же функциями, что и на странице корзины. */
export function buildOrder(draft: OrderDraft): Order {
  if (draft.lines.length === 0) {
    throw new Error('Нельзя оформить заказ с пустой корзиной');
  }

  const totals = computeTotals(draft.lines);
  return {
    id: draft.id,
    number: draft.number,
    createdAt: draft.createdAt,
    lines: snapshotLines(draft.lines),
    customer: draft.customer,
    units: totals.units,
    gross: totals.gross,
    discount: totals.discount,
    total: totals.total,
  };
}

export function findOrder(orders: readonly Order[], id: string): Order | undefined {
  return orders.find((order) => order.id === id);
}

/** История для показа: свежие заказы наверху. */
export function sortByNewest(orders: readonly Order[]): Order[] {
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.number - a.number);
}
