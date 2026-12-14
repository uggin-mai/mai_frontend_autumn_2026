import { Link, useParams } from 'react-router-dom';

import { findOrder } from '../domain/orders';
import { formatRub } from '../domain/money';
import { useOrders } from '../state/ordersContext';
import { useDocumentTitle } from '../ui/useDocumentTitle';
import { formatDateTime } from '../ui/datetime';
import { EmptyState } from '../components/EmptyState';
import { TotalsSummary } from '../components/TotalsSummary';

const DELIVERY_LABEL: Record<'pickup' | 'delivery', string> = {
  pickup: 'Самовывоз из магазина',
  delivery: 'Доставка курьером',
};

/** Страница заказа: всё по снимку из истории, цены зафиксированы в момент покупки. */
export function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { orders } = useOrders();
  const order = findOrder(orders, id ?? '');

  useDocumentTitle(order === undefined ? 'Заказ не найден' : `Заказ №${order.number}`);

  if (order === undefined) {
    return (
      <EmptyState
        title="Такого заказа нет"
        text={
          <>
            Заказ <code>{id}</code> не найден в истории этого браузера. Заказы не удаляются, но хранятся
            локально: в другом браузере или после очистки сайта их не будет.
          </>
        }
        link={{ to: '/orders', label: 'К истории заказов' }}
      />
    );
  }

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Заказ №{order.number}</h1>
        <p className="page__lead">{formatDateTime(order.createdAt)}</p>
      </header>

      <p className="notice notice--success">
        Заказ сохранён. Оплата и доставка здесь не предусмотрены - обработаем заказ как-нибудь потом.
      </p>

      <div className="order__layout">
        <section className="order__lines">
          <h2>Состав заказа</h2>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Книга</th>
                <th scope="col">Штук</th>
                <th scope="col">Цена</th>
                <th scope="col">Сумма</th>
              </tr>
            </thead>
            <tbody>
              {order.lines.map((line) => (
                <tr key={`${line.title}-${line.author}`}>
                  <th scope="row">
                    {line.title}
                    <span className="table__muted">{line.author}</span>
                  </th>
                  <td>{line.quantity}</td>
                  <td>{formatRub(line.unitPrice)}</td>
                  <td>{formatRub(line.unitPrice * line.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="order__note">Указанные цены действительны на момент оформления заказа и не являются публичной офертой.</p>
        </section>

        <aside className="order__aside">
          <TotalsSummary totals={order} heading="Итог заказа" />

          <section className="order__customer">
            <h2>Покупатель</h2>
            <dl className="facts">
              <div>
                <dt>Имя</dt>
                <dd>{order.customer.fullName}</dd>
              </div>
              <div>
                <dt>Почта</dt>
                <dd>{order.customer.email}</dd>
              </div>
              <div>
                <dt>Телефон</dt>
                <dd>{order.customer.phone}</dd>
              </div>
              <div>
                <dt>Получение</dt>
                <dd>{DELIVERY_LABEL[order.customer.delivery]}</dd>
              </div>
              {order.customer.address !== null && (
                <div>
                  <dt>Адрес</dt>
                  <dd>
                    {order.customer.city}, {order.customer.address}
                  </dd>
                </div>
              )}
              {order.customer.comment !== null && (
                <div>
                  <dt>Комментарий</dt>
                  <dd>{order.customer.comment}</dd>
                </div>
              )}
            </dl>
          </section>

          <p className="order__id">Идентификатор заказа: <code>{order.id}</code></p>
          <p>
            <Link to="/orders">Все заказы</Link> · <Link to="/">Продолжить покупки</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
