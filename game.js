// === ПОДКЛЮЧЕНИЕ ОСНОВНЫХ ЭЛЕМЕНТОВ СО СТРАНИЦЫ ===
// Игровая арена (карта зимнего леса), куда будут добавляться звери и подарки
const arena = document.getElementById('game-arena');
// Поле для вывода текущего счёта игрока под картой
const scoreEl = document.getElementById('game-score-num');
// Строка статуса справа под картой для отображения текущей песни
const musicStatusEl = document.getElementById('music-status');
// Финальный экран с картинкой Волка, который откроется после победы над всеми зверями
const victoryScreen = document.getElementById('victory-screen');

// Переменная для хранения общего количества набранных очков
let totalScore = 0;

// === 1. НАСТРОЙКА ВСЕХ 8 ЖИВОТНЫХ ===
// left — отступ от левого края (%), top — отступ сверху (%), width — размер картинки (%)
// pts — очки за поимку, respawn — время возрождения (в сек.), count — всего появлений за игру
// hitsNeeded — сколько кликов нужно для поимки (у снегиря — 4), climb — анимация ползания (для белки)
const animalsConfig = [
  { id: 'hare',      img: 'заяц.png',     left: '69.5%', top: '46%',   width: '6%',  pts: 30, respawn: 1.5,   count: 200, hitsNeeded: 1 },
  { id: 'squirrel',  img: 'белка.png',    left: '58%',   top: '64.2%', width: '8%',  pts: 20, respawn: 2.25,  count: 134, hitsNeeded: 1, climb: true },
  { id: 'snowman',   img: 'снеговик.png', left: '11.5%', top: '62%',   width: '9%',  pts: 15, respawn: 3,     count: 100, hitsNeeded: 1 },
  { id: 'bear',      img: 'медведь.png',  left: '21%',   top: '88%',   width: '30%', pts: 5,  respawn: 6,     count: 50,  hitsNeeded: 1 },
  { id: 'fox',       img: 'лиса.png',     left: '79%',   top: '84%',   width: '25%', pts: 10, respawn: 4.5,   count: 66,  hitsNeeded: 1 },
  { id: 'wolf',      img: 'волк.png',     left: '42%',   top: '41.7%', width: '11%', pts: 25, respawn: 3.75,  count: 80,  hitsNeeded: 1 },
  { id: 'fish',      img: 'рыба.png',     left: '87.4%', top: '62%',   width: '9%',  pts: 40, respawn: 7.5,   count: 40,  hitsNeeded: 1 },
  { id: 'bullfinch', img: 'снегирь.png',  left: '24.6%', top: '36%',   width: '6%',  pts: 50, respawn: 11.25, count: 30,  hitsNeeded: 4 }
];

// Подсчитываем общее количество всех зверей (сумма всех count), чтобы знать, когда игра пройдена
let totalAnimalsRemaining = animalsConfig.reduce((sum, a) => sum + a.count, 0);

