/**
 * Доменные типы приложения. Слой не знает ни про React, ни про хранилище:
 * здесь только данные и их инварианты.
 */

export interface Book {
  /** Стабильный идентификатор книги, используется в ссылках и корзине. */
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly description: string;
  /** Цена в рублях, целое число. */
  readonly price: number;
  /** Прежняя цена, если книга со скидкой; отдельного поля скидки нет. */
  readonly oldPrice: number | null;
  readonly genres: readonly string[];
  /** Рейтинг от 0 до 5 с шагом 0.1. */
  readonly rating: number;
  readonly inStock: boolean;
  readonly pages: number;
  /** Год издания. */
  readonly year: number;
  /** Локальный путь к обложке либо цвет-заглушка. */
  readonly cover: string;
}

/** Строка корзины так, как она лежит в localStorage: только идентификатор и количество. */
export interface PersistedCartLine {
  productId: string;
  quantity: number;
}

export type PersistedCart = PersistedCartLine[];

/** Строка корзины, пересчитанная по актуальному каталогу. */
export interface CartLine {
  product: Book;
  quantity: number;
}

export interface CartTotals {
  /** Суммарное число штук. */
  units: number;
  /** Число позиций. */
  positions: number;
  /** Сумма без скидки: по oldPrice там, где она есть. */
  gross: number;
  /** Сумма скидки по всем позициям. */
  discount: number;
  /** К оплате. */
  total: number;
  /** В корзине есть книга вне наличия. */
  hasOutOfStock: boolean;
}

export type DeliveryMethod = 'pickup' | 'delivery';

/** Снимок покупателя в заказе: контакты и способ получения. */
export interface OrderCustomer {
  fullName: string;
  email: string;
  /** Нормализованный телефон вида +79991234567. */
  phone: string;
  delivery: DeliveryMethod;
  /** Заполнены только для доставки. */
  city: string | null;
  address: string | null;
  comment: string | null;
}

/** Снимок позиции: цены и названия фиксируются в момент покупки. */
export interface OrderLine {
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  /** Локальный номер заказа, уникален в этом браузере. */
  number: number;
  /** ISO-строка момента создания. */
  createdAt: string;
  lines: OrderLine[];
  customer: OrderCustomer;
  units: number;
  gross: number;
  discount: number;
  total: number;
}
