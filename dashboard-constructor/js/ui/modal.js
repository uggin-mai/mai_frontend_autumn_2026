// своя реализация модальных окон:
// - закрытие по Esc, клику на оверлей и по кнопке
// - фокус-трап (Tab не выходит за пределы окна)
// - блокировка скролла body
// - восстановление фокуса на вызывающий элемент после закрытия

import { el, button } from '../dom.js';
import { icon } from './icons.js';

const root = () => document.getElementById('modal-root');
let openCount = 0;

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])';

export function openModal({ title, onClose }) {
  const prevFocus = document.activeElement;

  const overlay = el('div', 'modal-overlay');
  const modal = el('div', 'modal');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  const titleId = 'modal-title-' + Math.random().toString(36).slice(2, 8);
  modal.setAttribute('aria-labelledby', titleId);

  const header = el('div', 'modal__header');
  const h2 = el('h2', 'modal__title', title);
  h2.id = titleId;
  const closeBtn = button('icon-btn', '', 'Закрыть окно');
  closeBtn.appendChild(icon('close', 15));
  header.append(h2, closeBtn);

  const body = el('div', 'modal__body');
  const footer = el('div', 'modal__footer');

  modal.append(header, body, footer);
  overlay.appendChild(modal);

  let closed = false;
  function close(result) {
    if (closed) return;
    closed = true;
    openCount--;
    if (openCount <= 0) { openCount = 0; document.body.classList.remove('modal-open'); }
    overlay.remove();
    if (prevFocus && prevFocus.focus) prevFocus.focus();
    if (onClose) onClose(result);
  }

  // Esc + фокус-трап
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close('esc'); return; }
    if (e.key !== 'Tab') return;
    const items = [...modal.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // клик по оверлею (не по окну)
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close('overlay'); });
  closeBtn.addEventListener('click', () => close('button'));

  openCount++;
  document.body.classList.add('modal-open');
  root().appendChild(overlay);

  // автофокус: первый data-autofocus или первый интерактивный элемент
  const target = modal.querySelector('[data-autofocus]') || modal.querySelector(FOCUSABLE);
  if (target) target.focus();

  return { overlay, modal, body, footer, close };
}

export function confirmDialog(message, { confirmLabel = 'Подтвердить', danger = false } = {}) {
  return new Promise((resolve) => {
    const m = openModal({
      title: 'Подтверждение',
      onClose: () => resolve(false),
    });
    m.body.appendChild(el('p', null, message));
    const cancel = button('btn btn--ghost', 'Отмена');
    const ok = button('btn ' + (danger ? 'btn--danger' : 'btn--primary'), confirmLabel);
    m.footer.append(cancel, ok);
    cancel.addEventListener('click', () => { m.close(); });
    ok.addEventListener('click', () => { resolve(true); m.close(); });
    ok.setAttribute('data-autofocus', '');
    ok.focus();
  });
}
