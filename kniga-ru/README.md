# kniga.ru

Проект книжного магазина без серверной части: каталог, карточки книг, корзина, оформление заказа и история заказов работают в браузере. 

Каталог лежит в самом проекте, а корзина и заказы в `localStorage` используемого браузера. Оплаты, доставки и уведомлений нет.

## Установка и запуск

Нужен Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5178
```

Другие команды:

```bash
npm run build      # tsc -b + vite build, сборка в dist/
npm run preview    # собрать и раздать dist/
npm run lint       # eslint .
npm run typecheck  # tsc -b
npm test           # vitest run, тесты на логику
```

## Маршруты

| Маршрут | Страница |
| --- | --- |
| `/` | каталог: поиск, фильтры, сортировка |
| `/product/:id` | карточка книги |
| `/cart` | корзина |
| `/checkout` | оформление заказа |
| `/order/:id` | состав оформленного заказа |
| `/orders` | история заказов этого браузера |

Параметры поиска по каталогу хранятся в query: `?q=Оруэлл&genres=Фантастика,Классика&priceFrom=300&priceTo=900&inStock=1&sort=price-asc`, поэтому обновлённая страница и кнопка «Назад» возвращают тот же список. 

Ключи сортировки:
`title` (по умолчанию), `price-asc`, `price-desc`, `rating`, `year`.

## Хранение данных

* Каталог - `src/data/books.json`
* Ключи `localStorage` - `src/storage/keys.ts`: `polka.cart` и `polka.orders`.
* Сброс состояния: `localStorage.removeItem('polka.cart'); localStorage.removeItem('polka.orders')`.

### Основные компоненты

1. `src/domain/` - типы и чистые функции: фильтры и сортировка каталога (`catalog.ts`),
   корзина и итоги (`cart.ts`), деньги и скидка (`money.ts`), валидация формы и сборка
   покупателя (`checkout.ts`), сборка заказа и порядок истории (`orders.ts`). Без React.
2. `src/storage/` - загрузка каталога с проверкой формы (`catalog.ts`, `guards.ts`),
   безопасное чтение и запись JSON (`jsonStore.ts`, `cartStorage.ts`, `ordersStorage.ts`).
   Битый или чужеродный JSON в `localStorage` не роняет приложение - хранилище считается пустым.
3. Экраны - `src/pages/`, `src/components/`, `src/ui/` и провайдеры `src/state/`.
   В этих компонентах нет никаких вычислений, экран вызывает доменные функции через провайдеры.

`any` и приведений вида `as Тип` в коде нет: `JSON.parse` даёт `unknown`, `parseBook` в
`src/storage/catalog.ts` собирает объект `Book` поле за полем после проверок из
`src/storage/guards.ts`, а `readStored` (`jsonStore.ts`) возвращает `null`. `as const` встречается только в тестах, чтобы
подписывать literal-типы (`grep -rnE "as [A-Za-z<{[]" src`).

### Хранимая форма

```ts
// корзина
type PersistedCart = { productId: string; quantity: number }[];

// заказ: набор позиций из каталога и данные покупателя, id уникален в этом браузере, ISOшная дата
type Order = {
  id: string; number: number; createdAt: string;
  lines: { title: string; author: string; unitPrice: number; quantity: number }[];
  customer: { fullName: string; email: string; phone: string; delivery: 'pickup' | 'delivery';
              city: string | null; address: string | null; comment: string | null };
  units: number; gross: number; discount: number; total: number;
};
```

Цены в заказе - копия на момент покупки: правка `books.json` их не меняет. Итоги в корзине пересчитываются от актуальных цен каталога.

## Доступность и вёрстка

Подписи полей связаны с полями через `htmlFor`, сообщения об ошибках - через `aria-describedby`
и роль `alert`, поле с ошибкой получает `aria-invalid`, при отправке фокус переходит на первое
незаполненное поле. У кнопок без текста (обложка, удаление строки) есть `aria-label`.
Фильтры, поиск и оформление проходятся с клавиатуры, у фокуса есть видимая обводка.
Заголовок документа меняется на каждой странице. Разметка читается на 360px (одна колонка)
и на 1280px и шире (фильтры слева, сетка карточек справа).

## QoL

* Breadcrumbs на странице книги с сохранением фильтров каталога в ссылке на жанр.
* «В корзину» на карточке увеличивает уже лежащую позицию, а не создаёт дубль строки.
* Сводка «Ваш заказ» на оформлении и на странице заказа: позиции, сумма без скидки, скидка, к оплате.
* Явный номер заказа (`№1`, `№2`) рядом с идентификатором: ссылка и заголовок страницы по номеру.
* Прокрутка вверх при переходе между маршрутами, `prefers-reduced-motion` без анимаций.
* 90 тестов на логику: фильтры и разбор query-параметров, корзина и итоги со скидкой,
  валидация формы и нормализация телефона, сборка заказа, разбор битого JSON и восстановление
  корзины и заказов из хранилища.

## Стек

React 19, TypeScript 5.9 (`strict` +`noUncheckedIndexedAccess` + `noUnusedLocals`),
React Router 7, Vite 7, Vitest 3, ESLint 9 (`typescript-eslint` +
`react-hooks`/`react-refresh`), стили без сторонних библиотек.

## Как здесь помог ИИ

Пользовался локальным Qwen-3.8-Flash-Next для:
1. Создания основы проекта и шаблонов
2. Написания тестов
3. Выбора подборки книг
4. Дальнейшей доработки проекта (см. features в коммитах)
