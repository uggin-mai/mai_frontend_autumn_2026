import { describe, expect, it } from 'vitest';

import { createMemoryStore } from '../testing/memoryStore';
import { readStored, writeStored } from './jsonStore';
import type { KeyValueStore } from './keyValueStore';

interface Point {
  x: number;
}

/** Разбор формы: null означает «значение не по форме». */
function parsePoint(value: unknown): Point | null {
  if (typeof value === 'object' && value !== null && 'x' in value && typeof value.x === 'number') {
    return { x: value.x };
  }
  return null;
}

const KEY = 'polka.test';

describe('readStored', () => {
  it('пустое хранилище — это null', () => {
    expect(readStored(createMemoryStore(), KEY, parsePoint)).toBeNull();
  });

  it('читает значение правильной формы', () => {
    const store = createMemoryStore({ [KEY]: JSON.stringify({ x: 2 }) });
    expect(readStored(store, KEY, parsePoint)).toEqual({ x: 2 });
  });

  it('битый JSON не бросает исключение и удаляется из хранилища', () => {
    const store = createMemoryStore({ [KEY]: '{"x": 2' });
    expect(readStored(store, KEY, parsePoint)).toBeNull();
    expect(store.dump()[KEY]).toBeUndefined();
  });

  it('значение чужой формы тоже считается пустым', () => {
    const store = createMemoryStore({ [KEY]: '"не объект"' });
    expect(readStored(store, KEY, parsePoint)).toBeNull();
    expect(store.dump()[KEY]).toBeUndefined();
  });

  it('удаление записи не мешает записать её заново', () => {
    const store = createMemoryStore({ [KEY]: 'мусор' });
    readStored(store, KEY, parsePoint);
    writeStored(store, KEY, { x: 5 });
    expect(readStored(store, KEY, parsePoint)).toEqual({ x: 5 });
  });
});

describe('writeStored', () => {
  it('не падает при отказе браузера писать и не трогает старую запись', () => {
    const store = createMemoryStore({ [KEY]: JSON.stringify({ x: 1 }) });
    const readOnlyStore: KeyValueStore = {
      getItem(key) {
        return store.getItem(key);
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
      removeItem(key) {
        store.removeItem(key);
      },
    };

    expect(writeStored(readOnlyStore, KEY, { x: 2 })).toBe(false);
    expect(readStored(store, KEY, parsePoint)).toEqual({ x: 1 });
  });
});
