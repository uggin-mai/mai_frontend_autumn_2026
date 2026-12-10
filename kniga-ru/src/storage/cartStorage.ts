import type { PersistedCart, PersistedCartLine } from '../domain/types';
import { isInteger, isRecord, isString } from './guards';
import { CART_KEY } from './keys';
import { readStored, writeStored } from './jsonStore';
import type { KeyValueStore } from './keyValueStore';

function parseLine(value: unknown): PersistedCartLine | null {
  if (!isRecord(value)) {
    return null;
  }
  const { productId, quantity } = value;
  if (!isString(productId) || productId.length === 0 || !isInteger(quantity, 1)) {
    return null;
  }
  return { productId, quantity };
}

/**
 * Форма корзины в хранилище — только идентификатор и количество.
 * Строки не по форме отбрасываются, повтор одной книги склеивается.
 */
export function parsePersistedCart(value: unknown): PersistedCart | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const byId = new Map<string, PersistedCartLine>();
  for (const item of value) {
    const line = parseLine(item);
    if (line !== null && !byId.has(line.productId)) {
      byId.set(line.productId, line);
    }
  }
  return [...byId.values()];
}

/** Битая запись читается как пустая корзина. */
export function loadCart(store: KeyValueStore): PersistedCart {
  return readStored(store, CART_KEY, parsePersistedCart) ?? [];
}

export function saveCart(store: KeyValueStore, cart: PersistedCart): void {
  writeStored(store, CART_KEY, cart);
}
