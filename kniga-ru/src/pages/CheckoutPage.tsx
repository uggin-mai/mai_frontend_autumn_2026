import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { canCheckout } from '../domain/cart';
import { formatRub, unitPrice } from '../domain/money';
import {
  buildCustomer,
  emptyCheckoutForm,
  firstInvalidField,
  validateCheckout,
  withField,
  type CheckoutField,
  type CheckoutForm,
} from '../domain/checkout';
import { useCart } from '../state/cartContext';
import { useOrders } from '../state/ordersContext';
import { useDocumentTitle } from '../ui/useDocumentTitle';
import { CheckoutFields } from '../components/CheckoutFields';
import { fieldId } from '../ui/checkoutFieldIds';
import { EmptyState } from '../components/EmptyState';
import { TotalsSummary } from '../components/TotalsSummary';

/**
 * Оформление. Ошибки показываются после выхода из поля и после попытки
 * отправить форму - этот режим один для всей формы.
 */
export function CheckoutPage() {
  const { lines, totals, clear } = useCart();
  const { place } = useOrders();
  const navigate = useNavigate();

  const [form, setForm] = useState<CheckoutForm>(emptyCheckoutForm);
  const [touched, setTouched] = useState<readonly CheckoutField[]>([]);
  const [attempted, setAttempted] = useState(false);

  useDocumentTitle('Оформление заказа');

  if (lines.length === 0) {
    return (
      <EmptyState
        title="Оформлять нечего"
        text="Корзина пуста: сначала добавьте книгу в каталоге, потом вернитесь сюда."
        link={{ to: '/', label: 'В каталог' }}
      />
    );
  }

  const errors = validateCheckout(form);
  const complete = canCheckout(lines);

  const shown = (field: CheckoutField) => (attempted || touched.includes(field) ? errors[field] : undefined);

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttempted(true);

    const invalid = firstInvalidField(errors);
    if (!complete || invalid !== undefined) {
      if (invalid !== undefined) {
        document.getElementById(fieldId(invalid))?.focus();
      }
      return;
    }

    const order = place({ lines, customer: buildCustomer(form) });
    clear();
    void navigate(`/order/${order.id}`);
  };

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Оформление заказа</h1>
        <Link className="page__back" to="/cart">
          Вернуться в корзину
        </Link>
      </header>

      {!complete && (
        <p className="notice notice--warning" role="alert">
          В корзине есть книги не в наличии - удалите их, чтобы кнопка подтверждения стала доступной.
        </p>
      )}

      <div className="checkout__layout">
        <form className="checkout__form" onSubmit={submit} noValidate>
          <CheckoutFields
            form={form}
            shown={shown}
            onChange={(field, value) => { setForm((current) => withField(current, field, value)); }}
            onBlur={(field) => { setTouched((current) => (current.includes(field) ? current : [...current, field])); }}
          />

          <button className="button button--primary" type="submit" disabled={!complete}>
            Подтвердить заказ
          </button>
          <p className="checkout__hint">
            После подтверждения заказ появится в истории и сохранится в этом браузере. Страницу оплаты отжали коммунисты.
          </p>
        </form>

        <aside className="checkout__aside">
          <h2 className="checkout__aside-title">Ваш заказ</h2>
          <ul className="checkout__lines">
            {lines.map((line) => (
              <li key={line.product.id}>
                <span>{line.product.title}</span>
                <span>
                  {line.quantity} × {formatRub(unitPrice(line.product))}
                </span>
              </li>
            ))}
          </ul>
          <TotalsSummary totals={totals} heading="К оплате" />
        </aside>
      </div>
    </div>
  );
}
