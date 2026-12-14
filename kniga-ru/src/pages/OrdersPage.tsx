import { Link } from 'react-router-dom';

import { sortByNewest } from '../domain/orders';
import { formatRub } from '../domain/money';
import { useOrders } from '../state/ordersContext';
import { useDocumentTitle } from '../ui/useDocumentTitle';
import { formatDateTime } from '../ui/datetime';
import { EmptyState } from '../components/EmptyState';

/** История заказов этого браузера: свежие наверху, каждый - ссылкой на страницу заказа. */
export function OrdersPage() {
  const { orders } = useOrders();
  useDocumentTitle('История заказов');

  if (orders.length === 0) {
    return (
      <div className="page">
        <h1 className="page__title">История заказов</h1>
        <EmptyState
          level="h2"
          title="Заказов ещё не было"
          text="Здесь появятся заказы, оформленные в этом браузере: номер, дата, сумма и состав."
          link={{ to: '/', label: 'В каталог' }}
        />
      </div>
    );
  }

  const history = sortByNewest(orders);

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">История заказов</h1>
        <p className="page__lead">
          Заказов: {history.length}. История лежит только в этом браузере, заходите к нам почаще, чтобы точно её не потерять.
        </p>
      </header>

      <table className="table">
        <thead>
          <tr>
            <th scope="col">Номер</th>
            <th scope="col">Дата</th>
            <th scope="col">Позиций</th>
            <th scope="col">Штук</th>
            <th scope="col">Сумма</th>
            <th scope="col">Заказ</th>
          </tr>
        </thead>
        <tbody>
          {history.map((order) => (
            <tr key={order.id}>
              <th scope="row">№{order.number}</th>
              <td>{formatDateTime(order.createdAt)}</td>
              <td>{order.lines.length}</td>
              <td>{order.units}</td>
              <td>{formatRub(order.total)}</td>
              <td>
                <Link to={`/order/${order.id}`}>Открыть</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
