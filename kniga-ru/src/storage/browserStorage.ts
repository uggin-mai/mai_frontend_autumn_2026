import type { KeyValueStore } from './keyValueStore';

/**
 * Привязка к localStorage браузера.
 * Доступ ленивый и не падает: если браузер запрещает хранилище, приложение
 * работает без сохранения, а не белым экраном.
 */
export const browserStorage: KeyValueStore = {
  getItem: (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // хранилище недоступно — состояние останется только в памяти
    }
  },
  removeItem: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // нечего удалять
    }
  },
};
