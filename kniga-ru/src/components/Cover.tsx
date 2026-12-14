import type { Book } from '../domain/types';

/**
 * Обложка: локальная картинка либо цвет-заглушка из каталога с первой буквой
 * названия. Для заглушки обложка - украшение, поэтому скрыта от скринридера,
 * а название и автор стоят рядом текстом.
 */
export function Cover({ book, size = 'medium' }: { book: Book; size?: 'small' | 'medium' | 'large' }) {
  const isColor = book.cover.startsWith('#');

  if (!isColor) {
    return (
      <span className={`cover cover--${size}`}>
        <img className="cover__image" src={book.cover} alt="" />
      </span>
    );
  }

  return (
    <span className={`cover cover--${size} cover--placeholder`} style={{ backgroundColor: book.cover }} aria-hidden="true">
      {book.title.slice(0, 1)}
    </span>
  );
}
