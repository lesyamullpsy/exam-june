'use strict';

const main = document.querySelector('main');
const byId = new Map(CARDS.map(card => [card.id, card]));
const theory = CARDS.filter(card => card.cloze);
const storageKey = 'exam-june-v1';
const emptyState = () => ({ cards: {}, goal: '2027-06-01' });
const intervals = [1, 3, 7, 14, 30, 60];
const dayFormat = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'day', unitDisplay: 'long' });
const taskPlurals = new Intl.PluralRules('ru-RU');
const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

let storageAlert = '';
let state = load();
let session = null;
let exam = null;
let examTimer;
let order = null;
let practiceMode = 'mixed';

function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-');
}
function dayDate(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}
function addDays(day, count) {
  const date = dayDate(day);
  date.setDate(date.getDate() + count);
  return localDay(date);
}
function daysBetween(start, end) {
  return Math.round((dayDate(end) - dayDate(start)) / 86400000);
}
function validDay(value) {
  return typeof value === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(value) && localDay(dayDate(value)) === value;
}
function validated(raw) {
  if (!raw || !validDay(raw.goal) || !raw.cards || typeof raw.cards !== 'object' || Array.isArray(raw.cards)) {
    throw new Error('Этот файл не похож на резервную копию тренажёра.');
  }
  const cards = {};
  for (const [id, record] of Object.entries(raw.cards)) {
    if (!byId.has(id)) continue;
    if (!record || !validDay(record.due) || !Number.isInteger(record.streak) ||
        record.streak < 0 || record.streak > intervals.length || !Number.isSafeInteger(record.count) ||
        record.count < 1 || !Number.isFinite(record.updated)) {
      throw new Error('В резервной копии есть повреждённая запись.');
    }
    cards[id] = { due: record.due, streak: record.streak, count: record.count, updated: record.updated };
  }
  return { goal: raw.goal, cards };
}
function load() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? validated(JSON.parse(saved)) : emptyState();
  } catch {
    storageAlert = 'Не удалось прочитать сохранённый прогресс. Можно восстановить его из резервной копии.';
    return emptyState();
  }
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageAlert = '';
  } catch {
    storageAlert = 'Браузер не сохранил прогресс. Скачай резервную копию перед закрытием страницы.';
  }
}
function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function norm(value) {
  return value.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function shuffled(items) {
  const values = [...items];
  for (let index = values.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [values[index], values[other]] = [values[other], values[index]];
  }
  return values;
}
function source(card) {
  const [first, last] = card.pages;
  return `«Итоговая аттестация», PDF, с. ${first === last ? first : first + '–' + last}`;
}
function reference(note) {
  if (note.startsWith('ВОЗ')) return '<a href="https://www.who.int/news-room/questions-and-answers/item/suicide" target="_blank" rel="noopener noreferrer">ВОЗ о помощи при суицидальном риске</a>';
  if (note.startsWith('NHS')) return '<a href="https://www.nhs.uk/symptoms/chest-pain/" target="_blank" rel="noopener noreferrer">NHS о боли в груди</a>';
  return '';
}
function answer(card) {
  const ref = reference(card.caveat);
  return `<ul class="answer">${card.notes.map(note => `<li>${esc(note)}</li>`).join('')}</ul>
    ${card.caveat ? `<aside class="note">${ref || esc(card.caveat)}</aside>` : ''}
    <p class="meta">${source(card)}</p>`;
}
function answerVersions(card, inExam = false) {
  const paragraphs = SHORT_ANSWERS[card.id];
  if (!paragraphs) return '';
  const examAttributes = kind => {
    if (!inExam) return '';
    const key = card.id + '-' + kind;
    return `data-exam-version="${key}" ${exam.versions.has(key) ? 'open' : ''}`;
  };
  return `<details class="answer-version original-answer" data-original-id="${card.id}" ${examAttributes('original')}>
    <summary>Полный ответ из методички</summary>
    <div class="answer-version-body">
      <p class="meta">Дословный текст PDF. ${source(card)}</p>
      <div class="actions">
        <button class="btn light" data-copy-original="${card.id}">Скопировать текст</button>
        <span class="meta" role="status" data-copy-status></span>
      </div>
      <div class="original-pages"></div>
    </div>
  </details>
  <details class="answer-version" ${examAttributes('short')}>
    <summary>Краткий ответ</summary>
    <div class="answer-version-body">${paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}</div>
  </details>`;
}

function originalParagraphs(text) {
  return text.split(/\n(?:[ \t]*\n|(?=[ \t]{2,}\S)|(?=[ \t]*(?:\d+[.)]|[•–—-])\s*\S))/u)
    .map(paragraph => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map(paragraph => `<p>${esc(paragraph)}</p>`).join('');
}
function originalPage(id, number, text) {
  const figure = ORIGINAL_FIGURES[number];
  let content = originalParagraphs(text);
  if (figure?.card === id) {
    const lines = text.split('\n');
    const figureText = figure.transcript || lines.slice(figure.start, figure.end).join('\n');
    content = originalParagraphs(lines.slice(0, figure.start).join('\n')) +
      `<figure class="source-figure">
        <a href="./source-figures/${figure.file}" target="_blank" rel="noopener noreferrer" aria-label="Увеличить: ${esc(figure.caption)}">
          <img src="./source-figures/${figure.file}" alt="${esc(figure.caption)}" loading="lazy" decoding="async">
        </a>
        <figcaption>${esc(figure.caption)} · <a href="./source-figures/${figure.file}" target="_blank" rel="noopener noreferrer">Увеличить</a></figcaption>
        <details><summary>Текст ${figure.transcript ? 'схемы' : 'таблицы'}</summary><pre tabindex="0" ${figure.transcript ? 'class="diagram-text"' : ''}>${esc(figureText)}</pre></details>
      </figure>` + originalParagraphs(lines.slice(figure.end).join('\n'));
  }
  return `<section class="original-page"><h4>Страница ${number}</h4>${content}</section>`;
}

async function copyOriginal(control, id) {
  const status = control.parentElement.querySelector('[data-copy-status]');
  const text = ORIGINAL_ANSWERS[id].map(([number, pageText]) => {
    const figure = ORIGINAL_FIGURES[number];
    return figure?.card === id && figure.transcript ? pageText + '\n\n' + figure.transcript : pageText;
  }).join('\n\n');
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Текст скопирован.';
  } catch {
    status.textContent = 'Не удалось скопировать автоматически. Текст можно выделить вручную.';
  }
}
function head(title, subtitle) {
  return `<div class="page-head"><h1>${title}</h1><p class="lede">${subtitle}</p></div>`;
}
function banner() {
  return storageAlert ? `<p role="status" class="note">${esc(storageAlert)}</p>` : '';
}
function selection(cards = CARDS) {
  const today = localDay();
  const due = cards.filter(card => state.cards[card.id]?.due <= today)
    .sort((a, b) => state.cards[a.id].due.localeCompare(state.cards[b.id].due) ||
      state.cards[a.id].streak - state.cards[b.id].streak);
  return { due, fresh: cards.filter(card => !state.cards[card.id]) };
}
function queue() {
  const { due, fresh } = selection();
  const studyWeeks = Math.max(1, Math.floor((daysBetween(localDay(), state.goal) - 28) / 7));
  const newCount = Math.min(5, Math.max(3, Math.ceil(fresh.length / (studyWeeks * 3))));
  return [...due.slice(0, 12), ...fresh.slice(0, Math.min(newCount, Math.max(0, 12 - due.length)))];
}

