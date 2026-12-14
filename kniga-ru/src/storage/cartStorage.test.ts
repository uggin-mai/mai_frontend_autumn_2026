import { describe, expect, it } from 'vitest';

import { createMemoryStore } from '../testing/memoryStore';
import { loadCart, parsePersistedCart, saveCart } from './cartStorage';
import { CART_KEY } from './keys';

describe('хранилище корзины', () => {
  it('пустое хранилище - пустая корзина', () => {
    expect(loadCart(createMemoryStore())).toEqual([]);
  });

  it('битый JSON читается как пустая корзина и не остаётся в хранилище', () => {
    const store = createMemoryStore({ [CART_KEY]: '[{"productId": "mumu", ' });
    expect(loadCart(store)).toEqual([]);
    expect(store.dump()[CART_KEY]).toBeUndefined();
  });

  it('значение не списка читается как пустая корзина', () => {
    const store = createMemoryStore({ [CART_KEY]: JSON.stringify({ productId: 'mumu' }) });
    expect(loadCart(store)).toEqual([]);
  });

  it('строки не по форме отбрасываются, остальные читаются', () => {
    const store = createMemoryStore({
      [CART_KEY]: JSON.stringify([
        { productId: 'mumu', quantity: 2 },
        { productId: '', quantity: 1 },
        { productId: 'sapiens', quantity: 0 },
        { productId: 'sapiens', quantity: 1.5 },
        'строкой',
        null,
      ]),
    });
    expect(loadCart(store)).toEqual([{ productId: 'mumu', quantity: 2 }]);
  });

  it('повтор одной книги склеивается при чтении', () => {
    const store = createMemoryStore({
      [CART_KEY]: JSON.stringify([
        { productId: 'mumu', quantity: 2 },
        { productId: 'mumu', quantity: 3 },
      ]),
    });
    expect(loadCart(store)).toEqual([{ productId: 'mumu', quantity: 2 }]);
  });

  it('в хранилище попадают только идентификатор и количество', () => {
    const store = createMemoryStore();
    saveCart(store, [{ productId: 'mumu', quantity: 2 }]);
    expect(JSON.parse(store.dump()[CART_KEY] ?? '[]')).toEqual([{ productId: 'mumu', quantity: 2 }]);
    expect(loadCart(store)).toEqual([{ productId: 'mumu', quantity: 2 }]);
  });

  it('parsePersistedCart возвращает null для чужой формы', () => {
    expect(parsePersistedCart('нет')).toBeNull();
    expect(parsePersistedCart([])).toEqual([]);
  });
});