// Функция начисления очков и создания всплывающей цифры на месте клика
function addScore(points, xPercent, yPercent) {
  // Прибавляем очки к общему счёту и обновляем текст под картой
  totalScore += points;
  scoreEl.textContent = totalScore;

  // Создаём временный блок с текстом очков (например, "+30") на координатах зверя
  const popup = document.createElement('div');
  popup.className = 'floating-pts';
  popup.textContent = '+' + points;
  popup.style.left = xPercent;
  popup.style.top = yPercent;
  arena.appendChild(popup);

  // Удаляем всплывающую цифру через 1 секунду, когда закончится анимация
  setTimeout(() => popup.remove(), 1000);
}
// Проходим по списку всех 8 животных и создаём каждое на арене
animalsConfig.forEach(cfg => {
  // Создаём элемент картинки и задаём путь к файлу
  const el = document.createElement('img');
  el.src = cfg.img;
  // Добавляем основной класс, а для белки — дополнительный класс анимации ползания
  el.className = 'arena-animal' + (cfg.climb ? ' squirrel-climb' : '');
  // Устанавливаем позицию и размер зверя из настроек
  el.style.left = cfg.left;
  el.style.top = cfg.top;
  el.style.width = cfg.width;
  // Запрещаем перетаскивание картинки мышкой при быстрых кликах
  el.draggable = false;

  // Индивидуальные счётчики для этого зверя: сколько осталось появлений и сколько раз по нему уже кликнули
  let remaining = cfg.count;
  let currentHits = 0;

  // Обработка клика (выстрела снежком) по зверю
  el.addEventListener('click', (e) => {
    // Останавливаем всплытие клика, чтобы он не сработал повторно на самой арене
    e.stopPropagation();
    // При первом клике запускаем музыку и таймер появления подарков
    startPlaylist();

    // Если зверь сейчас спрятан (перезаряжается) или его лимит исчерпан — игнорируем клик
    if (el.classList.contains('hidden') || remaining <= 0) return;

    // Увеличиваем счётчик попаданий по текущему зверю
    currentHits++;

    // Проверка для снегиря: если нужно больше 1 удара, увеличиваем картинку в размерах
    if (currentHits < cfg.hitsNeeded) {
      const scaleStep = 1 + currentHits * 0.35;
      el.style.transform = `translate(-50%, -50%) scale(${scaleStep})`;
      return;
    }

    // Если ударов достаточно — засчитываем поимку зверя
    currentHits = 0;
    remaining--;
    totalAnimalsRemaining--;
    addScore(cfg.pts, cfg.left, cfg.top);

    // Прячем зверя и возвращаем ему исходный масштаб
    el.classList.add('hidden');
    el.style.transform = 'translate(-50%, -50%) scale(1)';

    // Если все звери на карте закончились — показываем финальный экран с Волком
    if (totalAnimalsRemaining <= 0) {
      setTimeout(() => {
        victoryScreen.classList.add('active');
      }, 600);
      return;
    }

    // Если у этого зверя ещё остались попытки — возвращаем его на карту через заданное время
    if (remaining > 0) {
      setTimeout(() => {
        el.classList.remove('hidden');
      }, cfg.respawn * 1000);
    }
  });

  // Добавляем готового зверя на игровую арену
  arena.appendChild(el);
});
// === 2. ПОДАРКИ РАЗ В МИНУТУ ===
// Массив из 9 пожеланий с классами цветных рамок для каждого подарка по очереди
const giftData = [
  { border: 'border-gold',    text: '🎨 Желаю, чтобы твой внутренний критик ушёл в бессрочный отпуск без права переписки, а внутренний ребёнок получил ключи от всей квартиры и разрешение рисовать на обоях.' },
  { border: 'border-ruby',    text: '🍦 Пусть в самый скучный день года к тебе из ниоткуда приедет грузовик с твоим любимым мороженым, бесплатным Wi-Fi и водителем, который молчит и не спрашивает, как дела.' },
  { border: 'border-emerald', text: '⛄ Пусть все твои промахи будут как снежинки: красивые, мимолётные и не склеиваются в сугроб проблем. А если и склеятся — получится снеговик, который улыбается и умеет держать твою чашку.' },
  { border: 'border-cyan',    text: '🔋 Желаю, чтобы дедлайны всегда приходили чуть позже вдохновения, а батарейка твоих планов никогда не садилась на трёх процентах.' },
  { border: 'border-violet',  text: '🍩 Пусть в новом году у тебя наконец появится та самая полка, куда складывается всё важное, и на ней всегда останется место для чего-то вкусного и немного абсурдного.' },
  { border: 'border-orange',  text: '🍕 Желаю, чтобы люди, которые тебя бесят, внезапно увлеклись тишиной и уехали медитировать в горы, а хорошие находили тебя чаще, чем реклама пиццы.' },
  { border: 'border-pink',    text: '🎬 Пусть твой личный сценарий года будет похож на хороший сериал: с неожиданными поворотами, странными гостями и вкусными паузами, но без убийства любимых героев.' },
  { border: 'border-lime',    text: '🧦 Желаю, чтобы у тебя всегда был один запасной тёплый носок, один неожиданный комплимент и одна абсолютно бессмысленная причина смеяться до слёз.' },
  { border: 'border-rainbow', text: '🍰 Пусть в новом году тебе официально разрешат праздновать даже то, что ты встал с кровати, дожил до вечера и не отправил грубое сообщение. Каждая такая победа — законный повод для торта.' }
];

