// виджет «Текстовая заметка»: заголовок + многострочный текст,
// режим редактирования по двойному клику, Ctrl+Enter для сохранения, Esc для отмены

import { el } from '../dom.js';
import { store } from '../store.js';
import { toast } from '../ui/toast.js';

export default function renderNote(widget, content) {
  const wrap = el('div', 'note');
  const hint = el('div', 'note__hint', 'Двойной клик — редактировать · Ctrl+Enter — сохранить · Esc — отмена');

  let textEl = null;

  function mountText() {
    textEl = el('div', 'note__text');
    textEl.addEventListener('dblclick', startEdit);
    wrap.replaceChildren(textEl, hint);
    paint();
  }

  function paint() {
    const text = store.getWidget(widget.id).data.text;
    textEl.textContent = text || 'Пусто. Дважды кликните, чтобы добавить текст.';
    textEl.classList.toggle('note__text--empty', !text);
  }

  function startEdit() {
    if (wrap.querySelector('textarea')) return;
    const current = store.getWidget(widget.id).data.text;
    const area = el('textarea', 'note__edit');
    area.value = current;
    area.setAttribute('aria-label', 'Текст заметки');
    wrap.replaceChildren(area, hint);
    area.focus();

    let finished = false;
    const finish = (commit) => {
      if (finished) return;
      finished = true;
      if (commit && area.value !== current) {
        store.setWidgetData(widget.id, { text: area.value });
        toast('Заметка сохранена');
      }
      mountText();
    };

    area.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) finish(true);
      if (e.key === 'Escape') finish(false);
    });
    area.addEventListener('blur', () => finish(true));
  }

  content.appendChild(wrap);
  mountText();
}
