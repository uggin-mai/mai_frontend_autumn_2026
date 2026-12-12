import { Link } from 'react-router-dom';

import { outOfStockLines } from '../domain/cart';
import { useCart } from '../state/cartContext';
import { useDocumentTitle } from '../ui/useDocumentTitle';
import { CartLineRow } from '../components/CartLineRow';
import { EmptyState } from '../components/EmptyState';
import { TotalsSummary } from '../components/TotalsSummary';

/** Корзина: строки пересчитываются от актуальных цен каталога при каждом рендере. */
export function CartPage() {
  const { lines, totals, changeQuantity, remove } = useCart();
  useDocumentTitle('Корзина');

  if (lines.length === 0) {
    return (
      <div className="page">
        <h1 className="page__title">Корзина</h1>
        <EmptyState
          level="h2"
          title="В корзине пока пусто"
          text="Добавьте книгу из каталога — выбор останется в этом браузере, даже если закрыть вкладку."
          link={{ to: '/', label: 'В каталог' }}
        />
      </div>
    );
  }

  const unavailable = outOfStockLines(lines);

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Корзина</h1>
        <Link className="page__back" to="/">
          Продолжить покупки
        </Link>
      </header>

      {unavailable.length > 0 && (
        <p className="notice notice--warning" role="alert">
          Нет в наличии: {unavailable.map((line) => line.product.title).join(', ')}. Удалите эти позиции,
          чтобы оформить заказ.
        </p>
      )}

      <div className="cart__layout">
        <ul className="cart__rows">
          {lines.map((line) => (
            <CartLineRow
              key={line.product.id}
              line={line}
              onQuantity={(quantity) => { changeQuantity(line.product.id, quantity); }}
              onRemove={() => { remove(line.product.id); }}
            />
          ))}
        </ul>

        <div className="cart__aside">
          <TotalsSummary totals={totals} />
          {unavailable.length > 0 ? (
            <>
              <button className="button button--primary" type="button" disabled>
                Оформить заказ
              </button>
              <p className="cart__hint">
                Оформление недоступно: удалите позицию не в наличии, кнопка снова станет активной.
              </p>
            </>
          ) : (
            <Link className="button button--primary" to="/checkout">
              Оформить заказ
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