// Номер текущего подарка и флаг, запущен ли уже таймер подарков
let giftIndex = 0;
let giftTimerStarted = false;

// Функция запуска отсчёта 1 минуты (60 000 мс) до появления следующего подарка
function scheduleNextGift() {
  if (giftIndex >= giftData.length) return;
  setTimeout(spawnGift, 60000);
}

// Функция создания коробки с подарком внизу по центру арены
function spawnGift() {
  if (giftIndex >= giftData.length) return;
  const currentGift = giftData[giftIndex];

  // Создаём иконку подарка
  const giftEl = document.createElement('div');
  giftEl.className = 'arena-gift';
  giftEl.textContent = '🎁';
  giftEl.title = 'Нажми на подарок!';

  // Обработка клика по подарку
  giftEl.addEventListener('click', (e) => {
    e.stopPropagation();
    startPlaylist();
    // Убираем коробку с карты
    giftEl.remove();

    // Создаём компактную цветную рамку с пожеланием снизу по центру
    const modal = document.createElement('div');
    modal.className = `arena-wish-modal ${currentGift.border}`;
    modal.innerHTML = `${currentGift.text}<span class="arena-wish-hint">(нажми на рамку, чтобы свернуть)</span>`;

    // Повторный клик по рамке закрывает пожелание
    modal.addEventListener('click', (ev) => {
      ev.stopPropagation();
      modal.remove();
    });

    arena.appendChild(modal);

    // Переходим к следующему подарку и запускаем минутный таймер для него
    giftIndex++;
    scheduleNextGift();
  });

  arena.appendChild(giftEl);
}

// === 3. ПЛЕЙЛИСТ И ЗАПУСК ИГРЫ ===
// Список аудиофайлов строго по порядку от самого раннего к позднему
const playlist = [
  'нету интернетов - Koresh.mp3',
  'Cristal.mp3',
  'Типичная ситуация.mp3',
  'Звезда упала.mp3',
  'Тюрбан.mp3'
];

// Индекс текущей песни, флаг запуска музыки и встроенный аудиоплеер браузера
let trackIndex = 0;
let musicStarted = false;
const audioPlayer = new Audio();

// Функция запуска текущей песни по её номеру в списке
function playCurrentTrack() {
  // Кодируем имя файла для корректной работы пробелов и кириллицы
  audioPlayer.src = encodeURI(playlist[trackIndex]);
  audioPlayer.play().then(() => {
    musicStatusEl.textContent = '🎵 Играет: ' + playlist[trackIndex].replace('.mp3', '');
  }).catch(() => {
    musicStatusEl.textContent = '⚠️ Не найден файл: ' + playlist[trackIndex];
  });
}

// Когда текущая песня заканчивается — переключаем на следующую по кругу
audioPlayer.addEventListener('ended', () => {
  trackIndex = (trackIndex + 1) % playlist.length;
  playCurrentTrack();
});

// Функция старта игры (срабатывает один раз при первом клике на арену или зверя)
function startPlaylist() {
  // Запускаем таймер первого подарка при самом первом действии игрока
  if (!giftTimerStarted) {
    giftTimerStarted = true;
    scheduleNextGift();
  }

  // Запускаем фоновую музыку, если она ещё не играет
  if (musicStarted) return;
  musicStarted = true;
  playCurrentTrack();
}

// Привязываем запуск игры к клику по самой арене
arena.addEventListener('click', startPlaylist);

// Секретная горячая клавиша «W» (или русская «Ц») для быстрой проверки экрана победы с Волком
document.addEventListener('keydown', (e) => {
  if (e.key === 'w' || e.key === 'W' || e.key === 'ц' || e.key === 'Ц') {
    victoryScreen.classList.add('active');
  }
});