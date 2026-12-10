/**
 * Деньги и скидка. Скидка — производная величина из price и oldPrice,
 * отдельным полем нигде не хранится.
 */

/** Неразрывный пробел: «1 290 ₽» не переносится по частям. */
const SPACE = '\u00A0';

/** Целое число рублей с разделителем тысяч: 1290 → «1 290 ₽». */
export function formatRub(value: number): string {
  let rest = String(Math.max(0, Math.round(value)));
  const groups: string[] = [];
  while (rest.length > 3) {
    groups.unshift(rest.slice(-3));
    rest = rest.slice(0, -3);
  }
  groups.unshift(rest);
  return `${groups.join(SPACE)}${SPACE}₽`;
}

interface Priced {
  price: number;
  oldPrice: number | null;
}

/** Цена за штуку, по которой книга продаётся сейчас. */
export function unitPrice(book: Priced): number {
  return book.price;
}

/** Цена без скидки: oldPrice, если она есть, иначе текущая цена. */
export function listPrice(book: Priced): number {
  return book.oldPrice ?? book.price;
}

/** Скидка в целых процентах от oldPrice; null, если скидки нет. */
export function discountPercent(book: Priced): number | null {
  if (book.oldPrice === null || book.oldPrice <= book.price) {
    return null;
  }
  return Math.round(((book.oldPrice - book.price) / book.oldPrice) * 100);
}

/** Скидка с одной штуки в рублях. */
export function discountPerUnit(book: Priced): number {
  return Math.max(0, listPrice(book) - book.price);
}
