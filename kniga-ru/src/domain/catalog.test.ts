import { describe, expect, it } from 'vitest';

import {
  activeFilterCount,
  applyCatalogFilters,
  filterBooks,
  findBook,
  isDefaultFilters,
  matchesQuery,
  parseFilters,
  serializeFilters,
  sortBooks,
  type CatalogFilters,
} from './catalog';
import type { Book } from './types';

function book(overrides: Partial<Book> = {}): Book {
  return {
    id: 'book',
    title: 'Книга',
    author: 'Автор',
    description: 'Описание',
    price: 500,
    oldPrice: null,
    genres: ['Классика'],
    rating: 4,
    inStock: true,
    pages: 200,
    year: 2020,
    cover: '#000000',
    ...overrides,
  };
}

const onegin = book({ id: 'onegin', title: 'Евгений Онегин', author: 'Александр Пушкин', price: 520, rating: 4.6, year: 2019 });
const mumu = book({ id: 'mumu', title: 'Муму', author: 'Иван Тургенев', price: 260, rating: 4.2, year: 2016 });
const orwell = book({ id: '1984', title: '1984', author: 'Джордж Оруэлл', price: 520, rating: 4.7, year: 2022, genres: ['Фантастика'] });
const sapience = book({ id: 'sapiens', title: 'Sapiens', author: 'Юваль Ной Харари', price: 1290, rating: 4.7, year: 2023, genres: ['Нон-фикшн'], oldPrice: 1690 });
const catalog: Book[] = [onegin, mumu, orwell, sapience];

describe('parseFilters и serializeFilters', () => {
  it('пустой URL даёт фильтры по умолчанию', () => {
    const filters = parseFilters(new URLSearchParams(''));
    expect(filters).toEqual({ query: '', genres: [], priceMin: null, priceMax: null, onlyInStock: false, sort: 'title' });
    expect(isDefaultFilters(filters)).toBe(true);
    expect(activeFilterCount(filters)).toBe(0);
  });

  it('фильтры проходят через URL туда и обратно', () => {
    const filters: CatalogFilters = {
      query: 'пушкин',
      genres: ['Классика', 'Поэзия'],
      priceMin: 300,
      priceMax: 900,
      onlyInStock: true,
      sort: 'price-desc',
    };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
    expect(Object.fromEntries(serializeFilters(filters))).toEqual({
      q: 'пушкин',
      genres: 'Классика,Поэзия',
      priceFrom: '300',
      priceTo: '900',
      inStock: '1',
      sort: 'price-desc',
    });
  });

  it('неизвестный жанр и мусор в числах отбрасываются, повторы склеиваются', () => {
    const parsed = parseFilters(new URLSearchParams('genres=Классика,Классика,Магия&priceFrom=abc&priceTo=-5&sort=popularity'));
    expect(parsed.genres).toEqual(['Классика']);
    expect(parsed).toMatchObject({ priceMin: null, priceMax: null, sort: 'title' });
  });

  it('перевёрнутый диапазон разворачивается, а не показывает пустоту', () => {
    expect(parseFilters(new URLSearchParams('priceFrom=900&priceTo=300'))).toMatchObject({ priceMin: 900, priceMax: 900 });
  });

  it('счётчик активных условий считает группы, а не число галочек', () => {
    expect(activeFilterCount(parseFilters(new URLSearchParams('genres=Классика,Поэзия&inStock=1')))).toBe(2);
    expect(isDefaultFilters(parseFilters(new URLSearchParams('inStock=1')))).toBe(false);
  });
});

describe('поиск', () => {
  it('пустая строка оставляет весь каталог', () => {
    expect(catalog.filter((item) => matchesQuery(item, '   '))).toHaveLength(4);
  });

  it('ищет по названию и автору без учёта регистра и «ё»', () => {
    expect(catalog.filter((item) => matchesQuery(item, 'евгений онегИн'))).toEqual([onegin]);
    expect(catalog.filter((item) => matchesQuery(item, 'пушкин'))).toEqual([onegin]);
    expect(catalog.filter((item) => matchesQuery(item, 'тургенев'))).toEqual([mumu]);
  });
});

describe('filterBooks', () => {
  it('несколько жанров работают как ИЛИ', () => {
    const result = filterBooks(catalog, {
      query: '',
      genres: ['Фантастика', 'Нон-фикшн'],
      priceMin: null,
      priceMax: null,
      onlyInStock: false,
      sort: 'title',
    });
    expect(result.map((item) => item.id)).toEqual(['1984', 'sapiens']);
  });

  it('границы цены включительные', () => {
    const filters = { query: '', genres: [], priceMin: 520, priceMax: 520, onlyInStock: false, sort: 'title' } as const;
    expect(filterBooks(catalog, filters).map((item) => item.id).sort()).toEqual(['1984', 'onegin']);
  });
  it('«только в наличии» убирает отсутствующие книги', () => {
    const withStock = [...catalog, book({ id: 'gone', inStock: false })];
    const filters = { query: '', genres: [], priceMin: null, priceMax: null, onlyInStock: true, sort: 'title' } as const;
    expect(filterBooks(withStock, filters).map((item) => item.id)).not.toContain('gone');
  });
});

describe('sortBooks', () => {
  it('сортирует по цене вверх и вниз', () => {
    expect(sortBooks(catalog, 'price-asc').map((item) => item.price)).toEqual([260, 520, 520, 1290]);
    expect(sortBooks(catalog, 'price-desc').map((item) => item.price)).toEqual([1290, 520, 520, 260]);
  });

  it('при равных ценах порядок определяется названием, а не порядком в массиве', () => {
    const azbuka = book({ id: 'azbuka', title: 'Азбука', price: 500 });
    const bukvar = book({ id: 'bukvar', title: 'Букварь', price: 500 });
    expect(sortBooks([bukvar, azbuka], 'price-desc').map((item) => item.id)).toEqual(['azbuka', 'bukvar']);
    expect(sortBooks([azbuka, bukvar], 'price-asc').map((item) => item.id)).toEqual(['azbuka', 'bukvar']);
  });

  it('рейтинг и год — сверху вниз', () => {
    expect(sortBooks(catalog, 'rating').map((item) => item.rating)).toEqual([4.7, 4.7, 4.6, 4.2]);
    expect(sortBooks(catalog, 'year').map((item) => item.year)).toEqual([2023, 2022, 2019, 2016]);
  });

  it('не меняет исходный массив', () => {
    const before = catalog.map((item) => item.id);
    sortBooks(catalog, 'price-desc');
    expect(catalog.map((item) => item.id)).toEqual(before);
  });
});

describe('applyCatalogFilters', () => {
  it('фильтр и сортировка применяются вместе', () => {
    const result = applyCatalogFilters(catalog, {
      query: '',
      genres: ['Классика', 'Фантастика'],
      priceMin: 300,
      priceMax: null,
      onlyInStock: true,
      sort: 'price-asc',
    });
    expect(result.map((item) => item.id).sort()).toEqual(['1984', 'onegin']);
  });

  it('findBook по неизвестному id возвращает undefined', () => {
    expect(findBook(catalog, 'nope')?.id).toBeUndefined();
    expect(findBook(catalog, 'mumu')?.title).toBe('Муму');
  });
});
