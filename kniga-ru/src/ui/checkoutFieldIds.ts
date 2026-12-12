import type { CheckoutField } from '../domain/checkout';

/**
 * Имена полей формы в разметке: на них ведут подписи и сообщения об ошибках,
 * по ним страница оформления находит элемент, чтобы поставить на него фокус.
 */
export const CHECKOUT_FIELD_IDS: Record<CheckoutField, string> = {
  fullName: 'checkout-full-name',
  email: 'checkout-email',
  phone: 'checkout-phone',
  delivery: 'checkout-delivery-pickup',
  city: 'checkout-city',
  address: 'checkout-address',
  comment: 'checkout-comment',
};

export function fieldId(field: CheckoutField): string {
  return CHECKOUT_FIELD_IDS[field];
}
