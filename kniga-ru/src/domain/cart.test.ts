import { describe, expect, it } from 'vitest';

import {
  addToCart,
  canCheckout,
  clampQuantity,
  computeTotals,
  lineTotal,
  MAX_QUANTITY,
  MIN_QUANTITY,
  outOfStockLines,
  QUANTITY_CHOICES,
  removeLine,
  setQuantity,
  toCartLines,
} from './cart';
import type { Book, CartLine, PersistedCart } from './types';

function book(overrides: Partial<Book> = {}): Book {
  return {
    id: 'mumu',
    title: 'Муму',
    author: 'Иван Тургенев',
    description: 'Описание',
    price: 260,
    oldPrice: null,
    genres: ['Классика'],
    rating: 4.2,
    inStock: true,
    pages: 128,
    year: 2016,
    cover: '#000000',
    ...overrides,
  };
}

const mumu = book();
const sapiens = book({ id: 'sapiens', title: 'Sapiens', price: 1290, oldPrice: 1690 });
const missing = book({ id: '451-gradient', title: '451 градус', price: 470, inStock: false });
const catalog: Book[] = [mumu, sapiens, missing];

function line(product: Book, quantity: number): CartLine {
  return { product, quantity };
}

describe('clampQuantity', () => {
  it('держит количество в границах 1–10', () => {
    expect(clampQuantity(0)).toBe(MIN_QUANTITY);
    expect(clampQuantity(-5)).toBe(MIN_QUANTITY);
    expect(clampQuantity(4)).toBe(4);
    expect(clampQuantity(11)).toBe(MAX_QUANTITY);
    expect(clampQuantity(Number.NaN)).toBe(MIN_QUANTITY);
    expect(clampQuantity(2.6)).toBe(3);
  });

  it('выбор количества на странице товара — это 1..10', () => {
    expect(QUANTITY_CHOICES).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});

describe('операции над сохранённой корзиной', () => {
  it('добавление новой книги создаёт строку', () => {
    expect(addToCart([], 'mumu', 2, catalog)).toEqual([{ productId: 'mumu', quantity: 2 }]);
  });

  it('повторное добавление складывает количество и не выходит за 10', () => {
    const cart: PersistedCart = [{ productId: 'mumu', quantity: 3 }];
    expect(addToCart(cart, 'mumu', 2, catalog)).toEqual([{ productId: 'mumu', quantity: 5 }]);
    expect(addToCart(cart, 'mumu', 9, catalog)).toEqual([{ productId: 'mumu', quantity: MAX_QUANTITY }]);
  });

  it('книги нет в наличии или её нет в каталоге — строка не появляется', () => {
    expect(addToCart([], '451-gradient', 1, catalog)).toEqual([]);
    expect(addToCart([], 'net-takoi', 1, catalog)).toEqual([]);
  });

  it('изменение и удаление строк', () => {
    const cart: PersistedCart = [
      { productId: 'mumu', quantity: 2 },
      { productId: 'sapiens', quantity: 1 },
    ];
    expect(setQuantity(cart, 'sapiens', 4, catalog)).toEqual([
      { productId: 'mumu', quantity: 2 },
      { productId: 'sapiens', quantity: 4 },
    ]);
    expect(setQuantity(cart, 'net-takoi', 4, catalog)).toEqual(cart);
    expect(removeLine(cart, 'mumu')).toEqual([{ productId: 'sapiens', quantity: 1 }]);
  });

  it('снятая с продажи строка не растёт, но может уменьшиться', () => {
    const cart: PersistedCart = [{ productId: '451-gradient', quantity: 2 }];
    expect(setQuantity(cart, '451-gradient', 5, catalog)).toEqual(cart);
    expect(setQuantity(cart, '451-gradient', 1, catalog)).toEqual([{ productId: '451-gradient', quantity: 1 }]);
  });

  it('исходная корзина не меняется', () => {
    const cart: PersistedCart = [{ productId: 'mumu', quantity: 2 }];
    addToCart(cart, 'mumu', 1, catalog);
    setQuantity(cart, 'mumu', 9, catalog);
    removeLine(cart, 'mumu');
    expect(cart).toEqual([{ productId: 'mumu', quantity: 2 }]);
  });
});

describe('toCartLines', () => {
  it('строки пересчитываются по каталогу, неизвестные книги исчезают', () => {
    const cart: PersistedCart = [
      { productId: 'sapiens', quantity: 2 },
      { productId: 'udalena-iz-kataloga', quantity: 1 },
    ];
    expect(toCartLines(cart, catalog).map((item) => item.product.id)).toEqual(['sapiens']);
  });

  it('количество из хранилища не выходит за 1–10', () => {
    const cart: PersistedCart = [{ productId: 'mumu', quantity: 99 }];
    expect(toCartLines(cart, catalog)[0]?.quantity).toBe(MAX_QUANTITY);
  });
});

describe('итоги корзины', () => {
  it('скидка считается от oldPrice, к оплате — текущая цена', () => {
    const totals = computeTotals([line(mumu, 2), line(sapiens, 1)]);
    expect(totals).toEqual({
      units: 3,
      positions: 2,
      gross: 260 * 2 + 1690,
      discount: 1690 - 1290,
      total: 260 * 2 + 1290,
      hasOutOfStock: false,
    });
    expect(lineTotal(line(sapiens, 2))).toBe(2580);
  });

  it('пустая корзина даёт нули', () => {
    expect(computeTotals([])).toEqual({ units: 0, positions: 0, gross: 0, discount: 0, total: 0, hasOutOfStock: false });
  });

  it('пересчёт идёт от актуальных цен каталога', () => {
    const cart: PersistedCart = [{ productId: 'mumu', quantity: 2 }];
    const before = computeTotals(toCartLines(cart, catalog)).total;
    const after = computeTotals(toCartLines(cart, [book({ id: 'mumu', price: 300 })])).total;
    expect(before).toBe(520);
    expect(after).toBe(600);
  });
});

describe('можно ли оформить заказ', () => {
  it('пустая корзина — нельзя', () => {
    expect(canCheckout([])).toBe(false);
  });

  it('книга не в наличии блокирует оформление и попадает в предупреждение', () => {
    const lines = [line(mumu, 1), line(missing, 1)];
    expect(canCheckout(lines)).toBe(false);
    expect(outOfStockLines(lines).map((item) => item.product.id)).toEqual(['451-gradient']);
    expect(computeTotals(lines).hasOutOfStock).toBe(true);
    expect(canCheckout([line(mumu, 1)])).toBe(true);
  });
});
