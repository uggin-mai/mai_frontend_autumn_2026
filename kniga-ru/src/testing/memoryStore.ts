import type { KeyValueStore } from '../storage/keyValueStore';

/** Хранилище на Map для тестов: ведёт себя как localStorage, но не зависит от браузера. */
export function createMemoryStore(initial: Readonly<Record<string, string>> = {}): KeyValueStore & {
  dump(): Record<string, string>;
} {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
    dump: () => Object.fromEntries(data.entries()),
  };
}
