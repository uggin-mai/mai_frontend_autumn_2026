import { describe, expect, it } from 'vitest';

import {
  buildCustomer,
  emptyCheckoutForm,
  isCheckoutValid,
  isEmailLike,
  normalizePhone,
  validateCheckout,
} from './checkout';
import type { CheckoutForm } from './checkout';

const valid: CheckoutForm = {
  fullName: 'Анна Иванова',
  email: 'anna@example.ru',
  phone: '+7 (999) 123-45-67',
  delivery: 'pickup',
  city: '',
  address: '',
  comment: '',
};

function form(overrides: Partial<CheckoutForm> = {}): CheckoutForm {
  return { ...valid, ...overrides };
}

describe('normalizePhone', () => {
  it('нормализует российский номер без пробелов и скобок', () => {
    expect(normalizePhone('+7 (999) 123-45-67')).toBe('+79991234567');
    expect(normalizePhone('8 999 123 45 67')).toBe('+79991234567');
    expect(normalizePhone('79991234567')).toBe('+79991234567');
    expect(normalizePhone('9991234567')).toBe('+79991234567');
    expect(normalizePhone('\u00A0+79991234567 ')).toBe('+79991234567');
  });

  it('принимает и федеральный номер 8-800', () => {
    expect(normalizePhone('8 800 555-35-35')).toBe('+78005553535');
  });

  it('отказывает чужим символам, коротким и чужим кодам страны', () => {
    expect(normalizePhone('99912345')).toBeNull();
    expect(normalizePhone('+7 999 123-45-678')).toBeNull();
    expect(normalizePhone('+1 9991234567')).toBeNull();
    expect(normalizePhone('+7 000 123-45-67')).toBeNull();
    expect(normalizePhone('+7 999 123 45 6a')).toBeNull();
    expect(normalizePhone('8-800-555-35-35 доб. 12')).toBeNull();
    expect(normalizePhone('')).toBeNull();
  });
});

describe('isEmailLike', () => {
  it('проверяет адрес локально', () => {
    expect(isEmailLike('anna@example.ru')).toBe(true);
    expect(isEmailLike('anna.petrova+knigi@books.example.ru')).toBe(true);
  });

  it('отказывает обрывкам адреса', () => {
    for (const value of ['anna', 'anna@', '@example.ru', 'anna@example', 'anna two@example.ru', 'anna@@example.ru', 'anna@example..ru']) {
      expect(isEmailLike(value)).toBe(false);
    }
  });
});

describe('validateCheckout', () => {
  it('самовывоз не требует города и адреса', () => {
    expect(validateCheckout(valid)).toEqual({});
    expect(isCheckoutValid(valid)).toBe(true);
  });

  it('пустая форма даёт ошибку по каждому обязательному полю', () => {
    const empty = emptyCheckoutForm();
    expect(Object.keys(validateCheckout(empty)).sort()).toEqual(['email', 'fullName', 'phone']);
  });

  it('для доставки обязательны город и адрес', () => {
    expect(Object.keys(validateCheckout(form({ delivery: 'delivery' }))).sort()).toEqual(['address', 'city']);
    expect(
      validateCheckout(form({ delivery: 'delivery', city: 'Москва', address: 'Тверская, 1, кв. 20' })),
    ).toEqual({});
  });

  it('имя ограничено длиной, комментарий — длиной и необязательный', () => {
    expect(validateCheckout(form({ fullName: 'А' })).fullName).toBeDefined();
    expect(validateCheckout(form({ fullName: 'А'.repeat(61) })).fullName).toBeDefined();
    expect(validateCheckout(form({ comment: 'Хочу, чтобы книга приехала до праздника.' }))).toEqual({});
    expect(validateCheckout(form({ comment: 'а'.repeat(301) })).comment).toBeDefined();
  });

  it('пробелы вместо значений не считаются заполненным полем', () => {
    expect(validateCheckout(form({ fullName: '   ' })).fullName).toBeDefined();
  });
});

describe('buildCustomer', () => {
  it('нормализует телефон, обрезает пробелы и убирает пустой комментарий', () => {
    const customer = buildCustomer(form({ fullName: '  Анна Иванова  ', phone: '8 999 123 45 67', comment: '   ' }));
    expect(customer).toEqual({
      fullName: 'Анна Иванова',
      email: 'anna@example.ru',
      phone: '+79991234567',
      delivery: 'pickup',
      city: null,
      address: null,
      comment: null,
    });
  });

  it('у самовывоза адрес в заказ не попадает', () => {
    const customer = buildCustomer(form({ delivery: 'pickup', city: 'Москва', address: 'Тверская, 1' }));
    expect(customer.city).toBeNull();
    expect(customer.address).toBeNull();
  });

  it('оставляет адрес и комментарий у доставки', () => {
    const customer = buildCustomer(
      form({ delivery: 'delivery', city: '  Казань ', address: 'ул. Баумана, 5 ', comment: ' позвонить заранее ' }),
    );
    expect(customer).toMatchObject({ city: 'Казань', address: 'ул. Баумана, 5', comment: 'позвонить заранее' });
  });

  it('отказывается собирать покупателя из некорректного телефона', () => {
    expect(() => buildCustomer(form({ phone: '123' }))).toThrow(/некоррект/);
  });
});
