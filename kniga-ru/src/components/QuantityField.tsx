import { useEffect, useState } from 'react';

import { clampQuantity, MAX_QUANTITY, MIN_QUANTITY } from '../domain/cart';

interface QuantityFieldProps {
  id: string;
  value: number;
  onCommit: (quantity: number) => void;
  /** Верхняя граница: у снятой с продажи книги в корзине она не больше текущего количества. */
  max?: number;
  hint?: string;
}

/**
 * Количество с проверкой на месте: в поле можно набрать что угодно, а при
 * выходе из поля значение зажимается в допустимые границы.
 */
export function QuantityField({ id, value, onCommit, max = MAX_QUANTITY, hint }: QuantityFieldProps) {
  const [text, setText] = useState(() => String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  const commit = () => {
    const parsed = Number(text.replace(',', '.'));
    const wanted = Number.isFinite(parsed) ? clampQuantity(parsed) : MIN_QUANTITY;
    onCommit(wanted);
    // Показываем то количество, которое получилось: снятая с продажи книга
    // не примет увеличения, и поле должно вернуться к фактическому значению.
    setText(String(value));
  };

  return (
    <>
      <label className="field__label" htmlFor={id}>
        Количество
      </label>
      <input
        className="field field--quantity"
        id={id}
        type="number"
        inputMode="numeric"
        min={MIN_QUANTITY}
        max={max}
        step={1}
        value={text}
        aria-describedby={hint === undefined ? undefined : `${id}-hint`}
        onChange={(event) => { setText(event.target.value); }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            commit();
          }
        }}
      />
      {hint !== undefined && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </>
  );
}
