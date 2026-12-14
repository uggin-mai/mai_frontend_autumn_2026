import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

import { useCart } from '../state/cartContext';
import { SITE_TITLE } from '../ui/useDocumentTitle';

/** Общий каркас: шапка с корзиной и историей, содержимое страницы, подвал. */
export function Layout() {
  const { totals } = useCart();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="layout">
      <header className="header">
        <Link className="header__brand" to="/">
          {SITE_TITLE}
        </Link>
        <nav className="nav" aria-label="Разделы магазина">
          <NavLink className="nav__link" to="/">
            Каталог
          </NavLink>
          <NavLink className="nav__link" to="/orders">
            Заказы
          </NavLink>
          <NavLink className="nav__link nav__cart" to="/cart">
            Корзина
            <span className="badge" aria-label={`В корзине ${totals.units} штук`}>
              {totals.units}
            </span>
          </NavLink>
        </nav>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        Не нашли что хотели или остались вопросы? Пишите нам на почту и в наши соцсети, обязательно ответим (нет).
      </footer>
    </div>
  );
}
