// виджет «Счётчик»: число с кнопками +/− и настраиваемым шагом

import { el, button } from '../dom.js';
import { store } from '../store.js';
import { icon } from '../ui/icons.js';

export default function renderCounter(widget, content) {
  const wrap = el('div', 'counter');

  const valueEl = el('div', 'counter__value');
  valueEl.setAttribute('aria-live', 'polite');

  const row = el('div', 'counter__row');
  const minus = button('btn', '', 'Уменьшить');
  minus.appendChild(icon('minus', 15));
  const plus = button('btn btn--primary', '', 'Увеличить');
  plus.appendChild(icon('plus', 15));
  row.append(minus, valueEl, plus);

  const stepRow = el('label', 'counter__step');
  stepRow.append(document.createTextNode('Шаг:'));
  const stepInput = el('input');
  stepInput.type = 'number';
  stepInput.min = '1';
  stepInput.value = String(store.getWidget(widget.id).data.step);
  stepRow.appendChild(stepInput);

  wrap.append(row, stepRow);
  content.appendChild(wrap);

  function paint() {
    const d = store.getWidget(widget.id).data;
    valueEl.textContent = String(d.value);
  }

  function change(dir) {
    const d = store.getWidget(widget.id).data;
    store.setWidgetData(widget.id, { value: d.value + dir * d.step, step: d.step });
    paint();
  }

  minus.addEventListener('click', () => change(-1));
  plus.addEventListener('click', () => change(1));

  stepInput.addEventListener('change', () => {
    const d = store.getWidget(widget.id).data;
    const step = Number.isFinite(+stepInput.value) && +stepInput.value > 0 ? +stepInput.value : 1;
    stepInput.value = String(step);
    store.setWidgetData(widget.id, { value: d.value, step });
  });

  paint();
}
