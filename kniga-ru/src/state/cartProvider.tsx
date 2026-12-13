/**
 * Состояние корзины: строки в памяти, та же форма — в localStorage.
 *
 * В хранилище лежат только идентификатор и количество, поэтому список строк
 * и итоги каждый раз пересобираются от актуального каталога доменными
 * функциями — в компоненте страницы арифметики нет.
 */

import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { addToCart, computeTotals, removeLine, setQuantity, toCartLines } from '../domain/cart';
import type { PersistedCart } from '../domain/types';
import { browserStorage } from '../storage/browserStorage';
import { loadCart, saveCart } from '../storage/cartStorage';
import { catalog } from '../storage/catalog';
import { CartContext } from './cartContext';

export function CartProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedCart>(() => loadCart(browserStorage));

  const apply = useCallback((next: PersistedCart) => {
    setPersisted(next);
    saveCart(browserStorage, next);
  }, []);

  const lines = useMemo(() => toCartLines(persisted, catalog), [persisted]);
  const totals = useMemo(() => computeTotals(lines), [lines]);

  const value = useMemo(
    () => ({
      persisted,
      lines,
      totals,
      add: (productId: string, quantity: number) => {
        apply(addToCart(persisted, productId, quantity, catalog));
      },
      changeQuantity: (productId: string, quantity: number) => {
        apply(setQuantity(persisted, productId, quantity, catalog));
      },
      remove: (productId: string) => {
        apply(removeLine(persisted, productId));
      },
      clear: () => {
        apply([]);
      },
    }),
    [apply, lines, persisted, totals],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