function todayView() {
  const { due, fresh } = selection();
  const studied = CARDS.length - fresh.length;
  const strong = Object.values(state.cards).filter(record => record.streak >= 4).length;
  const next = Object.values(state.cards).map(record => record.due).filter(day => day > localDay()).sort()[0];
  const upcoming = Math.max(0, daysBetween(localDay(), state.goal));
  const start = queue();
  main.innerHTML = `
    <section class="hero">
      <div class="hero-art" aria-hidden="true"></div>
      <div class="hero-body">
        <p class="kicker">Подготовка к ИМЭ по психологии</p>
        <h1>Практика<br>перед экзаменом</h1>
        <p>${start.length ? `Сегодня в очереди ${start.length} ${({ one: 'задание', few: 'задания', many: 'заданий' })[taskPlurals.select(start.length)]}. Сначала дай ответ по памяти, затем сверься с конспектом.` : `Очередь на сегодня закрыта.${next ? ' Следующее повторение — ' + dateFormat.format(dayDate(next)) + '.' : ''}`}</p>
        <div class="actions">${start.length ? '<button class="btn lime" data-start="daily">Начать занятие <span aria-hidden="true"> →</span></button>' : '<a class="btn lime" href="#exam">Вытянуть билет</a>'}
          <a class="quiet" href="#theory">Открыть билеты</a></div>
      </div>
    </section>
    ${banner()}
    <section class="metrics" aria-label="Прогресс">
      <div class="metric"><strong>${due.length}</strong><span>к повторению</span></div>
      <div class="metric"><strong>${studied} / 128</strong><span>пройдены хотя бы раз</span></div>
      <div class="metric"><strong>${strong}</strong><span>вспомнены 4+ раза подряд</span></div>
    </section>
    <div class="columns">
      <section class="panel"><h2>Как заниматься</h2><ol class="steps">
        <li>Начинай с карточек, которым пришёл срок. На новый вопрос сначала попробуй ответить, затем прочитай теорию.</li>
        <li>Отвечай вслух или письменно. Оцени полноту по тезисам, чтобы тренажёр рассчитал следующее повторение.</li>
        <li>Время от времени тяни целый билет. На кейсе назови гипотезу, аргументы и границы вывода.</li>
      </ol></section>
      <section class="panel"><h2>План к экзамену</h2>
        <p><strong>${dateFormat.format(dayDate(state.goal))}</strong> · ${upcoming ? 'до экзамена ' + dayFormat.format(upcoming) : 'дата цели наступила'}</p>
        <progress value="${studied}" max="128" aria-label="Охват билетов"></progress>
        <p class="meta">Целевой ритм — три коротких занятия в неделю. Последние четыре недели — повторение и устные билеты.</p>
        <a href="#settings">Уточнить дату</a>
      </section>
    </div>`;
}

