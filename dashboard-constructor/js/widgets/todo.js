// виджет «Список задач»: добавление / удаление / отметка выполненных

import { el, button } from '../dom.js';
import { store, uid } from '../store.js';
import { icon } from '../ui/icons.js';

export default function renderTodo(widget, content) {
  const wrap = el('div', 'todo');

  const form = el('form', 'todo__form');
  const input = el('input', 'todo__input');
  input.placeholder = 'Новая задача…';
  input.setAttribute('aria-label', 'Текст новой задачи');
  const addBtn = button('btn btn--primary', '', 'Добавить задачу');
  addBtn.type = 'submit'; // хелпер button() создаёт type="button", а кнопка живёт в <form> и должна отправлять её
  addBtn.appendChild(icon('plus', 15));
  form.append(input, addBtn);

  const list = el('ul', 'todo__items');
  list.setAttribute('aria-label', 'Список задач');

  const progress = el('div', 'todo__progress');
  wrap.append(form, list, progress);
  content.appendChild(wrap);

  function items() { return store.getWidget(widget.id).data.items; }
  function save() { store.setWidgetData(widget.id, { items: items() }); paint(); }

  function paint() {
    list.replaceChildren();
    items().forEach((item) => {
      const li = el('li', 'todo__item' + (item.done ? ' todo__item--done' : ''));

      const check = el('input');
      check.type = 'checkbox';
      check.checked = item.done;
      check.setAttribute('aria-label', `Отметить выполненной: ${item.text}`);
      check.addEventListener('change', () => { item.done = check.checked; save(); });

      const text = el('span', 'todo__item-text', item.text);

      const del = button('icon-btn icon-btn--danger', '', `Удалить задачу: ${item.text}`);
      del.appendChild(icon('close', 13));
      del.addEventListener('click', () => {
        const d = store.getWidget(widget.id).data;
        d.items = d.items.filter((i) => i.id !== item.id);
        save();
      });

      li.append(check, text, del);
      list.appendChild(li);
    });

    const total = items().length;
    const done = items().filter((i) => i.done).length;
    progress.textContent = total ? `Выполнено ${done} из ${total}` : '';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    items().push({ id: uid(), text, done: false });
    input.value = '';
    save();
    input.focus();
  });

  paint();
}
