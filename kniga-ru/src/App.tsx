import { Route, Routes } from 'react-router-dom';

import { CartProvider } from './state/cartProvider';
import { OrdersProvider } from './state/ordersProvider';
import { Layout } from './pages/Layout';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderPage } from './pages/OrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { NotFoundPage } from './pages/NotFoundPage';

/**
 * Маршруты магазина. Провайдеры корзины и заказов стоят над маршрутами:
 * шапка показывает число штук на всех страницах, заказ оформляется из
 * строк корзины и сразу попадает в историю.
 */
export function App() {
  return (
    <CartProvider>
      <OrdersProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order/:id" element={<OrderPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </OrdersProvider>
    </CartProvider>
  );
}
