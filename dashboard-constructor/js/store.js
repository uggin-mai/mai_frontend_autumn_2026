// хранилище состояний: загрузка/сохранение в localStorage, валидация схемы, версионирование

const STORAGE_KEY = 'dashboard-constructor:v1';
export const SCHEMA_VERSION = 1;
export const VALID_TYPES = ['note', 'counter', 'todo', 'chart'];

export function uid() {
  return (crypto.randomUUID)
    ? crypto.randomUUID()
    : 'w-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function defaultState() {
  return { version: SCHEMA_VERSION, theme: 'light', widgets: [] };
}

// миграция старых версий схемы; null => фолбэк на пустой дашборд.
function migrate(raw) {
  if (raw.version === undefined) return { ...raw, version: SCHEMA_VERSION };
  // будущие миграции: if (raw.version === 1) return migrateV2(raw);
  return null;
}

function sanitizeData(type, data) {
  data = (data && typeof data === 'object') ? data : {};
  switch (type) {
    case 'note':
      return { text: typeof data.text === 'string' ? data.text : '' };
    case 'counter':
      return {
        value: Number.isFinite(data.value) ? Math.round(data.value) : 0,
        step: Number.isFinite(data.step) && data.step > 0 ? data.step : 1,
      };
    case 'todo': {
      const items = Array.isArray(data.items)
        ? data.items
            .filter((i) => i && typeof i.text === 'string')
            .map((i) => ({ id: typeof i.id === 'string' ? i.id : uid(), text: i.text, done: i.done === true }))
        : [];
      return { items };
    }
    case 'chart': {
      let values = null;
      if (Array.isArray(data.values)) {
        values = data.values.filter((v) => Number.isFinite(v));
        if (!values.length) values = null;
      }
      let status = ['loading', 'error', 'ready'].includes(data.status) ? data.status : (values ? 'ready' : 'loading');
      if (status === 'ready' && !values) status = 'loading';
      return { values, status };
    }
    default:
      return {};
  }
}

function sanitizeWidget(w) {
  if (!w || typeof w !== 'object' || typeof w.id !== 'string' || !VALID_TYPES.includes(w.type)) return null;
  return {
    id: w.id,
    type: w.type,
    title: (typeof w.title === 'string' && w.title.trim()) ? w.title : 'Виджет',
    collapsed: w.collapsed === true,
    data: sanitizeData(w.type, w.data),
  };
}

export function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaultState();
    let state = raw;
    if (state.version !== SCHEMA_VERSION) {
      state = migrate(state);
      if (!state) return defaultState();
    }
    if (!Array.isArray(state.widgets)) return defaultState();
    return {
      version: SCHEMA_VERSION,
      theme: state.theme === 'dark' ? 'dark' : 'light',
      widgets: state.widgets.map(sanitizeWidget).filter(Boolean),
    };
  } catch (e) {
    return defaultState(); // битый JSON — пустой дашборд
  }
}

class Store {
  constructor() {
    this.state = loadState();
    this.listeners = new Set();
    this._saveTimer = null;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(meta) {
    this.listeners.forEach((fn) => fn(this.state, meta || {}));
    this.scheduleSave();
  }

  get() { return this.state; }

  getWidget(id) { return this.state.widgets.find((w) => w.id === id) || null; }

  setTheme(theme) {
    this.state.theme = theme;
    this.emit({ reason: 'theme' });
  }

  addWidget(widget) {
    this.state.widgets.push(widget);
    this.emit({ reason: 'add', id: widget.id });
  }

  // немедленный мутатор + сохранение; перерисовку виджета делает сам виджет.
  updateWidget(id, patch) {
    const w = this.getWidget(id);
    if (!w) return null;
    Object.assign(w, patch);
    this.emit({ reason: 'widget', id });
    return w;
  }

  setWidgetData(id, data) { return this.updateWidget(id, { data }); }

  removeWidget(id) {
    const i = this.state.widgets.findIndex((w) => w.id === id);
    if (i === -1) return;
    this.state.widgets.splice(i, 1);
    this.emit({ reason: 'remove', id });
  }

  // новый порядок по списку id (после drag-and-drop из DOM).
  reorder(ids) {
    const map = new Map(this.state.widgets.map((w) => [w.id, w]));
    const next = [];
    ids.forEach((id) => { if (map.has(id)) { next.push(map.get(id)); map.delete(id); } });
    this.state.widgets = next.concat([...map.values()]);
    this.emit({ reason: 'reorder', noRender: true });
  }

  reset() {
    this.state = { version: SCHEMA_VERSION, theme: this.state.theme, widgets: [] };
    this.emit({ reason: 'reset' });
  }

  scheduleSave() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.persist(), 250);
  }

  persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      // даже если localStorage может быть недоступен, приложение продолжит работать
    }
  }
}

export const store = new Store();
