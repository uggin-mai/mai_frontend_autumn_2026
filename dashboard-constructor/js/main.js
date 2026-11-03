// точка входа: тулбар, тема, рендер доски, модалка добавления виджета, сброс

import { store, uid } from './store.js';
import { el, button } from './dom.js';
import { WIDGET_TYPES } from './widgets/registry.js';
import { buildCard } from './widgets/chrome.js';
import { attachBoardDnd } from './dnd.js';
import { openModal, confirmDialog } from './ui/modal.js';
import { toast } from './ui/toast.js';
import { icon, hydrateIcons, preloadIcons } from './ui/icons.js';

const board = document.getElementById('board');
const emptyState = document.getElementById('empty-state');
const countEl = document.getElementById('widget-count');

// ---------- Тема ----------
function applyTheme() {
  const theme = store.get().theme;
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById('btn-theme');
  btn.replaceChildren(icon(theme === 'dark' ? 'sun' : 'moon', 18));
  btn.setAttribute('aria-pressed', String(theme === 'dark'));
  btn.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
}

document.getElementById('btn-theme').addEventListener('click', () => {
  store.setTheme(store.get().theme === 'dark' ? 'light' : 'dark');
});

// ---------- Добавление виджета ----------
function openAddModal() {
  const m = openModal({ title: 'Новый виджет' });

  let selected = 'note';
  const grid = el('div', 'type-grid');
  grid.setAttribute('role', 'radiogroup');
  grid.setAttribute('aria-label', 'Тип виджета');

  Object.entries(WIDGET_TYPES).forEach(([type, def]) => {
    const card = button('type-card', null);
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', String(type === selected));
    card.append(
      (() => { const ic = el('span', 'type-card__icon'); ic.appendChild(icon(def.icon, 24)); return ic; })(),
      (() => {
        const box = el('span');
        box.append(el('span', 'type-card__name', def.name), el('br'), el('span', 'type-card__desc', def.desc));
        return box;
      })(),
    );
    card.addEventListener('click', () => {
      selected = type;
      grid.querySelectorAll('.type-card').forEach((c) => c.setAttribute('aria-checked', 'false'));
      card.setAttribute('aria-checked', 'true');
    });
    grid.appendChild(card);
  });

  const field = el('label', 'field');
  const label = el('span', 'field__label', 'Заголовок виджета');
  const titleInput = el('input', 'field__input');
  titleInput.placeholder = 'Например: Мои показатели';
  titleInput.setAttribute('aria-label', 'Заголовок виджета');
  const err = el('p', 'field__error', 'Заголовок не может быть пустым.');
  field.append(label, titleInput, err);

  m.body.append(grid, field);

  const cancel = button('btn btn--ghost', 'Отмена');
  const add = button('btn btn--primary', 'Добавить');
  m.footer.append(cancel, add);
  cancel.addEventListener('click', () => m.close());

  function submit() {
    const title = titleInput.value.trim();
    if (!title) {
      err.classList.add('show');
      titleInput.setAttribute('aria-invalid', 'true');
      titleInput.focus();
      return;
    }
    const def = WIDGET_TYPES[selected];
    store.addWidget({
      id: uid(),
      type: selected,
      title,
      collapsed: false,
      data: def.initialData(),
    });
    m.close();
    toast('Виджет добавлен');
  }

  add.addEventListener('click', submit);
  titleInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  titleInput.addEventListener('input', () => {
    err.classList.remove('show');
    titleInput.removeAttribute('aria-invalid');
  });
  titleInput.setAttribute('data-autofocus', '');
  titleInput.focus();
}

document.getElementById('btn-add').addEventListener('click', openAddModal);
document.getElementById('btn-add-empty').addEventListener('click', openAddModal);

// ---------- Сброс ----------
document.getElementById('btn-reset').addEventListener('click', async () => {
  if (!store.get().widgets.length) { toast('Дашборд уже пуст'); return; }
  const ok = await confirmDialog('Удалить все виджеты? Это действие нельзя отменить.', {
    confirmLabel: 'Сбросить всё',
    danger: true,
  });
  if (ok) {
    store.reset();
    toast('Сброс выполнен');
  }
});

// ---------- Drag-and-drop доски ----------
attachBoardDnd(board, (ids) => {
  store.reorder(ids);
  updateCount();
});

// ---------- Рендер ----------
function buildWidget(w) {
  const def = WIDGET_TYPES[w.type];
  const { card, content } = buildCard(
    w,
    def,
    {
      onRemove: () => {
        store.removeWidget(w.id);
        toast(`Виджет «${w.title}» удалён`);
      },
      onTitleChange: (title) => {
        store.updateWidget(w.id, { title });
        card.setAttribute('aria-label', `${def.name}: ${title}`);
      },
      onReorder: (ids, opts) => {
        store.reorder(ids);
        if (opts && opts.rerender) renderBoard();
      },
    },
    board,
  );
  def.render(w, content);
  return card;
}

function renderBoard() {
  board.replaceChildren(...store.get().widgets.map(buildWidget));
  emptyState.hidden = store.get().widgets.length > 0;
  updateCount();
}

function updateCount() {
  countEl.textContent = String(store.get().widgets.length);
}

store.subscribe((state, meta) => {
  if (meta.reason === 'theme') { applyTheme(); return; }
  if (meta.reason === 'widget') return;           // содержимое виджета обновляет себя сам
  if (meta.reason === 'reorder' && meta.noRender) return; // DOM уже в новом порядке
  renderBoard();
});

// ---------- Старт ----------
await preloadIcons(['logo', 'plus', 'minus', 'retry', 'moon', 'sun', 'empty', 'close',
  'grip', 'chevron', 'trash', 'note', 'counter', 'todo', 'chart', 'edit']);
hydrateIcons();
applyTheme();
renderBoard();
