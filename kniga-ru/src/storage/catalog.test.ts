import { describe, expect, it } from 'vitest';

import { GENRES } from '../domain/catalog';
import { catalog, parseBook, parseCatalog } from './catalog';

describe('каталог из src/data/books.json', () => {
  it('размер ассортимента в требуемых границах', () => {
    expect(catalog.length).toBeGreaterThanOrEqual(24);
    expect(catalog.length).toBeLessThanOrEqual(40);
  });

  it('жанров не меньше четырёх, авторов не меньше восьми', () => {
    const genres = new Set(catalog.flatMap((book) => book.genres));
    const authors = new Set(catalog.map((book) => book.author));
    expect(genres.size).toBeGreaterThanOrEqual(4);
    expect(authors.size).toBeGreaterThanOrEqual(8);
  });

  it('идентификаторы уникальны', () => {
    const ids = catalog.map((book) => book.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('каждый жанр взят из справочника', () => {
    for (const book of catalog) {
      for (const genre of book.genres) {
        expect(GENRES).toContain(genre);
      }
    }
  });

  it('в ассортименте есть и скидки, и отсутствующие книги, и разные годы с рейтингами', () => {
    expect(catalog.some((book) => book.oldPrice !== null)).toBe(true);
    expect(catalog.some((book) => !book.inStock)).toBe(true);
    expect(new Set(catalog.map((book) => book.year)).size).toBeGreaterThan(3);
    expect(new Set(catalog.map((book) => book.rating)).size).toBeGreaterThan(3);
  });

  it('обложки локальные: цвет или путь, внешних ссылок нет', () => {
    for (const book of catalog) {
      expect(book.cover).toMatch(/^(#[0-9a-fA-F]{3,8}|[/.])/);
    }
  });

  it('данные проходят проверку формы поштучно', () => {
    for (const book of catalog) {
      expect(parseBook(book)).toEqual(book);
    }
  });
});

describe('parseCatalog', () => {
  const valid = catalog[0];

  it('отказывает не-списку и пустому ассортименту', () => {
    expect(() => parseCatalog({})).toThrow(/списком/);
    expect(() => parseCatalog([])).toThrow(/пуст/);
  });

  it('отказывает записи без обязательных полей', () => {
    expect(() => parseCatalog([{ id: 'x', title: 'Без цены' }])).toThrow(/Некорректная запись/);
  });

  it('отказывает повторяющемуся идентификатору', () => {
    if (valid === undefined) {
      throw new Error('нет данных для проверки');
    }
    expect(() => parseCatalog([valid, valid])).toThrow(/Повторяющийся id/);
  });

  it('скидка обязана уменьшать цену', () => {
    if (valid === undefined) {
      throw new Error('нет данных для проверки');
    }
    expect(parseBook({ ...valid, oldPrice: valid.price - 10 })).toBeNull();
    expect(parseBook({ ...valid, oldPrice: valid.price })).toBeNull();
  });

  it('рейтинг только от 0 до 5 с шагом 0.1', () => {
    if (valid === undefined) {
      throw new Error('нет данных для проверки');
    }
    expect(parseBook({ ...valid, rating: 5.5 })).toBeNull();
    expect(parseBook({ ...valid, rating: 4.25 })).toBeNull();
    expect(parseBook({ ...valid, rating: 0 })).not.toBeNull();
  });
});
