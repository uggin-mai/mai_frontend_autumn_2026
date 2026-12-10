import { describe, expect, it } from 'vitest';

import type { Order } from '../domain/types';
import { createMemoryStore } from '../testing/memoryStore';
import { loadOrders, parseOrder, saveOrders } from './ordersStorage';
import { ORDERS_KEY } from './keys';

const pickup: Order = {
  id: 'order-1',
  number: 1,
  createdAt: '2026-12-01T10:20:00.000Z',
  lines: [{ title: 'Муму', author: 'Иван Тургенев', unitPrice: 260, quantity: 2 }],
  customer: {
    fullName: 'Анна Иванова',
    email: 'anna@example.ru',
    phone: '+79991234567',
    delivery: 'pickup',
    city: null,
    address: null,
    comment: null,
  },
  units: 2,
  gross: 520,
  discount: 0,
  total: 520,
};

function orderWith(customer: Partial<Order['customer']>): Order {
  return { ...pickup, customer: { ...pickup.customer, ...customer } };
}

describe('хранилище заказов', () => {
  it('пустое хранилище — пустая история', () => {
    expect(loadOrders(createMemoryStore())).toEqual([]);
  });

  it('битый JSON читается как пустая история и удаляется', () => {
    const store = createMemoryStore({ [ORDERS_KEY]: '[{"id": "order-1"' });
    expect(loadOrders(store)).toEqual([]);
    expect(store.dump()[ORDERS_KEY]).toBeUndefined();
  });

  it('заказ переживает запись и чтение без изменений', () => {
    const store = createMemoryStore();
    saveOrders(store, [pickup, { ...orderWith({ delivery: 'delivery', city: 'Москва', address: 'Тверская, 1' }), id: 'order-2', number: 2 }]);
    const orders = loadOrders(store);
    expect(orders).toHaveLength(2);
    expect(orders[0]).toEqual(pickup);
    expect(orders[1]?.customer.city).toBe('Москва');
  });

  it('у самовывоза не может быть адреса', () => {
    expect(parseOrder(orderWith({ city: 'Москва' }))).toBeNull();
  });

  it('у доставки обязан быть город и адрес', () => {
    expect(parseOrder(orderWith({ delivery: 'delivery', city: null, address: null }))).toBeNull();
    expect(parseOrder(orderWith({ delivery: 'delivery', city: 'Москва', address: null }))).toBeNull();
    expect(parseOrder(orderWith({ delivery: 'delivery', city: 'Москва', address: 'Тверская, 1' }))).not.toBeNull();
  });

  it('заказ без позиции или без цены не показывается', () => {
    expect(parseOrder({ ...pickup, lines: [] })).toBeNull();
    expect(parseOrder({ ...pickup, lines: [{ title: 'Муму', author: 'Иван Тургенев', quantity: 2 }] })).toBeNull();
  });

  it('дубликаты по идентификатору склеиваются, число заказа остаётся целым', () => {
    const store = createMemoryStore({
      [ORDERS_KEY]: JSON.stringify([pickup, { ...pickup, total: 1 }, { ...pickup, number: 1.5 }]),
    });
    const orders = loadOrders(store);
    expect(orders).toHaveLength(1);
    expect(orders[0]?.total).toBe(520);
  });
});