function cardDetails(card) {
  return `<details class="question" id="card-${card.id}">
    <summary>${card.cloze ? 'Вопрос ' + card.id.split('.')[1] : 'Кейс'} · ${esc(card.name)}</summary>
    <p class="prompt">${esc(card.prompt)}</p>
    ${answerVersions(card)}
    ${card.cloze ? '<h3 class="recall-heading">Тезисы</h3>' : ''}
    ${answer(card)}
    <button class="btn light" data-single="${card.id}">Попробовать по памяти</button>
  </details>`;
}
function theoryView(target) {
  main.innerHTML = head('Теория', 'У каждого теоретического вопроса есть полный текст из методички, краткий ответ для пересказа и тезисы. Четвёртое задание — кейс с разбором.') +
    `<div class="filter">
      <label class="field search">Поиск по билетам<input id="search" type="search" placeholder="Например, Лурия или горевание"></label>
      <label class="field"><span id="ticket-filter-label">Билет</span><select id="ticket-filter" aria-labelledby="ticket-filter-label"><option value="">Все билеты</option>${Array.from({ length: 32 }, (_, index) => `<option>${index + 1}</option>`).join('')}</select></label>
      <label class="field"><span id="topic-filter-label">Тема</span><select id="topic-filter" aria-labelledby="topic-filter-label"><option value="">Все темы</option>${[...new Set(CARDS.map(card => card.topic))].map(topic => `<option>${esc(topic)}</option>`).join('')}</select></label>
    </div><p class="meta" id="matches" role="status"></p><div id="tickets"></div>`;
  const controls = [...main.querySelectorAll('input,select')];
  const [search, ticket, topic] = controls;
  const render = () => {
    const terms = norm(search.value).split(' ').filter(Boolean);
    const results = CARDS.filter(card => (!ticket.value || card.id.split('.')[0] === ticket.value) &&
      (!topic.value || card.topic === topic.value) &&
      terms.every(term => norm([card.name, card.prompt, ...card.notes].join(' ')).includes(term)));
    document.getElementById('matches').textContent = 'Материалов по фильтру: ' + results.length;
    document.getElementById('tickets').innerHTML = Array.from({ length: 32 }, (_, index) => index + 1)
      .map(number => {
        const cards = results.filter(card => card.id.startsWith(number + '.'));
        if (!cards.length) return '';
        const seen = cards.filter(card => state.cards[card.id]).length;
        const name = cards[0].name;
        return `<details class="ticket" ${ticket.value || terms.length || topic.value ? 'open' : ''}>
          <summary>Билет ${number} <small>${esc(name)} · пройдено ${seen}/${cards.length}</small></summary>
          ${cards.map(cardDetails).join('')}
        </details>`;
      }).join('') || '<p class="panel">По этому запросу ничего не найдено.</p>';
  };
  controls.forEach(control => control.addEventListener('input', render));
  render();
  const linked = target && document.getElementById('card-' + target);
  if (linked) {
    linked.parentElement.open = true;
    linked.open = true;
    requestAnimationFrame(() => linked.scrollIntoView({ block: 'start' }));
  }
}

