import { useDocumentTitle } from '../ui/useDocumentTitle';
import { EmptyState } from '../components/EmptyState';

/** Неизвестный маршрут. */
export function NotFoundPage() {
  useDocumentTitle('Страница не найдена');

  return (
    <EmptyState
      title="Такой страницы нет"
      text={
        <>
          Иди своей дорогой, сталкер.
        </>
      }
      link={{ to: '/', label: 'В каталог' }}
    />
  );
}
