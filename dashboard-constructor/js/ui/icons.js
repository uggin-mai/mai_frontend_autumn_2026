const SVG_NS = 'http://www.w3.org/2000/svg';

const cache = new Map();   // name -> корень <svg> из файла (или null при ошибке)
const pending = new Map(); // name -> Promise загрузки

function loadIcon(name) {
  if (cache.has(name)) return Promise.resolve(cache.get(name));
  if (!pending.has(name)) {
    pending.set(name,
      fetch(`assets/icons/${name}.svg`)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
        .then((text) => {
          const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
          cache.set(name, root && root.nodeName.toLowerCase() === 'svg' ? root : null);
          return cache.get(name);
        })
        .catch(() => { cache.set(name, null); return null; })
    );
  }
  return pending.get(name);
}

function applySource(svg, source) {
  for (const attr of source.attributes) {
    if (attr.name === 'width' || attr.name === 'height' || attr.name === 'class') continue;
    svg.setAttribute(attr.name, attr.value);
  }
  svg.innerHTML = source.innerHTML;
}

export function icon(name, size = 18, cls = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('icon');
  if (cls) svg.classList.add(...cls.split(' '));

  const source = cache.get(name);
  if (source) applySource(svg, source);
  else if (source !== null) loadIcon(name).then((root) => { if (root) applySource(svg, root); });
  return svg;
}

// "прогрев" кеша до первой отрисовки
export async function preloadIcons(names) {
  await Promise.all(names.map(loadIcon));
}

// Статичная разметка: <span data-icon="plus" data-size="16"></span> -> <svg>
export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((node) => {
    const svg = icon(node.dataset.icon, +(node.dataset.size || 18));
    node.classList.forEach((c) => svg.classList.add(c));
    node.replaceWith(svg);
  });
}