const maps = [
  { name: 'Горевание в модели курса', card: '1.1', sequence: true, nodes: [
    ['Шок', 'Опора и контакт'], ['Гнев', 'Замечать и выражать переживания безопасно'],
    ['Печаль и сожаления', 'Дать место утрате'], ['Завершение', 'Восстановить связь с настоящим'],
  ] },
  { name: 'Три уровня коры во втором блоке', card: '4.3', sequence: true, nodes: [
    ['Первичные зоны', 'Анализ сигнала одной модальности'], ['Вторичные зоны', 'Синтез внутри модальности'],
    ['Третичные зоны', 'Межмодальный синтез'],
  ] },
  { name: 'Фактор, симптом и синдром', card: '24.1', nodes: [
    ['Фактор', 'Общий механизм, например фонематический слух'], ['Симптом', 'Конкретная ошибка, например смешение близких фонем'],
    ['Синдром', 'Закономерное сочетание проявлений, связанных с общим механизмом'],
  ] },
  { name: 'Восьмифазное интервью', card: '9.3', sequence: true, nodes: [
    ['Самонастройка', 'Подготовка специалиста'], ['Приветствие', 'Войти в контакт'], ['Контракт', 'Согласовать рамки'],
    ['Свободный рассказ', 'Дать высказаться'], ['Расспрос', 'Уточнить детали'], ['Осмысление', 'Совместно понять ситуацию'],
    ['Новая модель', 'Найти варианты поведения'], ['Оценка', 'Обсудить итог'],
  ] },
  { name: 'Циркулярность в семье', card: '21.2', nodes: [
    ['Критика', 'Один партнёр настаивает на разговоре'], ['Отдаление', 'Другой партнёр сокращает общение'],
    ['Усиление критики', 'Первый воспринимает дистанцию как повод настаивать сильнее ↺'],
  ] },
  { name: 'Фазы выгорания по Бойко', card: '22.2', sequence: true, nodes: [
    ['Напряжение', 'Человек остро переживает рабочие стрессоры'],
    ['Резистенция', 'Экономит эмоции и сокращает вовлечённость'],
    ['Истощение', 'Замечает эмоциональный дефицит и отчуждение'],
  ] },
  { name: 'Четыре уровня внутренней картины болезни', card: '32.3', nodes: [
    ['Сенсорный', 'Что ощущаю?'], ['Эмоциональный', 'Что чувствую по этому поводу?'],
    ['Интеллектуальный', 'Как объясняю болезнь?'], ['Мотивационный', 'Что меняется в целях и поступках?'],
  ] },
  { name: 'Практический ответ на кейс', card: '13.4', nodes: [
    ['Гипотеза', 'Как назвать наблюдаемый паттерн?'], ['Опоры', 'Какие данные поддерживают версию?'],
    ['Границы', 'Чего не хватает для вывода и что проверять дальше?'],
  ] },
];

function mapsView() {
  main.innerHTML = head('Тезисы и схемы', 'Попробуй назвать элементы схемы по памяти. Потом раскрой её и проверь, какой шаг или признак пропустила.') +
    maps.map((map, index) => `<section class="map"><h3>${map.name}</h3>
      <details><summary>Раскрыть схему</summary>
        <ol class="nodes">${map.nodes.map(([name, description]) => `<li class="node"><strong>${name}</strong><span>${description}</span></li>`).join('')}</ol>
      </details>
      <div class="actions"><a href="#theory/${map.card}">Связанный билет</a>${map.sequence ? `<button class="btn light" data-order="${index}">Восстановить порядок</button>` : ''}</div>
    </section>`).join('') +
    `<section class="panel" style="margin-top:12px"><h2>Тезисы по темам</h2>
      ${[...new Set(theory.map(card => card.topic))].map(topic => `<details class="followup"><summary>${esc(topic)}</summary>
        <ul>${theory.filter(card => card.topic === topic).map(card =>
          `<li><a href="#theory/${card.id}">${esc(card.name)}</a> · ${esc(card.notes[0])}</li>`).join('')}</ul></details>`).join('')}
    </section>`;
}

