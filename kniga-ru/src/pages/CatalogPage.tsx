import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import { applyCatalogFilters, parseFilters, serializeFilters, type CatalogFilters } from '../domain/catalog';
import { catalog } from '../storage/catalog';
import { useDocumentTitle } from '../ui/useDocumentTitle';
import { BookCard } from '../components/BookCard';
import { CatalogFiltersForm } from '../components/CatalogFiltersForm';
import { EmptyState } from '../components/EmptyState';

/**
 * Каталог. Поиск, фильтры и сортировка живут в query-параметрах: состояние
 * читается из URL при каждом рендере и пишется туда же, поэтому перезагрузка
 * страницы и кнопка «Назад» возвращают тот же список.
 */
export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  useDocumentTitle('Каталог');

  const filters = useMemo(() => parseFilters(params), [params]);
  const books = useMemo(() => applyCatalogFilters(catalog, filters), [filters]);

  const patch = (changes: Partial<CatalogFilters>) => {
    setParams(serializeFilters({ ...filters, ...changes }), { replace: true });
  };

  const reset = () => {
    setParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="catalog">
      <header className="catalog__head">
        <h1 className="page__title">Каталог</h1>
        <p className="page__lead">Книги из локального каталога: {catalog.length} позиций</p>
      </header>

      <div className="catalog__layout">
        <CatalogFiltersForm
          filters={filters}
          found={books.length}
          total={catalog.length}
          onPatch={patch}
          onReset={reset}
        />

        <section className="catalog__results" aria-label="Список книг">
          {books.length === 0 ? (
            <EmptyState
              level="h2"
              title="Под фильтры ничего не подошло"
              text="Попробуйте убрать жанр, расширить диапазон цены или снять ограничение по наличию."
              link={{ to: '/', label: 'Сбросить фильтры' }}
            />
          ) : (
            <ul className="grid">
              {books.map((book) => (
                <li className="grid__item" key={book.id}>
                  <BookCard book={book} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
