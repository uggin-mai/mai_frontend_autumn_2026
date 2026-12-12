import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { QUANTITY_CHOICES } from '../domain/cart';
import { findBook } from '../domain/catalog';
import { catalog } from '../storage/catalog';
import { useCart } from '../state/cartContext';
import { useDocumentTitle } from '../ui/useDocumentTitle';
import { Cover } from '../components/Cover';
import { EmptyState } from '../components/EmptyState';
import { Price } from '../components/Price';
import { Rating } from '../components/Rating';

/** Страница книги: все поля каталога, выбор количества и добавление в корзину. */
export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const book = findBook(catalog, id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { add } = useCart();

  useDocumentTitle(book === undefined ? 'Книга не найдена' : book.title);

  if (book === undefined) {
    return (
      <EmptyState
        title="Такой книги нет"
        text={
          <>
            Адрес <code>/product/{id}</code> не соответствует ни одной позиции каталога — возможно, книгу
            сняли с продажи или в ссылке опечатка.
          </>
        }
        link={{ to: '/', label: 'В каталог' }}
      />
    );
  }

  return (
    <article className="product">
      <nav className="breadcrumbs">
        <Link to="/">Каталог</Link>
        <span aria-hidden="true">/</span>
        <span>{book.title}</span>
      </nav>

      <div className="product__cover">
        <Cover book={book} size="large" />
      </div>

      <div className="product__body">
        <h1 className="product__title">{book.title}</h1>
        <p className="product__author">{book.author}</p>
        <Rating value={book.rating} />

        <ul className="product__genres">
          {book.genres.map((genre) => (
            <li key={genre}>
              <Link to={{ pathname: '/', search: `?genres=${encodeURIComponent(genre)}` }}>{genre}</Link>
            </li>
          ))}
        </ul>

        <Price book={book} size="large" />
        <p className="product__description">{book.description}</p>

        <dl className="product__facts">
          <div>
            <dt>Жанры</dt>
            <dd>{book.genres.join(', ')}</dd>
          </div>
          <div>
            <dt>Страниц</dt>
            <dd>{book.pages}</dd>
          </div>
          <div>
            <dt>Год издания</dt>
            <dd>{book.year}</dd>
          </div>
          <div>
            <dt>Наличие</dt>
            <dd>{book.inStock ? 'В наличии' : 'Нет в наличии'}</dd>
          </div>
        </dl>

        {book.inStock ? (
          <div className="product__order">
            <label className="field__label" htmlFor="product-quantity">
              Количество
            </label>
            <select
              className="field"
              id="product-quantity"
              value={quantity}
              onChange={(event) => {
                setQuantity(Number(event.target.value));
                setAdded(false);
              }}
            >
              {QUANTITY_CHOICES.map((choice) => (
                <option key={choice} value={choice}>
                  {choice}
                </option>
              ))}
            </select>

            <button
              className="button button--primary"
              type="button"
              onClick={() => {
                add(book.id, quantity);
                setAdded(true);
              }}
            >
              Добавить в корзину
            </button>

            {added && (
              <p className="product__added" role="status">
                Добавлено в корзину.{' '}
                <Link to="/cart">Перейти к корзине</Link>
              </p>
            )}
          </div>
        ) : (
          <p className="product__unavailable" role="note">
            Книги нет в наличии: добавить в корзину нельзя. Появится на складе — страница обновится вместе с
            каталогом.
          </p>
        )}
      </div>
    </article>
  );
}
