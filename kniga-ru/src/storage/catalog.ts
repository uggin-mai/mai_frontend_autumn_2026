import booksJson from '../data/books.json';
import type { Book } from '../domain/types';
import { isRecord, isString, isBoolean, isInteger, isNumber, isStringArray } from './guards';

/**
 * Проверка формы одной книги из JSON. Возвращает готовый объект каталога,
 * а не приведённый входной: поле за полем, чтобы опечатка в данных стала ошибкой сборки.
 */
export function parseBook(value: unknown): Book | null {
  if (!isRecord(value)) {
    return null;
  }
  const { id, title, author, description, price, oldPrice, genres, rating, inStock, pages, year, cover } = value;

  if (!(isString(id) && id.length > 0 && isString(title) && title.length > 0 && isString(author) && author.length > 0)) {
    return null;
  }
  if (!isString(description) || !isBoolean(inStock) || !isString(cover)) {
    return null;
  }
  if (!isInteger(price, 1) || !isInteger(pages, 1) || !isInteger(year, 1000, 2100)) {
    return null;
  }
  if (!isStringArray(genres) || genres.length === 0 || genres.some((genre) => genre.length === 0)) {
    return null;
  }
  if (!isNumber(rating) || rating < 0 || rating > 5 || Math.abs(rating * 10 - Math.round(rating * 10)) > 1e-9) {
    return null;
  }
  if (oldPrice !== null && !isInteger(oldPrice, 1)) {
    return null;
  }
  if (oldPrice !== null && oldPrice <= price) {
    return null;
  }

  return { id, title, author, description, price, oldPrice, genres, rating, inStock, pages, year, cover };
}

/** Каталог целиком: битая позиция считается ошибкой данных, а не молча пропускается. */
export function parseCatalog(source: unknown): Book[] {
  if (!Array.isArray(source)) {
    throw new Error('Каталог должен быть списком книг');
  }

  const books: Book[] = [];
  const seen = new Set<string>();
  for (const item of source) {
    const book = parseBook(item);
    if (book === null) {
      const id = isRecord(item) && isString(item.id) ? item.id : 'без идентификатора';
      throw new Error(`Некорректная запись каталога: ${id}`);
    }
    if (seen.has(book.id)) {
      throw new Error(`Повторяющийся id в каталоге: ${book.id}`);
    }
    seen.add(book.id);
    books.push(book);
  }

  if (books.length === 0) {
    throw new Error('Каталог пуст');
  }
  return books;
}

const source: unknown = booksJson;

/** Каталог приложения. Неизменяемый: отдельное хранилище для товаров не нужен. */
export const catalog: readonly Book[] = parseCatalog(source);
