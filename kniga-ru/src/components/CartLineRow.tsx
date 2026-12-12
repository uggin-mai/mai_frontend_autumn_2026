import { Link } from 'react-router-dom';

import { lineTotal } from '../domain/cart';
import { formatRub, unitPrice } from '../domain/money';
import type { CartLine } from '../domain/types';
import { Cover } from './Cover';
import { QuantityField } from './QuantityField';

interface CartLineRowProps {
  line: CartLine;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}

/** Строка корзины: обложка, название, цена за штуку, количество, сумма строки, удаление. */
export function CartLineRow({ line, onQuantity, onRemove }: CartLineRowProps) {
  const { product } = line;
  const fieldId = `cart-quantity-${product.id}`;
  const outOfStock = !product.inStock;

  return (
    <li className={`cart__row${outOfStock ? ' cart__row--unavailable' : ''}`}>
      <Link className="cart__cover" to={`/product/${product.id}`} aria-label={`Открыть «${product.title}»`}>
        <Cover book={product} size="small" />
      </Link>

      <div className="cart__about">
        <p className="cart__title">
          <Link to={`/product/${product.id}`}>{product.title}</Link>
        </p>
        <p className="cart__author">{product.author}</p>
        {outOfStock && (
          <p className="cart__warning">
            Книги нет в наличии — удалите позицию, чтобы оформить заказ
          </p>
        )}
      </div>

      <p className="cart__unit">{formatRub(unitPrice(product))} за штуку</p>

      <div className="cart__quantity">
        <QuantityField
          id={fieldId}
          value={line.quantity}
          max={outOfStock ? line.quantity : undefined}
          onCommit={onQuantity}
        />
      </div>

      <p className="cart__subtotal">{formatRub(lineTotal(line))}</p>

      <button className="button button--ghost" type="button" onClick={onRemove} aria-label={`Удалить «${product.title}» из корзины`}>
        Удалить
      </button>
    </li>
  );
}
