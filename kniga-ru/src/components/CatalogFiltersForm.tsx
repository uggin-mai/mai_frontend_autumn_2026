import { DEFAULT_SORT, GENRES, normalizeSortKey, SORT_OPTIONS, type CatalogFilters } from '../domain/catalog';

interface CatalogFiltersProps {
  filters: CatalogFilters;
  found: number;
  total: number;
  onPatch: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
}

/**
 * Поиск, фильтры и сортировка каталога. Значения приходят из query-параметров
 * URL, а каждое изменение уходит обратно в URL - страница и кнопка «Назад»
 * восстанавливают тот же список.
 */
export function CatalogFiltersForm({ filters, found, total, onPatch, onReset }: CatalogFiltersProps) {
  const toggleGenre = (genre: string) => {
    const genres = filters.genres.includes(genre)
      ? filters.genres.filter((value) => value !== genre)
      : [...filters.genres, genre];
    onPatch({ genres });
  };

  const readNumber = (value: string): number | null => (value === '' ? null : Number(value));

  return (
    <form className="filters" onSubmit={(event) => { event.preventDefault(); }}>
      <div className="filters__search">
        <label className="field__label" htmlFor="catalog-query">
          Поиск по названию и автору
        </label>
        <input
          id="catalog-query"
          className="field"
          type="search"
          name="query"
          placeholder="Например: Булгаков"
          value={filters.query}
          onChange={(event) => { onPatch({ query: event.target.value }); }}
        />
      </div>

      <fieldset className="filters__group">
        <legend className="filters__legend">Жанр</legend>
        {GENRES.map((genre) => (
          <label className="check" key={genre}>
            <input
              type="checkbox"
              name={`genre-${genre}`}
              checked={filters.genres.includes(genre)}
              onChange={() => { toggleGenre(genre); }}
            />
            {genre}
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend className="filters__legend">Цена, ₽</legend>
        <div className="filters__price">
          <label className="field__label" htmlFor="price-min">
            от
          </label>
          <input
            id="price-min"
            className="field"
            type="number"
            name="priceFrom"
            min={0}
            inputMode="numeric"
            value={filters.priceMin ?? ''}
            onChange={(event) => { onPatch({ priceMin: readNumber(event.target.value) }); }}
          />
          <label className="field__label" htmlFor="price-max">
            до
          </label>
          <input
            id="price-max"
            className="field"
            type="number"
            name="priceTo"
            min={0}
            inputMode="numeric"
            value={filters.priceMax ?? ''}
            onChange={(event) => { onPatch({ priceMax: readNumber(event.target.value) }); }}
          />
        </div>
      </fieldset>

      <label className="check">
        <input
          type="checkbox"
          name="inStock"
          checked={filters.onlyInStock}
          onChange={(event) => { onPatch({ onlyInStock: event.target.checked }); }}
        />
        Только в наличии
      </label>

      <div className="filters__sort">
        <label className="field__label" htmlFor="catalog-sort">
          Сортировка
        </label>
        <select
          className="field"
          id="catalog-sort"
          name="sort"
          value={filters.sort}
          onChange={(event) => { onPatch({ sort: normalizeSortKey(event.target.value) ?? DEFAULT_SORT }); }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <p className="filters__count" aria-live="polite">
        Найдено {found} из {total}
      </p>

      <button className="button button--ghost" type="button" onClick={onReset}>
        Сбросить фильтры
      </button>
    </form>
  );
}
