import { formatRub } from '../domain/money';

export interface TotalsLike {
  units: number;
  gross: number;
  discount: number;
  total: number;
}

/**
 * Итоги: штуки, сумма без скидки, скидка и сумма к оплате. Одна и та же
 * таблица для корзины и для сохранённого заказа - арифметика не копируется.
 */
export function TotalsSummary({ totals, heading = 'Итог' }: { totals: TotalsLike; heading?: string }) {
  return (
    <section className="summary">
      <h2 className="summary__title">{heading}</h2>
      <dl className="summary__rows">
        <div className="summary__row">
          <dt>Количество</dt>
          <dd>{totals.units}</dd>
        </div>
        <div className="summary__row">
          <dt>Сумма без скидки</dt>
          <dd>{formatRub(totals.gross)}</dd>
        </div>
        <div className="summary__row">
          <dt>Скидка</dt>
          <dd>{totals.discount === 0 ? '-' : `−${formatRub(totals.discount)}`}</dd>
        </div>
        <div className="summary__row summary__row--total">
          <dt>К оплате</dt>
          <dd>{formatRub(totals.total)}</dd>
        </div>
      </dl>
    </section>
  );
}
