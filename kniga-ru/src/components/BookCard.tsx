import { Link } from 'react-router-dom';

import { useCart } from '../state/cartContext';
import type { Book } from '../domain/types';
import { Cover } from './Cover';
import { Price } from './Price';
import { Rating } from './Rating';

/** Карточка книги в сетке каталога. */
export function BookCard({ book }: { book: Book }) {
  const { add, persisted } = useCart();
  const inCart = persisted.find((line) => line.productId === book.id);

  return (
    <article className="card">
      <Link className="card__cover" to={`/product/${book.id}`} aria-label={`Открыть «${book.title}»`}>
        <Cover book={book} />
      </Link>

      <p className="card__genres">{book.genres.join(' · ')}</p>
      <h2 className="card__title">
        <Link to={`/product/${book.id}`}>{book.title}</Link>
      </h2>
      <p className="card__author">{book.author}</p>
      <Rating value={book.rating} />
      <Price book={book} />

      {book.inStock ? (
        <>
          <button className="button" type="button" onClick={() => { add(book.id, 1); }}>
            В корзину
          </button>
          {inCart !== undefined && (
            <p className="card__note" aria-live="polite">
              В корзине: {inCart.quantity} шт.
            </p>
          )}
        </>
      ) : (
        <p className="card__unavailable">Нет в наличии</p>
      )}
    </article>
  );
}
