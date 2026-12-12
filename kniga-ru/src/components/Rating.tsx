const stars = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Рейтинг одной строкой: звёздочки скрыты от скринридера, есть текстовое имя. */
export function Rating({ value }: { value: number }) {
  const label = `Рейтинг ${stars.format(value)} из 5`;

  return (
    <span className="rating" role="img" aria-label={label} title={label}>
      <span aria-hidden="true">{'★'.repeat(Math.round(value))}{'☆'.repeat(5 - Math.round(value))}</span>
      <span className="rating__value">{stars.format(value)}</span>
    </span>
  );
}
