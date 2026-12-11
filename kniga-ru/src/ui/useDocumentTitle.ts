import { useEffect } from 'react';

export const SITE_TITLE = 'kniga.ru';

/** Заголовок страницы: «Корзина — kniga.ru», пустая строка оставляет название магазина. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title === '' ? SITE_TITLE : `${title} — ${SITE_TITLE}`;
  }, [title]);
}
