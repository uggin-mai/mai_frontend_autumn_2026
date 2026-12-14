import { discountPercent, formatRub, listPrice, unitPrice } from '../domain/money';
import type { Book } from '../domain/types';

/**
 * Цена: текущая, а при скидке - прежняя цена и размер скидки в процентах.
 * Скидка нигде не хранится, она считается из oldPrice и price здесь же.
 */
export function Price({ book, size = 'medium' }: { book: Book; size?: 'medium' | 'large' }) {
  const percent = discountPercent(book);

  return (
    <p className={`price price--${size}`}>
      <span className="price__current">{formatRub(unitPrice(book))}</span>
      {percent !== null && (
        <>
          <s className="price__old">
            <span className="visually-hidden">Без скидки </span>
            {formatRub(listPrice(book))}
          </s>
          <span className="price__discount">−{percent}%</span>
        </>
      )}
    </p>
  );
}
