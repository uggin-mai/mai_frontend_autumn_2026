// drag-and-drop на нативных dragevents + базовая поддержка тача
// для мыши: dragstart/dragover/drop/dragend, для тача: долгое нажатие на ручку + touchmove
// визуальная индикация: .dragging (полупрозрачность) у перетаскиваемого, живая перестановка в DOM
// порядок вставки определяется по одной или двум осям в зависимости от сетки, чутка забагованный

// перетаскиваемый карточный элемент
let dragging = null; 
// карточки, участвующие в перестановке
const CARD_SELECTOR = '.widget:not(.dragging):not(.touch-dragging)';

function getAfterByVertical(cards, clientY) {
  let after = null;
  let closest = Number.NEGATIVE_INFINITY;
  for (const { box, element } of cards) {
    const offset = clientY - box.top - box.height / 2;
    if (offset < 0 && offset > closest) { closest = offset; after = element; }
  }
  return after;
}

// общий случай
function getDropBeforeElement(container, clientX, clientY) {
  const cards = [...container.querySelectorAll(CARD_SELECTOR)].map((element) => ({
    element,
    box: element.getBoundingClientRect(),
  }));
  if (!cards.length) return null;

  // по вертикали
  const row = cards
    .filter(({ box }) => clientY >= box.top && clientY <= box.top + box.height)
    .sort((a, b) => a.box.left - b.box.left);

  // если в промежутке между строками
  if (!row.length) return getAfterByVertical(cards, clientY);

  // колонка из одной карточки
  if (row.length === 1) {
    const { element, box } = row[0];
    if (clientY <= box.top + box.height / 2) return element;
    const next = element.nextElementSibling;
    return next === dragging ? dragging : next; // null — вставка в конец доски
  }

  // по горизонтали
  const target = row.find(({ box }) => clientX < box.left + box.width / 2);
  if (target) return target.element; // курсор левее центра карточки — встаём перед ней

  const next = row[row.length - 1].element.nextElementSibling;
  return next === dragging ? dragging : next; // dragging — значит карточка уже на месте
}

function moveDragged(container, clientX, clientY) {
  const before = getDropBeforeElement(container, clientX, clientY);
  if (before === null) container.appendChild(dragging);
  else if (before !== dragging) container.insertBefore(dragging, before);
}

// новое состояние доски: порядок id карточек в DOM
function domOrder(container) {
  return [...container.querySelectorAll('.widget')].map((n) => n.dataset.id);
}

// для мыши
export function makeDraggable(card, handle, board, onReorder) {
  // Разрешаем drag только когда захват начали за ручку, иначе нельзя выделять текст в виджете
  handle.addEventListener('mousedown', () => { card.draggable = true; });
  card.addEventListener('dragend', () => { card.draggable = false; });

  card.addEventListener('dragstart', (e) => {
    if (!card.draggable) { e.preventDefault(); return; }
    dragging = card;
    // Firefox требует данных в dataTransfer
    e.dataTransfer.setData('text/plain', card.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
    requestAnimationFrame(() => card.classList.add('dragging'));
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    if (dragging === card) dragging = null;
    onReorder(domOrder(board));
  });
}

export function attachBoardDnd(board, onReorder) {
  board.addEventListener('dragover', (e) => {
    if (!dragging) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    moveDragged(board, e.clientX, e.clientY);
  });

  board.addEventListener('drop', (e) => {
    if (!dragging) return;
    e.preventDefault();
    onReorder(domOrder(board));
  });
}

// для тачскрина
export function makeDraggableTouch(card, handle, board, onReorder) {
  let pressTimer = null;
  let active = false;

  const cleanup = () => {
    clearTimeout(pressTimer);
    pressTimer = null;
    if (active) {
      card.classList.remove('touch-dragging');
      active = false;
      dragging = null;
      onReorder(domOrder(board));
    }
  };

  handle.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    pressTimer = setTimeout(() => {
      active = true;
      dragging = card;
      card.classList.add('touch-dragging');
      if (navigator.vibrate) navigator.vibrate(10);
    }, 250); // долгое нажатие — обычный скролл страницы остаётся доступен
  }, { passive: true });

  handle.addEventListener('touchmove', (e) => {
    if (!active) {
      // сдвинули палец до начала драга — отменяем таймер
      clearTimeout(pressTimer);
      return;
    }
    e.preventDefault(); // блокируем прокрутку во время перетаскивания
    const t = e.touches[0];
    // автопрокрутка у краёв экрана
    if (t.clientY < 60) window.scrollBy(0, -12);
    else if (t.clientY > window.innerHeight - 60) window.scrollBy(0, 12);
    moveDragged(board, t.clientX, t.clientY);
  }, { passive: false });

  handle.addEventListener('touchend', cleanup);
  handle.addEventListener('touchcancel', cleanup);
}
