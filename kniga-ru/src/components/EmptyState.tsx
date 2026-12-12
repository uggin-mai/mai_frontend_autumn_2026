import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  text: ReactNode;
  link: { to: string; label: string };
  /** У страниц, где заголовок уже есть, состояние получает заголовок второго уровня. */
  level?: 'h1' | 'h2';
}

/**
 * Отдельное состояние вместо пустого списка: пояснение и одна ссылка,
 * ведущая обратно в магазин.
 */
export function EmptyState({ title, text, link, level = 'h1' }: EmptyStateProps) {
  const heading =
    level === 'h1' ? <h1 className="empty__title">{title}</h1> : <h2 className="empty__title">{title}</h2>;

  return (
    <section className="empty">
      {heading}
      <div className="empty__text">{text}</div>
      <Link className="button" to={link.to}>
        {link.label}
      </Link>
    </section>
  );
}