function practiceView() {
  if (order) {
    orderView();
    return;
  }
  if (session) {
    sessionView();
    return;
  }
  main.innerHTML = head('Тренажёр', 'Вспомни ответ до подсказки. Самооценка определит, когда материал снова появится в занятии.') +
    `<div class="panel quiz">
      <label class="field"><span id="practice-mode-label">Формат тренировки</span><select id="practice-mode" aria-labelledby="practice-mode-label">
        <option value="mixed">Смешать форматы</option><option value="recall">Ответить своими словами</option>
        <option value="cloze">Дополнить предложение</option><option value="case">Разобрать кейсы</option>
      </select></label>
      <div class="actions"><button class="btn" data-start="practice">Начать тренировку</button><a href="#maps">Упражнения с порядком шагов</a></div>
      <p class="meta" style="margin-top:12px">В тренировке до восьми заданий. В первую очередь — подошедшие повторения, затем новые вопросы.</p>
    </div>`;
  const control = document.getElementById('practice-mode');
  control.value = practiceMode;
  control.addEventListener('change', () => { practiceMode = control.value; });
}

function startPractice(kind) {
  let cards;
  if (kind === 'daily') {
    cards = queue();
  } else {
    const pool = practiceMode === 'cloze' ? theory : practiceMode === 'case' ? CARDS.filter(card => !card.cloze) : CARDS;
    const { due, fresh } = selection(pool);
    cards = [...due, ...shuffled(fresh)].slice(0, 8);
    if (!cards.length) cards = shuffled(pool).slice(0, 8);
  }
  if (!cards.length) return;
  startSession(cards, kind === 'daily' ? 'mixed' : practiceMode);
}

function startSession(cards, mode) {
  order = null;
  session = { cards, index: 0, mode, results: [], entry: '', revealed: false, checked: false };
  go('practice');
}

function advance(record, rating, day) {
  const streak = rating === 'good' ? Math.min(intervals.length, (record?.streak || 0) + 1) : 0;
  const interval = rating === 'again' ? 1 : rating === 'hard' ? 2 : intervals[streak - 1];
  return { streak, interval, due: addDays(day, interval), count: (record?.count || 0) + 1, updated: Date.now() };
}
function sentence(card, value = false) {
  const [before, expected, after] = card.cloze;
  return esc(before) + (value ? `<strong>${esc(expected)}</strong>` : '<strong>_____</strong>') + esc(after);
}
function sessionView() {
  const { cards, index, mode, results, entry, revealed, checked } = session;
  const card = cards[index];
  if (!card) {
    main.innerHTML = head('Занятие завершено', 'Следующая дата рассчитана по твоей оценке каждого ответа.') +
      `${banner()}<section class="panel quiz"><ul class="answer">${results.map(item => `<li>${esc(item.name)} · ${item.due ? dateFormat.format(dayDate(item.due)) : 'пропущено'}</li>`).join('')}</ul>
      <div class="actions"><a class="btn" href="#today">К плану на сегодня</a><button class="btn light" data-action="exit-session">Выбрать тренировку</button></div></section>`;
    return;
  }
  const useCloze = card.cloze && (mode === 'cloze' || mode === 'mixed' && ((state.cards[card.id]?.count ?? 0) + index) % 2 === 1);
  const score = checked && (norm(entry) === norm(card.cloze[1]));
  main.innerHTML = head('Тренажёр', `Задание ${index + 1} из ${cards.length}`) +
    `<section class="panel quiz">
      <progress value="${index}" max="${cards.length}" aria-label="Ход занятия"></progress>
      <p class="meta">Билет ${card.id.split('.')[0]} · ${useCloze ? 'Дополнить предложение' : (card.cloze ? 'Ответить своими словами' : 'Разобрать кейс')}</p>
      <h2>${useCloze ? 'Какого термина не хватает?' : esc(card.name)}</h2>
      <p class="prompt">${useCloze ? sentence(card) : esc(card.prompt)}</p>
      <label class="field">Твой ответ ${useCloze ? '' : '(можно ответить вслух)'}
        ${useCloze ? `<input id="entry" autocomplete="off" value="${esc(entry)}" ${revealed ? 'readonly' : ''}>` :
          `<textarea id="entry" placeholder="Запиши 2–3 опоры" ${revealed ? 'readonly' : ''}>${esc(entry)}</textarea>`}
      </label>
      ${revealed ? `<div class="followup" id="revealed-answer" tabindex="-1">
        ${useCloze ? `<p class="feedback">${checked ? (score ? 'Совпало с ответом.' : 'Сверь формулировку. Подходящий синоним можно засчитать.') : 'Ожидаемая формулировка'}</p><p>${sentence(card, true)}</p>` : '<h3>Опоры для самопроверки</h3>'}
        ${answer(card)}
        <p>Как получилось вспомнить?</p>
        <div class="rating"><button class="btn light" data-rating="again">Не вспомнила</button><button class="btn light" data-rating="hard">Вспомнила частично</button><button class="btn lime" data-rating="good">Вспомнила уверенно</button></div>
      </div>` : `<div class="actions">
        ${useCloze ? '<button class="btn" data-action="check">Проверить</button><button class="btn light" data-action="reveal">Показать ответ</button>' : '<button class="btn" data-action="reveal">Сверить ответ</button>'}
        <button class="btn light" data-action="skip">Пропустить</button>
      </div>`}
      ${banner()}
      <div class="actions"><button class="btn light" data-action="exit-session">Закончить занятие</button></div>
    </section>`;
  const input = document.getElementById('entry');
  input.addEventListener('input', () => { session.entry = input.value; });
  if (useCloze && !revealed) input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && session.entry.trim()) showAnswer(true);
  });
}

