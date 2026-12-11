import { createContext, useContext } from 'react';

import type { CartLine, CartTotals, PersistedCart } from '../domain/types';

export interface CartContext {
  /** Как лежит в localStorage: только идентификатор и количество. */
  persisted: PersistedCart;
  /** Строки, пересобранные от актуального каталога. */
  lines: CartLine[];
  totals: CartTotals;
  add: (productId: string, quantity: number) => void;
  changeQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const CartContext = createContext<CartContext | null>(null);

export function useCart(): CartContext {
  const cart = useContext(CartContext);
  if (cart === null) {
    throw new Error('useCart вызван вне CartProvider');
  }
  return cart;
}
