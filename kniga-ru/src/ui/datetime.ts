const dateTime = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** ISO-строка заказа в человекочитаемый вид: «1 декабря 2026 г., 12:00». */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'дата неизвестна';
  }
  return dateTime.format(date);
}
