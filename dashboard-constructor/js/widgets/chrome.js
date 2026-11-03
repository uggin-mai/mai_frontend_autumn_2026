// каркас карточки виджета: редактируемый заголовок (dblclick/F2), кнопки
// «свернуть/развернуть» и «удалить», ручка drag-and-drop (мышь + тач),
// клавиатурное перемещение Alt+←/→.

import { el, button } from '../dom.js';
import { store } from '../store.js';
import { icon } from '../ui/icons.js';
import { makeDraggable, makeDraggableTouch } from '../dnd.js';
import { toast } from '../ui/toast.js';

export function buildCard(widget, typeDef, { onRemove, onTitleChange, onReorder }, board) {
  const card = el('article', 'widget');
  card.dataset.id = widget.id;
  card.tabIndex = 0;
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', `${typeDef.name}: ${widget.title}`);
  if (widget.collapsed) card.classList.add('collapsed');

  // --- header ---
  const header = el('header', 'widget__header');

  const handle = el('span', 'widget__handle');
  handle.appendChild(icon('grip', 16));
  handle.setAttribute('aria-hidden', 'true');
  handle.title = 'Перетащите, чтобы изменить порядок';

  const iconEl = el('span', 'widget__type-icon');
  iconEl.appendChild(icon(typeDef.icon, 18));
  iconEl.setAttribute('aria-hidden', 'true');

  let title = mountTitle();

  const actions = el('div', 'widget__actions');

  const collapseBtn = button('icon-btn widget__collapse', '', widget.collapsed ? 'Развернуть' : 'Свернуть');
  collapseBtn.appendChild(icon('chevron', 15, 'widget__collapse-arrow'));
  collapseBtn.setAttribute('aria-expanded', String(!widget.collapsed));
  collapseBtn.addEventListener('click', () => {
    const collapsed = !card.classList.contains('collapsed');
    card.classList.toggle('collapsed', collapsed);
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.setAttribute('aria-label', collapsed ? 'Развернуть' : 'Свернуть');
    store.updateWidget(widget.id, { collapsed });
  });

  const removeBtn = button('icon-btn icon-btn--danger', '', `Удалить виджет «${widget.title}»`);
  removeBtn.appendChild(icon('trash', 15));
  removeBtn.addEventListener('click', () => onRemove());

  actions.append(collapseBtn, removeBtn);
  header.append(handle, iconEl, title, actions);

  // --- редактирование заголовка ---
  function mountTitle() {
    const t = el('h3', 'widget__title', widget.title);
    t.tabIndex = 0;
    t.title = 'Двойной клик или F2 — изменить заголовок';
    t.addEventListener('dblclick', () => startTitleEdit(t));
    t.addEventListener('keydown', (e) => { if (e.key === 'F2') startTitleEdit(t); });
    return t;
  }

  function startTitleEdit(current) {
    if (header.querySelector('.widget__title-input')) return;
    const input = el('input', 'widget__title-input');
    input.value = widget.title;
    input.setAttribute('aria-label', 'Заголовок виджета');
    header.replaceChild(input, current);
    input.focus();
    input.select();

    let finished = false;
    const finish = (commit) => {
      if (finished) return;
      finished = true;
      const text = input.value.trim();
      if (commit && text && text !== widget.title) onTitleChange(text);
      else if (commit && !text) toast('Заголовок не может быть пустым', 'error');
      title = mountTitle();
      header.replaceChild(title, input);
      title.focus();
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  }

  // --- drag-and-drop: мышь (нативные Drag Events) и touch ---
  makeDraggable(card, handle, board, onReorder);
  makeDraggableTouch(card, handle, board, onReorder);

  // --- keyboard: Alt+←/→ перемещает виджет ---
  card.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const ids = [...board.querySelectorAll('.widget')].map((n) => n.dataset.id);
      const i = ids.indexOf(widget.id);
      const j = i + (e.key === 'ArrowRight' ? 1 : -1);
      if (j >= 0 && j < ids.length) {
        [ids[i], ids[j]] = [ids[j], ids[i]];
        onReorder(ids, { rerender: true }); // DOM не менялся вручную — нужна перерисовка
      }
    }
  });

  const content = el('div', 'widget__content');
  card.append(header, content);
  return { card, content };
}