function showAnswer(check) {
  if (check && !session.entry.trim()) {
    const input = document.getElementById('entry');
    input.setCustomValidity('Впиши ответ или нажми «Показать ответ».');
    input.reportValidity();
    input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
    return;
  }
  session.revealed = true;
  session.checked = check;
  sessionView();
  document.getElementById('revealed-answer').focus();
}
function nextCard(rating) {
  const card = session.cards[session.index];
  const result = { name: card.name };
  if (rating) {
    const day = localDay();
    const prior = state.cards[card.id];
    const early = prior?.due > day;
    const record = early && rating === 'good' ? prior : advance(prior, rating, day);
    if (early && record.due > prior.due) record.due = prior.due;
    state.cards[card.id] = record;
    result.due = record.due;
    save();
  }
  session.results.push(result);
  session.index++;
  Object.assign(session, { entry: '', revealed: false, checked: false });
  sessionView();
  main.querySelector('h1').tabIndex = -1;
  main.querySelector('h1').focus();
}

function orderView() {
  const map = maps[order.index];
  const correct = order.values.every((value, index) => value === index);
  main.innerHTML = head('Восстановить порядок', map.name) +
    `<section class="panel quiz"><p>Перемещай шаги стрелками вверх и вниз.</p>
      <ol class="order-list">${order.values.map((value, index) => `<li><div class="order-row"><span>${map.nodes[value][0]}</span><div class="order-buttons">
        <button data-move="${index}" data-step="-1" aria-label="Поднять: ${map.nodes[value][0]}" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button data-move="${index}" data-step="1" aria-label="Опустить: ${map.nodes[value][0]}" ${index === order.values.length - 1 ? 'disabled' : ''}>↓</button>
      </div></div></li>`).join('')}</ol>
      <div class="actions"><button class="btn" data-action="check-order">Проверить порядок</button>
      <button class="btn light" data-action="show-order">Показать схему</button>
      <a href="#maps" data-action="exit-order">Вернуться к схемам</a></div>
      <p class="feedback" id="order-feedback" tabindex="-1" aria-live="polite">${order.checked ? (correct ? 'Верно. Весь порядок совпал.' : 'Некоторые шаги стоят не на своих местах. Попробуй ещё раз.') : ''}</p>
      ${order.revealed ? `<p class="note" id="correct-order" tabindex="-1">${map.nodes.map(node => node[0]).join(' → ')}</p>` : ''}
    </section>`;
}

