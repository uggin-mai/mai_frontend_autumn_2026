/**
 * Форма оформления заказа: правила проверки и нормализация.
 *
 * Режим показа ошибок один: ошибка у поля появляется, когда поле покинули
 * (blur) или когда пользователь уже пытался отправить форму.
 */

import type { DeliveryMethod, OrderCustomer } from './types';

export interface CheckoutForm {
  fullName: string;
  email: string;
  phone: string;
  delivery: DeliveryMethod;
  city: string;
  address: string;
  comment: string;
}

export type CheckoutField = keyof CheckoutForm;

export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

/** Порядок обхода полей: по нему же определяется, какое поле показать первым. */
export const CHECKOUT_FIELDS: readonly CheckoutField[] = [
  'fullName',
  'email',
  'phone',
  'delivery',
  'city',
  'address',
  'comment',
];

export const NAME_MIN = 2;
export const NAME_MAX = 60;
export const CITY_MAX = 120;
export const ADDRESS_MAX = 240;
export const COMMENT_MAX = 300;

/** Одно изменённое поле → новая форма; исходный объект остаётся как был. */
export function withField(form: CheckoutForm, field: CheckoutField, value: string): CheckoutForm {
  return { ...form, [field]: value };
}

/** Пустая форма — начальное состояние страницы оформления. */
export function emptyCheckoutForm(delivery: DeliveryMethod = 'pickup'): CheckoutForm {
  return { fullName: '', email: '', phone: '', delivery, city: '', address: '', comment: '' };
}

/**
 * Телефон приводится к виду +79991234567.
 * Разрешены цифры, пробелы, скобки, дефисы и ведущий «+»; код страны 7,
 * первой цифрой национального номера не может быть 0, 1 или 2.
 */
export function normalizePhone(raw: string): string | null {
  const value = raw.trim();
  if (!/^[+\d][\d\s()\-\u00A0]*$/.test(value)) {
    return null;
  }

  const digits = value.replace(/\D/g, '');
  let national: string;
  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    national = digits.slice(1);
  } else if (digits.length === 10) {
    national = digits;
  } else {
    return null;
  }

  return /^[3-9]\d{9}$/.test(national) ? `+7${national}` : null;
}

/**
 * Проверка адреса почты без ходов в сеть: локальная часть (можно с точками и
 * плюсом, но не на точку и не «точка-точка»), домен и буквенная зона.
 */
const EMAIL = /^[A-Za-z0-9_%+-]+(\.[A-Za-z0-9_%+-]+)*@([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function isEmailLike(raw: string): boolean {
  const value = raw.trim();
  return value.length <= 254 && EMAIL.test(value);
}

function checkLength(value: string, min: number, max: number): boolean {
  const length = value.trim().length;
  return length >= min && length <= max;
}

/** Проверка всей формы. Ключа в результате нет — значит поле заполнено корректно. */
export function validateCheckout(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (!checkLength(form.fullName, NAME_MIN, NAME_MAX)) {
    errors.fullName = `Укажите имя — от ${NAME_MIN} до ${NAME_MAX} символов`;
  }
  if (!isEmailLike(form.email)) {
    errors.email = 'Проверьте адрес электронной почты';
  }
  if (normalizePhone(form.phone) === null) {
    errors.phone = 'Телефон в формате +7 999 123-45-67';
  }
  if (form.delivery === 'delivery') {
    if (!checkLength(form.city, 2, CITY_MAX)) {
      errors.city = `Укажите город — от 2 до ${CITY_MAX} символов`;
    }
    if (!checkLength(form.address, 5, ADDRESS_MAX)) {
      errors.address = `Укажите адрес — от 5 до ${ADDRESS_MAX} символов`;
    }
  }
  if (form.comment.trim().length > COMMENT_MAX) {
    errors.comment = `Комментарий не длиннее ${COMMENT_MAX} символов`;
  }

  return errors;
}

/** Первое поле с ошибкой — его и показывают пользователю при отправке. */
export function firstInvalidField(errors: CheckoutErrors): CheckoutField | undefined {
  return CHECKOUT_FIELDS.find((field) => errors[field] !== undefined);
}

export function isCheckoutValid(form: CheckoutForm): boolean {
  return Object.keys(validateCheckout(form)).length === 0;
}

/**
 * Снимок покупателя для заказа.
 * У самовывоза город и адрес не сохраняются, пустой комментарий — это null.
 * Вызывается только после успешной проверки: телефон здесь уже обязателен.
 */
export function buildCustomer(form: CheckoutForm): OrderCustomer {
  const phone = normalizePhone(form.phone);
  if (phone === null) {
    throw new Error('Нельзя собирать заказ из некорректной формы');
  }

  const comment = form.comment.trim();
  return {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phone,
    delivery: form.delivery,
    city: form.delivery === 'delivery' ? form.city.trim() : null,
    address: form.delivery === 'delivery' ? form.address.trim() : null,
    comment: comment === '' ? null : comment,
  };
}
