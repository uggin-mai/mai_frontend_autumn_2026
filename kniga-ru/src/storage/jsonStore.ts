import type { KeyValueStore } from './keyValueStore';

/**
 * Чтение JSON из хранилища.
 *
 * Битый JSON или значение чужой формы не роняют приложение: такое хранилище
 * считается пустым, а испорченную запись удаляем, чтобы она не мешала дальше.
 * `parse` возвращает null, когда форма не подходит.
 */
export function readStored<T>(store: KeyValueStore, key: string, parse: (value: unknown) => T | null): T | null {
  const raw = store.getItem(key);
  if (raw === null) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    store.removeItem(key);
    return null;
  }

  const value = parse(parsed);
  if (value === null) {
    store.removeItem(key);
    return null;
  }
  return value;
}

/** Запись JSON. Возвращает false, если браузер отказался писать (приватный режим, квота). */
export function writeStored(store: KeyValueStore, key: string, value: unknown): boolean {
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
