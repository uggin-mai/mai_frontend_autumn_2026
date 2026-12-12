import { useLocation } from 'react-router-dom';

import { useDocumentTitle } from '../ui/useDocumentTitle';
import { EmptyState } from '../components/EmptyState';

/** Неизвестный маршрут. */
export function NotFoundPage() {
  const { pathname } = useLocation();
  useDocumentTitle('Страница не найдена');

  return (
    <EmptyState
      title="Такой страницы нет"
      text={
        <>
          Адрес <code>{pathname}</code> не относится ни к каталогу, ни к корзине, ни к заказам. Ничего не
          изменилось: переходы остаются внутренними для приложения.
        </>
      }
      link={{ to: '/', label: 'В каталог' }}
    />
  );
}