function examView() {
  clearInterval(examTimer);
  main.innerHTML = head('Пробный экзамен', 'Вытяни билет, ответь на четыре задания вслух и сверься с аргументами. Таймер можно не запускать.') +
    `<section class="panel quiz">
      <div class="filter">
        <label class="field"><span id="exam-ticket-label">Билет</span><select id="exam-ticket" aria-labelledby="exam-ticket-label"><option value="">Случайный билет</option>
        ${Array.from({ length: 32 }, (_, index) => `<option>${index + 1}</option>`).join('')}</select></label>
        <button class="btn" data-action="draw">Вытянуть билет</button>
      </div>
      ${exam ? `<h2>Билет ${exam.number}</h2>
        <div class="actions">
          <span id="timer" class="timer" role="timer"></span>
          <button class="btn light" id="timer-button" data-action="timer">${exam.until ? 'Поставить на паузу' : 'Запустить таймер'}</button>
          <button class="btn light" data-action="reset-timer">Сбросить таймер</button>
        </div>
        <p id="timer-status" class="meta" role="status"></p>
        ${CARDS.filter(card => card.id.startsWith(exam.number + '.')).map(card => `<details class="followup" ${exam.open.has(card.id) ? 'open' : ''} data-exam-card="${card.id}">
          <summary>${esc(card.cloze ? card.prompt : 'Практический кейс · ' + card.name)}</summary>
          ${card.cloze ? '' : `<p>${esc(card.prompt)}</p>`}
          <details ${exam.answers.has(card.id) ? 'open' : ''} data-exam-answer="${card.id}"><summary>Сверить мой ответ</summary>
            ${answer(card)}${answerVersions(card, true)}</details>
        </details>`).join('')}` : '<p class="meta">Выбирай случайный билет, чтобы отработать переключение между темами.</p>'}
    </section>`;
  if (!exam) return;
  document.getElementById('exam-ticket').value = exam.selected ? String(exam.selected) : '';
  const currentExam = exam;
  main.querySelectorAll('[data-exam-card], [data-exam-answer], [data-exam-version]').forEach(details => {
    details.addEventListener('toggle', () => {
      const { examCard, examAnswer, examVersion } = details.dataset;
      const list = examCard ? currentExam.open : examAnswer ? currentExam.answers : currentExam.versions;
      const id = examCard || examAnswer || examVersion;
      if (details.open) list.add(id);
      else list.delete(id);
    });
  });
  updateExamTimer();
  if (exam.until) examTimer = setInterval(updateExamTimer, 250);
}
function updateExamTimer() {
  const seconds = exam.until ? Math.max(0, Math.ceil((exam.until - Date.now()) / 1000)) : exam.remaining;
  const timer = document.getElementById('timer');
  if (!timer) return;
  const label = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  if (timer.textContent !== label) timer.textContent = label;
  if (seconds === 0) {
    exam.until = 0;
    exam.remaining = 0;
    clearInterval(examTimer);
    document.getElementById('timer-status').textContent = 'Время вышло. Можно свериться с ответами.';
    document.getElementById('timer-button').disabled = true;
  }
}
function toggleTimer() {
  if (!exam) return;
  if (exam.until) {
    exam.remaining = Math.max(0, Math.ceil((exam.until - Date.now()) / 1000));
    exam.until = 0;
  } else if (exam.remaining) {
    exam.until = Date.now() + exam.remaining * 1000;
  }
  examView();
}

