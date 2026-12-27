// Главная функция расчёта и обновления цифр на таймере-светофоре
function updateTrafficTimer() {
  // Берём текущую дату и время с устройства пользователя
  const now = new Date();
  // Определяем наступающий год (текущий год + 1)
  const nextYear = now.getFullYear() + 1;
  // Задаём точную цель отсчёта: 1 января наступающего года в 00:00:00
  const target = new Date('January 1, ' + nextYear + ' 00:00:00');
  // Вычисляем оставшееся время в миллисекундах
  const diff = target - now;

  // Если Новый год уже наступил (разница 0 или меньше), останавливаем расчёт
  if (diff <= 0) return;

  // Переводим миллисекунды в дни, часы, минуты и секунды, добавляя ведущий ноль (например, "04")
  const days = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
  const hours = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
  const minutes = String(Math.floor((diff / 1000 / 60) % 60)).padStart(2, '0');
  const seconds = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');

  // Записываем первую и вторую цифру дней в карточку слева
  document.getElementById('d1').textContent = days[0];
  document.getElementById('d2').textContent = days[1];

  // Записываем первую и вторую цифру часов в верхний и средний кружок первого светофора
  document.getElementById('h1').textContent = hours[0];
  document.getElementById('h2').textContent = hours[1];

  // Записываем первую и вторую цифру минут во второй светофор
  document.getElementById('m1').textContent = minutes[0];
  document.getElementById('m2').textContent = minutes[1];

  // Записываем первую и вторую цифру секунд в третий светофор
  document.getElementById('s1').textContent = seconds[0];
  document.getElementById('s2').textContent = seconds[1];
}

// Запускаем обновление таймера каждую 1 секунду (1000 миллисекунд)
setInterval(updateTrafficTimer, 1000);

// Вызываем функцию сразу при открытии страницы, чтобы не ждать первую секунду
updateTrafficTimer();