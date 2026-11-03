// свои toast-уведомления с автоскрытием через 3 секунды

const root = () => document.getElementById('toast-root');

export function toast(message, type = 'info') {
  const node = document.createElement('div');
  node.className = 'toast' + (type === 'error' ? ' toast--error' : '');
  node.setAttribute('role', type === 'error' ? 'alert' : 'status');
  node.textContent = message;
  root().appendChild(node);

  setTimeout(() => {
    node.classList.add('toast--hide');
    node.addEventListener('transitionend', () => node.remove(), { once: true });
    setTimeout(() => node.remove(), 400); // страховка, если transition не сработал
  }, 3000);
}
