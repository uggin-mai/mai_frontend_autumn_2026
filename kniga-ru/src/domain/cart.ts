/**
 * Корзина как данные.
 *
 * В хранилище лежат только идентификатор и количество, поэтому любые итоги
 * пересчитываются от актуального каталога - функции этого слоя и делают.
 */

import { listPrice, unitPrice } from './money';
import type { Book, CartLine, CartTotals, PersistedCart } from './types';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 10;

/** Варианты количества для выбора на странице товара. */
export const QUANTITY_CHOICES: readonly number[] = Array.from(
  { length: MAX_QUANTITY - MIN_QUANTITY + 1 },
  (_, index) => MIN_QUANTITY + index,
);

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return MIN_QUANTITY;
  }
  const rounded = Math.round(quantity);
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, rounded));
}

/** Кнопка «в корзину»: только книга в наличии, строки с одинаковым id склеиваются. */
export function addToCart(
  cart: PersistedCart,
  productId: string,
  quantity: number,
  catalog: readonly Book[],
): PersistedCart {
  const product = catalog.find((book) => book.id === productId);
  // Нет книги в каталоге или её сняли с продажи - корзина не меняется.
  if (product?.inStock !== true) {
    return cart;
  }

  const existing = cart.find((line) => line.productId === productId);
  if (existing === undefined) {
    return [...cart, { productId, quantity: clampQuantity(quantity) }];
  }
  return cart.map((line) =>
    line.productId === productId ? { ...line, quantity: clampQuantity(line.quantity + quantity) } : line,
  );
}

/**
 * Изменение количества в корзине. У книги в наличии потолок - MAX_QUANTITY,
 * у снятой с продажи строки потолок - то количество, что уже лежит: увеличить
 * её нельзя, уменьшить можно.
 */
export function setQuantity(
  cart: PersistedCart,
  productId: string,
  quantity: number,
  catalog: readonly Book[],
): PersistedCart {
  const inStock = catalog.find((book) => book.id === productId)?.inStock === true;
  return cart.map((line) => {
    if (line.productId !== productId) {
      return line;
    }
    const wanted = clampQuantity(quantity);
    const limit = inStock ? MAX_QUANTITY : Math.min(line.quantity, MAX_QUANTITY);
    return { ...line, quantity: Math.min(wanted, limit) };
  });
}

export function removeLine(cart: PersistedCart, productId: string): PersistedCart {
  return cart.filter((line) => line.productId !== productId);
}

/**
 * Строки корзины по каталогу: неизвестные идентификаторы исчезают,
 * количество не выходит за 1–10.
 */
export function toCartLines(cart: PersistedCart, catalog: readonly Book[]): CartLine[] {
  const lines: CartLine[] = [];
  for (const stored of cart) {
    const product = catalog.find((book) => book.id === stored.productId);
    if (product !== undefined) {
      lines.push({ product, quantity: clampQuantity(stored.quantity) });
    }
  }
  return lines;
}

/** Сумма строки по текущей цене. */
export function lineTotal(line: CartLine): number {
  return unitPrice(line.product) * line.quantity;
}

export function computeTotals(lines: readonly CartLine[]): CartTotals {
  let units = 0;
  let gross = 0;
  let total = 0;
  let hasOutOfStock = false;

  for (const line of lines) {
    units += line.quantity;
    gross += listPrice(line.product) * line.quantity;
    total += lineTotal(line);
    hasOutOfStock ||= !line.product.inStock;
  }

  return { units, positions: lines.length, gross, discount: gross - total, total, hasOutOfStock };
}

export function outOfStockLines(lines: readonly CartLine[]): CartLine[] {
  return lines.filter((line) => !line.product.inStock);
}

/** Оформить заказ можно только по полной корзине из книг в наличии. */
export function canCheckout(lines: readonly CartLine[]): boolean {
  return lines.length > 0 && outOfStockLines(lines).length === 0;
}
