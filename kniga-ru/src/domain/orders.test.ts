import { describe, expect, it } from 'vitest';

import type { CartLine, Book } from './types';
import { buildOrder, findOrder, nextOrderNumber, sortByNewest } from './orders';
import type { OrderDraft } from './orders';

const book: Book = {
  id: 'master-i-markarita',
  title: 'Мастер и Маргарита',
  author: 'Михаил Булгаков',
  description: 'Роман',
  price: 690,
  oldPrice: 890,
  genres: ['Классика'],
  rating: 4.8,
  inStock: true,
  pages: 512,
  year: 2021,
  cover: '#7c5c3e',
};

const lines: CartLine[] = [
  { product: book, quantity: 2 },
  { product: { ...book, id: 'mumu', title: 'Муму', author: 'Иван Тургенев', price: 260, oldPrice: null }, quantity: 1 },
];

const customer = {
  fullName: 'Анна Иванова',
  email: 'anna@example.ru',
  phone: '+79991234567',
  delivery: 'pickup' as const,
  city: null,
  address: null,
  comment: null,
};

function draft(overrides: Partial<OrderDraft> = {}): OrderDraft {
  return { id: 'order-1', number: 1, createdAt: '2026-12-01T12:00:00.000Z', lines, customer, ...overrides };
}

describe('buildOrder', () => {
  it('фиксирует состав, цены и итоги', () => {
    expect(buildOrder(draft())).toEqual({
      id: 'order-1',
      number: 1,
      createdAt: '2026-12-01T12:00:00.000Z',
      lines: [
        { title: 'Мастер и Маргарита', author: 'Михаил Булгаков', unitPrice: 690, quantity: 2 },
        { title: 'Муму', author: 'Иван Тургенев', unitPrice: 260, quantity: 1 },
      ],
      customer,
      units: 3,
      gross: 890 * 2 + 260,
      discount: (890 - 690) * 2,
      total: 690 * 2 + 260,
    });
  });

  it('снимок не меняется, если потом поправить каталог', () => {
    const order = buildOrder(draft());
    const cheaper: Book = { ...book, price: 100 };
    lines[0] = { product: cheaper, quantity: 2 };
    expect(order.lines[0]?.unitPrice).toBe(690);
    expect(order.total).toBe(690 * 2 + 260);
  });

  it('пустая корзина - заказ не собирается', () => {
    expect(() => buildOrder(draft({ lines: [] }))).toThrow(/пуст/);
  });

  it('повторная отправка создаёт заказ с другим идентификатором и номером', () => {
    const first = buildOrder(draft({ id: 'order-1', number: 1 }));
    const second = buildOrder(draft({ id: 'order-2', number: nextOrderNumber([first]) }));
    expect(second.id).not.toBe(first.id);
    expect(second.number).toBe(2);
  });
});

describe('работа с историей', () => {
  const older = buildOrder(draft({ id: 'order-1', number: 1, createdAt: '2026-11-01T09:00:00.000Z' }));
  const newer = buildOrder(draft({ id: 'order-2', number: 2, createdAt: '2026-12-01T12:00:00.000Z' }));

  it('номер следующего заказа не повторяет существующие', () => {
    expect(nextOrderNumber([])).toBe(1);
    expect(nextOrderNumber([older, newer])).toBe(3);
  });

  it('история сортируется от свежих заказов, не трогая исходный список', () => {
    const source = [older, newer];
    expect(sortByNewest(source).map((order) => order.id)).toEqual(['order-2', 'order-1']);
    expect(source.map((order) => order.id)).toEqual(['order-1', 'order-2']);
  });

  it('чужой идентификатор не находится', () => {
    expect(findOrder([older], 'order-1')?.number).toBe(1);
    expect(findOrder([older], 'nope')?.number).toBeUndefined();
  });
});
