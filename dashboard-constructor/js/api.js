// имитация асинхронной загрузки данных графика: Promise + setTimeout (500–1000 мс),
// ~25% вероятность случайной ошибки (для проверки ветки reject)

export function fetchChartData() {
  return new Promise((resolve, reject) => {
    const delay = 500 + Math.random() * 500;
    setTimeout(() => {
      if (Math.random() < 0.25) {
        reject(new Error('Не удалось загрузить данные'));
        return;
      }
      const n = 5 + Math.floor(Math.random() * 6); // 5–10 значений
      resolve(Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10));
    }, delay);
  });
}
