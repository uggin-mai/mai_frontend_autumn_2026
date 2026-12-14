/**
 * Каталог: справочник жанров, фильтры, сортировка и их представление в URL.
 * Все функции чистые и не знают ни про React, ни про роутер.
 */

import type { Book } from './types';

/** Фиксированный справочник жанров. */
export const GENRES: readonly string[] = [
  'Классика',
  'Фантастика',
  'Детектив',
  'Нон-фикшн',
  'Поэзия',
  'Детская литература',
  'Исторический роман',
];

export type SortKey = 'title' | 'price-asc' | 'price-desc' | 'rating' | 'year';

export interface SortOption {
  key: SortKey;
  label: string;
}

export const SORT_OPTIONS: readonly SortOption[] = [
  { key: 'title', label: 'По названию' },
  { key: 'price-asc', label: 'Сначала дешёвые' },
  { key: 'price-desc', label: 'Сначала дорогие' },
  { key: 'rating', label: 'По рейтингу' },
  { key: 'year', label: 'Сначала новые' },
];

export const DEFAULT_SORT: SortKey = 'title';

export interface CatalogFilters {
  /** Строка поиска по названию и автору. */
  readonly query: string;
  /** Выбранные жанры, пустой список означает «любой». */
  readonly genres: readonly string[];
  /** Нижняя и верхняя границы цены, null - не задана. */
  readonly priceMin: number | null;
  readonly priceMax: number | null;
  readonly onlyInStock: boolean;
  readonly sort: SortKey;
}

const PARAM_QUERY = 'q';
const PARAM_GENRES = 'genres';
const PARAM_PRICE_FROM = 'priceFrom';
const PARAM_PRICE_TO = 'priceTo';
const PARAM_IN_STOCK = 'inStock';
const PARAM_SORT = 'sort';

/** Приводит строку к виду, пригодному для сравнения: регистр, пробелы, «ё». */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Строка из URL или из select → ключ сортировки, чужое значение - null. */
export function normalizeSortKey(value: string): SortKey | null {
  const match = SORT_OPTIONS.find((option) => option.key === value);
  return match === undefined ? null : match.key;
}

function parseNumberOrNull(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') {
    return null;
  }
  const value = Number(raw.replace(',', '.'));
  return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
}

function parseBoolean(raw: string | null): boolean {
  return raw !== null && raw !== '' && raw !== '0' && raw !== 'false';
}

/** Читает фильтры из query-параметров; значения по умолчанию отсутствуют в URL. */
export function parseFilters(params: URLSearchParams): CatalogFilters {
  const genres = (params.get(PARAM_GENRES) ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => GENRES.includes(value));
  const genreSet = [...new Set(genres)];

  const priceMin = parseNumberOrNull(params.get(PARAM_PRICE_FROM));
  const priceMaxRaw = parseNumberOrNull(params.get(PARAM_PRICE_TO));
  // Перевернутый диапазон не показывать пустым: нижняя граница становится верхней.
  const priceMax = priceMaxRaw !== null && priceMin !== null && priceMaxRaw < priceMin ? priceMin : priceMaxRaw;

  return {
    query: (params.get(PARAM_QUERY) ?? '').trim(),
    genres: genreSet,
    priceMin,
    priceMax,
    onlyInStock: parseBoolean(params.get(PARAM_IN_STOCK)),
    sort: normalizeSortKey(params.get(PARAM_SORT) ?? '') ?? DEFAULT_SORT,
  };
}

/** Собирает query-параметры: значения по умолчанию в URL не попадают. */
export function serializeFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query !== '') {
    params.set(PARAM_QUERY, filters.query);
  }
  if (filters.genres.length > 0) {
    params.set(PARAM_GENRES, filters.genres.join(','));
  }
  if (filters.priceMin !== null) {
    params.set(PARAM_PRICE_FROM, String(filters.priceMin));
  }
  if (filters.priceMax !== null) {
    params.set(PARAM_PRICE_TO, String(filters.priceMax));
  }
  if (filters.onlyInStock) {
    params.set(PARAM_IN_STOCK, '1');
  }
  if (filters.sort !== DEFAULT_SORT) {
    params.set(PARAM_SORT, filters.sort);
  }
  return params;
}

export function isDefaultFilters(filters: CatalogFilters): boolean {
  return serializeFilters(filters).size === 0;
}

/** Число активных условий - показывает ссылку «Сбросить фильтры» и её назначение. */
export function activeFilterCount(filters: CatalogFilters): number {
  return (
    (filters.query !== '' ? 1 : 0) +
    (filters.genres.length > 0 ? 1 : 0) +
    (filters.priceMin !== null || filters.priceMax !== null ? 1 : 0) +
    (filters.onlyInStock ? 1 : 0)
  );
}

export function matchesQuery(book: Book, query: string): boolean {
  const needle = normalizeText(query);
  if (needle === '') {
    return true;
  }
  return normalizeText(book.title).includes(needle) || normalizeText(book.author).includes(needle);
}

export function matchesGenres(book: Book, genres: readonly string[]): boolean {
  return genres.length === 0 || book.genres.some((genre) => genres.includes(genre));
}

export function matchesPrice(book: Book, priceMin: number | null, priceMax: number | null): boolean {
  if (priceMin !== null && book.price < priceMin) {
    return false;
  }
  return !(priceMax !== null && book.price > priceMax);
}

/** Фильтр без сортировки. */
export function filterBooks(books: readonly Book[], filters: CatalogFilters): Book[] {
  return books.filter(
    (book) =>
      matchesQuery(book, filters.query) &&
      matchesGenres(book, filters.genres) &&
      matchesPrice(book, filters.priceMin, filters.priceMax) &&
      (!filters.onlyInStock || book.inStock),
  );
}

function compareByTitle(a: Book, b: Book): number {
  return a.title.localeCompare(b.title, 'ru');
}

/** Стабильная сортировка: ничьи разрешаются по названию, чтобы порядок не зависел от угадывания. */
export function sortBooks(books: readonly Book[], sort: SortKey): Book[] {
  const compare = (a: Book, b: Book): number => {
    switch (sort) {
      case 'price-asc':
        return a.price - b.price || compareByTitle(a, b);
      case 'price-desc':
        return b.price - a.price || compareByTitle(a, b);
      case 'rating':
        return b.rating - a.rating || compareByTitle(a, b);
      case 'year':
        return b.year - a.year || compareByTitle(a, b);
      case 'title':
        return compareByTitle(a, b);
    }
  };
  return [...books].sort(compare);
}

/** Основной сценарий каталога: фильтр и сортировка одним вызовом. */
export function applyCatalogFilters(books: readonly Book[], filters: CatalogFilters): Book[] {
  return sortBooks(filterBooks(books, filters), filters.sort);
}

export function findBook(books: readonly Book[], id: string): Book | undefined {
  return books.find((book) => book.id === id);
}
