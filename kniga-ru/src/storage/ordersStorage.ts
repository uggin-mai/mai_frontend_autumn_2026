import type { DeliveryMethod, Order, OrderCustomer, OrderLine } from '../domain/types';
import { isInteger, isIsoDateTime, isRecord, isString } from './guards';
import { ORDERS_KEY } from './keys';
import { readStored, writeStored } from './jsonStore';
import type { KeyValueStore } from './keyValueStore';

function parseDelivery(value: unknown): DeliveryMethod | null {
  if (value === 'pickup' || value === 'delivery') {
    return value;
  }
  return null;
}

const WRONG_TYPE = Symbol('wrong type');

/** Строка, null или отсутствующий ключ; чужой тип помечается, чтобы не спутать с null. */
function readStringOrNull(value: unknown): string | null | typeof WRONG_TYPE {
  if (value === null || value === undefined) {
    return null;
  }
  return isString(value) ? value : WRONG_TYPE;
}

function parseLine(value: unknown): OrderLine | null {
  if (!isRecord(value)) {
    return null;
  }
  const { title, author, unitPrice, quantity } = value;
  if (!isString(title) || title.length === 0 || !isString(author) || author.length === 0) {
    return null;
  }
  if (!isInteger(unitPrice, 0) || !isInteger(quantity, 1)) {
    return null;
  }
  return { title, author, unitPrice, quantity };
}

/**
 * Снимок покупателя. Способ получения и адрес связаны: у самовывоза адреса нет,
 * у доставки он обязан быть.
 */
function parseCustomer(value: unknown): OrderCustomer | null {
  if (!isRecord(value)) {
    return null;
  }
  const { fullName, email, phone, delivery, city, address, comment } = value;
  if (!(isString(fullName) && fullName.length > 0 && isString(email) && email.length > 0 && isString(phone))) {
    return null;
  }
  const method = parseDelivery(delivery);
  const parsedComment = readStringOrNull(comment);
  const parsedCity = readStringOrNull(city);
  const parsedAddress = readStringOrNull(address);
  if (
    method === null ||
    parsedComment === WRONG_TYPE ||
    parsedCity === WRONG_TYPE ||
    parsedAddress === WRONG_TYPE
  ) {
    return null;
  }

  if (method === 'delivery') {
    if (parsedCity === null || parsedCity.length === 0 || parsedAddress === null || parsedAddress.length === 0) {
      return null;
    }
    return {
      fullName,
      email,
      phone,
      delivery: method,
      city: parsedCity,
      address: parsedAddress,
      comment: parsedComment,
    };
  }
  if (parsedCity !== null || parsedAddress !== null) {
    return null;
  }
  return { fullName, email, phone, delivery: method, city: null, address: null, comment: parsedComment };
}

/** Заказ не по форме отбрасывается: показывать заказ без снимка цен нельзя. */
export function parseOrder(value: unknown): Order | null {
  if (!isRecord(value)) {
    return null;
  }
  const { id, number, createdAt, lines, customer, units, gross, discount, total } = value;
  if (!isString(id) || id.length === 0 || !isInteger(number, 1) || !isIsoDateTime(createdAt)) {
    return null;
  }
  if (!isInteger(units, 0) || !isInteger(gross, 0) || !isInteger(discount, 0) || !isInteger(total, 0)) {
    return null;
  }
  if (!Array.isArray(lines) || lines.length === 0) {
    return null;
  }

  const parsedLines: OrderLine[] = [];
  for (const item of lines) {
    const line = parseLine(item);
    if (line === null) {
      return null;
    }
    parsedLines.push(line);
  }

  const parsedCustomer = parseCustomer(customer);
  if (parsedCustomer === null) {
    return null;
  }

  return { id, number, createdAt, lines: parsedLines, customer: parsedCustomer, units, gross, discount, total };
}

function parseOrders(value: unknown): Order[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const byId = new Map<string, Order>();
  for (const item of value) {
    const order = parseOrder(item);
    if (order !== null && !byId.has(order.id)) {
      byId.set(order.id, order);
    }
  }
  return [...byId.values()];
}

/** История заказов этого браузера; битая запись читается как пустая история. */
export function loadOrders(store: KeyValueStore): Order[] {
  return readStored(store, ORDERS_KEY, parseOrders) ?? [];
}

export function saveOrders(store: KeyValueStore, orders: readonly Order[]): void {
  writeStored(store, ORDERS_KEY, orders);
}
