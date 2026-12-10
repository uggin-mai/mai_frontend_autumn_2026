/**
 * Минимальный интерфейс хранилища «ключ → строка».
 * localStorage подходит под него, а тесты подставляют память в Map.
 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
