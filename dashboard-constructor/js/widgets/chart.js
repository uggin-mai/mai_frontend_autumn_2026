// виджет «График» (столбчатый, DOM-элементы без библиотек)
// данные «загружаются» асинхронно (Promise + setTimeout): 
// спиннер/скелетон, обработка ошибки со случайным reject, кнопка повтора
// данные также можно задать вручную

import { el, button } from '../dom.js';
import { store } from '../store.js';
import { icon } from '../ui/icons.js';
import { fetchChartData } from '../api.js';
import { openModal } from '../ui/modal.js';
import { toast } from '../ui/toast.js';

const pending = new Set(); // id виджетов с незавершённым запросом

export default function renderChart(widget, content) {
  const wrap = el('div', 'chart');

  const head = el('div', 'chart__head');
  const editBtn = button('btn btn--small btn--ghost', '', 'Задать данные вручную');
  editBtn.append(icon('edit', 14), document.createTextNode(' Данные'));
  head.appendChild(editBtn);

  const area = el('div');
  wrap.append(head, area);
  content.appendChild(wrap);

  const data = () => store.getWidget(widget.id).data;

  function paint() {
    const d = data();
    area.replaceChildren();

    if (d.status === 'loading') {
      const box = el('div', 'chart__loading');
      box.append(el('div', 'skeleton'), el('div', 'spinner'), el('div', null, 'Загрузка данных…'));
      area.appendChild(box);
      return;
    }

    if (d.status === 'error') {
      const box = el('div', 'chart__error');
      box.append(el('p', null, 'Не удалось загрузить данные.'));
      const retry = button('btn btn--primary', '');
      retry.append(icon('retry', 15), document.createTextNode(' Повторить'));
      retry.addEventListener('click', load);
      box.appendChild(retry);
      area.appendChild(box);
      return;
    }

    // ready
    const bars = el('div', 'chart__bars');
    bars.setAttribute('role', 'img');
    bars.setAttribute('aria-label', 'Столбчатый график: ' + d.values.join(', '));
    const max = Math.max(...d.values, 1);
    d.values.forEach((v, i) => {
      const bar = el('div', 'chart__bar');
      const value = el('span', 'chart__value', String(v));
      const fill = el('div', 'chart__fill');
      fill.style.height = (v / max) * 100 + '%';
      fill.title = `#${i + 1}: ${v}`;
      bar.append(value, fill);
      bars.appendChild(bar);
    });
    area.appendChild(bars);
  }

  function load() {
    if (data().status === 'ready' || pending.has(widget.id)) return;
    pending.add(widget.id);
    store.setWidgetData(widget.id, { values: data().values, status: 'loading' });
    paint();

    fetchChartData()
      .then((values) => {
        pending.delete(widget.id);
        if (!store.getWidget(widget.id)) return; // виджет удалили во время запроса
        store.setWidgetData(widget.id, { values, status: 'ready' });
        paint();
      })
      .catch(() => {
        pending.delete(widget.id);
        if (!store.getWidget(widget.id)) return;
        store.setWidgetData(widget.id, { values: data().values, status: 'error' });
        paint();
      });
  }

  editBtn.addEventListener('click', () => {
    const m = openModal({ title: 'Данные графика' });
    const info = el('p', null, 'По одному числу на строку:');
    const area2 = el('textarea');
    area2.rows = 8;
    area2.setAttribute('aria-label', 'Числовые данные, по одному на строку');
    area2.value = (data().values || []).join('\n');
    const err = el('p', 'field__error', 'Укажите хотя бы одно число.');
    m.body.append(info, area2, err);

    const save = button('btn btn--primary', 'Сохранить');
    save.addEventListener('click', () => {
      const values = area2.value
        .split(/[\s,;]+/)
        .map((s) => parseFloat(s.replace(',', '.')))
        .filter((n) => Number.isFinite(n));
      if (!values.length) { err.classList.add('show'); area2.focus(); return; }
      store.setWidgetData(widget.id, { values, status: 'ready' });
      paint();
      m.close();
      toast('Данные обновлены');
    });
    const cancel = button('btn btn--ghost', 'Отмена');
    cancel.addEventListener('click', () => m.close());
    m.footer.append(cancel, save);
    area2.setAttribute('data-autofocus', '');
    area2.focus();
  });

  load(); // статус loading -> асинхронная «загрузка»
  paint();
}
