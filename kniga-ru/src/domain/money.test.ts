import { describe, expect, it } from 'vitest';

import { discountPercent, discountPerUnit, formatRub, listPrice, unitPrice } from './money';

const NBSP = '\u00A0';

function priced(price: number, oldPrice: number | null) {
  return { price, oldPrice };
}

describe('formatRub', () => {
  it('пишет цены тысяч в рублях с разделителем', () => {
    expect(formatRub(1290)).toBe(`1${NBSP}290${NBSP}₽`);
    expect(formatRub(999)).toBe(`999${NBSP}₽`);
    expect(formatRub(1234567)).toBe(`1${NBSP}234${NBSP}567${NBSP}₽`);
    expect(formatRub(0)).toBe(`0${NBSP}₽`);
  });

  it('округляет дробные значения, в каталоге цены целые', () => {
    expect(formatRub(100.4)).toBe(`100${NBSP}₽`);
  });
});

describe('discountPercent', () => {
  it('не считает скидку без oldPrice и при oldPrice не выше цены', () => {
    expect(discountPercent(priced(500, null))).toBeNull();
    expect(discountPercent(priced(500, 500))).toBeNull();
    expect(discountPercent(priced(500, 400))).toBeNull();
  });

  it('считает скидку от oldPrice и округляет до целых процентов', () => {
    expect(discountPercent(priced(500, 1000))).toBe(50);
    expect(discountPercent(priced(800, 990))).toBe(19);
    expect(discountPercent(priced(1490, 2190))).toBe(32);
  });

  it('скидка с штуки равна разнице цен', () => {
    expect(discountPerUnit(priced(1490, 2190))).toBe(700);
    expect(discountPerUnit(priced(1490, null))).toBe(0);
  });
});

describe('unitPrice и listPrice', () => {
  it('берут oldPrice как цену без скидки', () => {
    expect(unitPrice(priced(300, 500))).toBe(300);
    expect(listPrice(priced(300, 500))).toBe(500);
    expect(listPrice(priced(300, null))).toBe(300);
  });
});
