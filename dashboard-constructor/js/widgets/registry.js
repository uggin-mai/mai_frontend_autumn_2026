// реестр типов виджетов

import renderNote from './note.js';
import renderCounter from './counter.js';
import renderTodo from './todo.js';
import renderChart from './chart.js';

export const WIDGET_TYPES = {
  note: {
    name: 'Текстовая заметка',
    icon: 'note',
    desc: 'Заголовок и многострочный текст',
    render: renderNote,
    initialData: () => ({ text: '' }),
  },
  counter: {
    name: 'Счётчик',
    icon: 'counter',
    desc: 'Число с кнопками +/− и шагом',
    render: renderCounter,
    initialData: () => ({ value: 0, step: 1 }),
  },
  todo: {
    name: 'Список задач',
    icon: 'todo',
    desc: 'Задачи с отметками выполнения',
    render: renderTodo,
    initialData: () => ({ items: [] }),
  },
  chart: {
    name: 'График',
    icon: 'chart',
    desc: 'Столбчатая диаграмма с загрузкой данных',
    render: renderChart,
    initialData: () => ({ values: null, status: 'loading' }),
  },
};
