import type { ReactNode } from 'react';

import {
  CHECKOUT_FIELDS,
  CITY_MAX,
  COMMENT_MAX,
  NAME_MAX,
  type CheckoutField,
  type CheckoutForm,
} from '../domain/checkout';
import { CHECKOUT_FIELD_IDS } from '../ui/checkoutFieldIds';

interface CheckoutFieldsProps {
  form: CheckoutForm;
  /** Показывать ошибку поля: после выхода из поля или после попытки отправить форму. */
  shown: (field: CheckoutField) => string | undefined;
  onChange: (field: CheckoutField, value: string) => void;
  onBlur: (field: CheckoutField) => void;
}

const DELIVERY_OPTIONS: readonly { key: 'pickup' | 'delivery'; id: string; label: string }[] = [
  { key: 'pickup', id: 'checkout-delivery-pickup', label: 'Самовывоз из магазина' },
  { key: 'delivery', id: 'checkout-delivery-courier', label: 'Доставка курьером' },
];

function describedBy(field: CheckoutField, error: string | undefined, hasHint: boolean): string | undefined {
  const id = CHECKOUT_FIELD_IDS[field];
  const ids = [error === undefined ? null : `${id}-error`, hasHint ? `${id}-hint` : null].filter(
    (value): value is string => value !== null,
  );
  return ids.length === 0 ? undefined : ids.join(' ');
}

function FieldRow({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <p className={`field-row${error === undefined ? '' : ' field-row--invalid'}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error === undefined && hint !== undefined && (
        <span className="field__hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error !== undefined && (
        <span className="field__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </p>
  );
}

/**
 * Поля покупателя. Подписи связаны с полями через htmlFor, сообщение об ошибке
 * связано через aria-describedby и озвучивается ролью alert, а не только цветом.
 */
export function CheckoutFields({ form, shown, onChange, onBlur }: CheckoutFieldsProps) {
  const input = (
    field: Exclude<CheckoutField, 'delivery'>,
    label: string,
    options: { type?: string; hint?: string; required?: boolean } = {},
  ) => {
    const id = CHECKOUT_FIELD_IDS[field];
    const error = shown(field);

    return (
      <FieldRow id={id} label={label} error={error} hint={options.hint}>
        <input
          className="field"
          id={id}
          name={field}
          type={options.type ?? 'text'}
          value={form[field]}
          required={options.required}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy(field, error, options.hint !== undefined)}
          onChange={(event) => {
            onChange(field, event.target.value);
          }}
          onBlur={() => {
            onBlur(field);
          }}
        />
      </FieldRow>
    );
  };

  const deliveryError = shown('delivery');
  const deliveryId = CHECKOUT_FIELD_IDS.delivery;
  const deliveryDescribedBy = deliveryError === undefined ? undefined : `${deliveryId}-error`;

  return (
    <div className="checkout__fields">
      {input('fullName', 'Имя и фамилия', { hint: `От 2 до ${NAME_MAX} символов`, required: true })}
      {input('email', 'Электронная почта', { type: 'email', required: true })}
      {input('phone', 'Телефон', {
        type: 'tel',
        hint: 'Российский номер, в заказе он лежит как +79991234567',
        required: true,
      })}

      <fieldset className="checkout__delivery">
        <legend className="field__label">Способ получения</legend>
        {DELIVERY_OPTIONS.map((option) => (
          <label className="check" key={option.key}>
            <input
              type="radio"
              id={option.id}
              name="delivery"
              value={option.key}
              checked={form.delivery === option.key}
              aria-invalid={deliveryError !== undefined}
              aria-describedby={deliveryDescribedBy}
              onChange={() => {
                onChange('delivery', option.key);
              }}
              onBlur={() => {
                onBlur('delivery');
              }}
            />
            {option.label}
          </label>
        ))}
        {deliveryError !== undefined && (
          <span className="field__error" id={`${deliveryId}-error`} role="alert">
            {deliveryError}
          </span>
        )}
      </fieldset>

      {form.delivery === 'delivery' && (
        <>
          {input('city', 'Город доставки', { hint: `Например: Москва, до ${CITY_MAX} символов`, required: true })}
          {input('address', 'Адрес: улица, дом, квартира', { required: true })}
        </>
      )}

      <FieldRow
        id={CHECKOUT_FIELD_IDS.comment}
        label="Комментарий к заказу"
        error={shown('comment')}
        hint={`Необязательно, до ${COMMENT_MAX} символов`}
      >
        <textarea
          className="field"
          id={CHECKOUT_FIELD_IDS.comment}
          name="comment"
          rows={3}
          maxLength={COMMENT_MAX}
          value={form.comment}
          aria-describedby={describedBy('comment', shown('comment'), true)}
          onChange={(event) => {
            onChange('comment', event.target.value);
          }}
          onBlur={() => {
            onBlur('comment');
          }}
        />
      </FieldRow>

      <p className="checkout__errors" hidden={!CHECKOUT_FIELDS.some((field) => shown(field) !== undefined)} role="alert">
        Проверьте отмеченные поля — заказ не отправится, пока есть ошибки
      </p>
    </div>
  );
}