function settingsView() {
  main.innerHTML = head('Настройки', 'Дату экзамена можно уточнить в любой момент.') +
    `<section class="panel quiz">
      <form id="goal-form"><label class="field">Дата экзамена<input type="date" id="goal" value="${state.goal}" min="2000-01-01" max="2099-12-31" required></label>
        <div class="actions"><button class="btn" type="submit">Сохранить дату</button></div></form>
      <div class="followup"><h2>Резервная копия</h2><p>Даты повторений и оценки сохраняются в этом браузере. Чтобы перенести прогресс на другой телефон или компьютер, скачай JSON и открой его в настройках на новом устройстве. Введённый текст ответов после занятия не сохраняется.</p>
        <button class="btn light" data-action="export">Скачать прогресс</button>
        <label class="field" style="margin-top:12px">Восстановить или объединить прогресс<input type="file" accept=".json,application/json" id="restore"></label>
        <p class="meta">При объединении для каждого вопроса остаётся более свежая оценка. Дата экзамена берётся из копии.</p>
      </div>
      <p id="settings-status" role="status"></p>
      ${banner()}
    </section>`;
  document.getElementById('goal-form').addEventListener('submit', event => {
    event.preventDefault();
    const goal = document.getElementById('goal').value;
    if (!validDay(goal)) return;
    state.goal = goal;
    save();
    settingsView();
    document.getElementById('settings-status').textContent = storageAlert || 'Дата сохранена.';
  });
  document.getElementById('restore').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 200000) throw new Error('Файл слишком большой для резервной копии.');
      const backup = validated(JSON.parse(await file.text()));
      for (const [id, record] of Object.entries(backup.cards)) {
        if (!state.cards[id] || state.cards[id].updated < record.updated) state.cards[id] = record;
      }
      state.goal = backup.goal;
      save();
      settingsView();
      document.getElementById('settings-status').textContent = storageAlert || 'Прогресс объединён.';
    } catch (error) {
      document.getElementById('settings-status').textContent = error instanceof SyntaxError ? 'Не удалось прочитать JSON.' : error.message;
      event.target.value = '';
    }
  });
}
function exportProgress() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'exam-progress-' + localDay() + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const views = { today: todayView, theory: theoryView, maps: mapsView, practice: practiceView, exam: examView, settings: settingsView };
function route() {
  const [page, target] = location.hash.slice(1).split('/');
  const current = Object.hasOwn(views, page) ? page : 'today';
  clearInterval(examTimer);
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  views[current](target);
  if (!target) window.scrollTo(0, 0);
}
function go(page) {
  if (location.hash === '#' + page) route();
  else location.hash = page;
}

main.addEventListener('toggle', event => {
  const details = event.target;
  if (!details.open || !details.dataset.originalId) return;
  const pages = details.querySelector('.original-pages');
  if (pages.childElementCount) return;
  const id = details.dataset.originalId;
  pages.innerHTML = ORIGINAL_ANSWERS[id].map(([number, text]) => originalPage(id, number, text)).join('');
}, true);

main.addEventListener('click', event => {
  const control = event.target.closest('button, a[data-action]');
  if (!control) return;
  const { action, start, single, rating, order: orderIndex, move, step, copyOriginal: copiedId } = control.dataset;
  if (copiedId) copyOriginal(control, copiedId);
  if (start) startPractice(start);
  if (single) startSession([byId.get(single)], 'recall');
  if (rating) nextCard(rating);
  if (orderIndex !== undefined) {
    const index = Number(orderIndex);
    let values = shuffled(maps[index].nodes.map((_, position) => position));
    if (values.every((value, position) => value === position)) values = [...values.slice(1), values[0]];
    session = null;
    order = { index, values, checked: false, revealed: false };
    go('practice');
  }
  if (move !== undefined) {
    const from = Number(move);
    const to = from + Number(step);
    const { values } = order;
    [values[from], values[to]] = [values[to], values[from]];
    order.checked = false;
    orderView();
    const moved = main.querySelector(`[data-move="${to}"][data-step="${step}"]:not(:disabled)`) ||
      main.querySelector(`[data-move="${to}"]:not(:disabled)`);
    moved?.focus();
  }
  switch (action) {
    case 'exit-session':
      session = null;
      practiceView();
      break;
    case 'exit-order':
      order = null;
      break;
    case 'check':
      showAnswer(true);
      break;
    case 'reveal':
      showAnswer(false);
      break;
    case 'skip':
      nextCard();
      break;
    case 'check-order':
      order.checked = true;
      orderView();
      document.getElementById('order-feedback').focus();
      break;
    case 'show-order':
      order.revealed = true;
      orderView();
      document.getElementById('correct-order').focus();
      break;
    case 'draw': {
      const chosen = Number(document.getElementById('exam-ticket').value);
      const number = chosen || Math.floor(Math.random() * 32) + 1;
      exam = { number, selected: chosen, remaining: 720, until: 0, open: new Set(), answers: new Set(), versions: new Set() };
      examView();
      break;
    }
    case 'timer':
      toggleTimer();
      break;
    case 'reset-timer':
      Object.assign(exam, { remaining: 720, until: 0 });
      examView();
      break;
    case 'export':
      exportProgress();
      break;
  }
});
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', route);
route();
