"use strict";

const courseRoot = "https://reiraofficial.getcourse.ru/teach/control/";

const branches = [
  ["foundation", "Основы", ["level-1", "level-2", "level-3", "level-4"]],
  ["session", "Профессия и сессия", ["level-5", "level-6", "level-7"]],
  ["methods", "Методы и техники", ["level-9", "level-10", "level-11", "level-13", "level-14", "level-15"]],
  ["supervision", "Практика и супервизия", ["level-8", "level-12", "level-16"]],
  ["workshops", "Семинары и разборы", ["seminars", "demos", "workshops-live", "experts", "bonus"]],
  ["route", "Старт и аттестация", ["intro", "assessment"]]
];

const modules = new Map([
  ["intro", ["Вводный модуль", 8, 934598437]],
  ["level-1", ["Нейронаука обучения", 5, 934598438]],
  ["level-2", ["Психология консультирования", 7, 934598439]],
  ["level-3", ["Анатомия и физиология", 16, 934598440]],
  ["level-4", ["Основы общей психологии", 13, 934684601]],
  ["level-5", ["Введение в профессию телесного терапевта", 8, 934598442]],
  ["level-6", ["Основы проведения сессии в ТОТ", 9, 934598443]],
  ["level-7", ["Базовые направления ТОТ", 10, 934598444]],
  ["level-8", ["Практическая неделя и супервизии", 2, 934877166]],
  ["level-9", ["Различные подходы ТОТ", 12, 934886139]],
  ["level-10", ["Работа с травмой в ТОТ", 10, 934947713]],
  ["level-11", ["Работа с мышечным напряжением", 10, 934987085]],
  ["level-12", ["Практическая неделя и супервизии", 2, 935039388]],
  ["level-13", ["Работа с метафорой и образами", 8, 935060119]],
  ["level-14", ["Авторский модуль Анны Протасовой", 8, 934598453]],
  ["level-15", ["Интегративный подход в ТОТ", 9, 935164570]],
  ["level-16", ["Практическая неделя", 2, 935237011]],
  ["seminars", ["Практические семинары", 53, 934598446]],
  ["demos", ["Демонстрационные сессии", 8, 934598450]],
  ["workshops-live", ["Воркшопы", 8, 934598451]],
  ["experts", ["Эфиры с экспертами и воркшопы", 10, 934598452]],
  ["bonus", ["Бонус", 1, 935287477]],
  ["assessment", ["Аттестация", 5, 935060143]]
]);

const reviewed = {
  intro: {
    summary: "Как устроен поток, где смотреть материалы, как фиксировать исходную точку и где уточнять условия аттестации.",
    lessons: [
      ["Документ об образовании", "Разъяснение от организаторов об оформлении диплома и образовательных документов.", 343342758],
      ["Как работать на GetCourse", "Профиль, навигация по заданиям и обращение в поддержку.", 343342759],
      ["Программа", "Структура программы и расписание занятий.", 343342760],
      ["Организация обучения", "Форматы занятий и порядок работы с курсом.", 343342761],
      ["Чат потока", "Как устроены объявления и общение со студентами.", 343342762],
      ["Соглашение об отзыве и кейсе", "Назначение и оформление согласия на публикацию.", 343412091],
      ["Стартовая точка", "Самооценка исходных навыков и определение направления обучения.", 343342763],
      ["Организационная встреча", "Запись вводной встречи потока от 9 июля.", 343486702]
    ],
    practice: [
      ["Зафиксировать точку А", "Отметить, с какими навыками и ожиданиями начинается обучение и что хочется освоить. К этому описанию можно вернуться позднее.", 343342763]
    ]
  },
  "level-1": {
    summary: "На трёх занятиях разбирают, что помогает учиться, как сформулировать цель и как выбрать посильный ритм. Затем предусмотрена обратная связь.",
    lessons: [
      ["Знакомство с преподавателями", "Вводная страница о Владимире Меркурьеве и Елене Каменевой.", 343342766],
      ["Нейрофизиология обучения", "В. Меркурьев. Видеолекция около 49 минут, презентация и конспект о синапсах, научении, памяти и роли интереса.", 343342767],
      ["Как ставить цели и достигать их", "Е. Каменева. Видеолекция около 65 минут, презентация и конспект. SMART и коучинговая модель GROW.", 343342768],
      ["Как поддерживать мотивацию", "Текстовый урок о внутренней и внешней мотивации, посильной нагрузке, маленьких шагах и самоподдержке.", 343342769],
      ["Обратная связь", "Форма для подведения итогов первой недели.", 343342770]
    ],
    theory: [
      ["Нейрофизиология обучения", "В лекции сопоставляются научение и обучение. Разбираются медиаторы, синаптические связи, ассоциативное и неассоциативное научение, а также виды памяти и извлечение информации.", 343342767],
      ["Цель и критерии результата", "SMART помогает уточнить цель и её критерии. GROW структурирует разговор о цели, текущей ситуации, возможных вариантах и следующем действии.", 343342768],
      ["Внутренняя и внешняя мотивация", "Текст урока различает эти источники мотивации и связывает устойчивость обучения с посильным темпом и поддерживающим внутренним диалогом.", 343342769]
    ],
    practice: [
      ["Уточнить учебную цель по SMART", "Взять одну цель на курс и определить конкретный результат, критерий проверки и срок. Метод из лекции о постановке целей.", 343342768],
      ["Разобрать препятствие по GROW", "Назвать цель, описать текущую ситуацию, перечислить варианты и выбрать ближайшее действие. Модель из лекции о целях.", 343342768],
      ["Выбрать один посильный шаг", "В текстовом уроке предлагается уменьшить стартовую нагрузку, вместо ожидания идеального момента сделать небольшой шаг и замечать свой прогресс.", 343342769],
      ["Замечать внутренний диалог", "Найти мысль, которая отбивает желание учиться, и сформулировать более точную и поддерживающую альтернативу. Практическое предложение из текстового урока.", 343342769]
    ]
  },
  "level-2": {
    summary: "Модуль связывает рамку консультирования, профессиональную этику и способы вести встречу. Теория закрепляется письменным эссе и рефлексией.",
    lessons: [
      ["Знакомство с преподавателем", "Вводная страница о Кристине Бондаренко и задачах модуля.", 343342771],
      ["Введение в профессию психолога-консультанта", "Видеолекция около 36 минут, презентация, конспект и шаблон договора. Обсуждаются запрос клиента, границы компетенции и этапы работы.", 343342772],
      ["Этика психолога при работе с клиентом", "Видеолекция около 25 минут, презентация, конспект и дополнительная памятка. Темы — уважение, конфиденциальность, согласие, компетентность и ответственность.", 343342773],
      ["Как работать с клиентом", "Видеолекция около 25 минут, презентация и конспект об онлайн- и очном форматах, организации пространства и вопросах для консультации.", 343342774],
      ["Практическое занятие", "Краткое эссе о связи этики психолога с результативностью терапии. На странице есть структура и пример эссе на другую тему.", 343342775],
      ["Обратная связь по модулю", "Анкета о прогрессе и впечатлениях по итогам модуля.", 343342776],
      ["Урок по рефлексии", "Как подводить итоги учебной недели и фиксировать применение материала.", 343519128]
    ],
    theory: [
      ["Консультативная рамка", "Лекция различает психологические и другие запросы, разбирает добровольность обращения, границы компетенции, этапы встречи и обсуждение результата. В приложении есть образец договора.", 343342772],
      ["Этика и профессиональные границы", "В презентации разобраны уважение, конфиденциальность, информированное согласие, самоопределение клиента, компетентность, ответственность, честность и отношения с коллегами.", 343342773],
      ["Онлайн- и очная консультация", "Лекция сравнивает возможности и ограничения двух форматов. Отдельно обсуждаются пространство, приватность, техническая подготовка и вопросы, помогающие прояснить запрос.", 343342774]
    ],
    practice: [
      ["Эссе об этике психолога", "Связать этический принцип с тем, что происходит в терапии. Построить короткое эссе из постановки проблемы, своего тезиса, аргументов и вывода.", 343342775],
      ["Вопросы для встречи", "В материалах урока собраны вопросы о причине обращения, прошлых попытках справиться, доступной поддержке и переживаниях в моменте.", 343342774],
      ["Письменная рефлексия", "Отметить главные мысли недели, то, что уже удалось применить, и изменения, заметные в работе или повседневных действиях.", 343519128]
    ]
  }
};

const views = {
  lessons: ["Занятия", "Уровни с подробным разбором отмечены в оглавлении. Остальные можно открыть по их теме."],
  theory: ["Теория", "Понятия и связи из рассмотренных материалов."],
  practice: ["Упражнения", "Практические задания и способы отработки из рассмотренных материалов."]
};
const search = document.querySelector("#search");
const results = document.querySelector("#results");
const status = document.querySelector("#search-status");
const title = document.querySelector("#directory-title");
const description = document.querySelector("#directory-description");
const nav = [...document.querySelectorAll(".site-header nav a")];

function element(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function link(text, href, className) {
  const item = element("a", text, className);
  item.href = href;
  return item;
}

function moduleName(key) {
  const [name] = modules.get(key);
  return key.startsWith("level-") ? `Level ${key.slice(6)}. ${name}` : name;
}

function contains(query, parts) {
  const normalized = parts.join(" ").toLocaleLowerCase("ru").replaceAll("ё", "е");
  return query.split(/\s+/).every(token => normalized.includes(token));
}

function showCatalog(keys, query) {
  let count = 0;
  for (const [id, name, branchKeys] of branches) {
    const group = element("section", "", "cluster");
    const cards = element("div", "", "cards");
    for (const key of branchKeys.filter(key => keys.includes(key))) {
      const [moduleTitle, size] = modules.get(key);
      const detail = reviewed[key];
      const tags = detail ? [detail.summary, ...Object.values(detail).filter(Array.isArray).flat(2)] : [];
      if (!contains(query, [name, moduleName(key), moduleTitle, ...tags])) continue;
      const card = link("", `#${key}`, "card");
      card.append(element("strong", moduleName(key)), element("span", `${countLabel(size)} · ${detail ? "Есть разбор" : "Оглавление"}`, "metadata"));
      cards.append(card);
      count++;
    }
    if (cards.children.length) {
      group.dataset.branch = id;
      group.append(element("h3", name), cards);
      results.append(group);
    }
  }
  return count;
}

function countLabel(size) {
  const last = size % 10;
  const teen = size % 100 >= 11 && size % 100 <= 14;
  const noun = teen ? "занятий" : last === 1 ? "занятие" : last >= 2 && last <= 4 ? "занятия" : "занятий";
  return `${size} ${noun}`;
}

function showNotes(view, keys, query, moduleDetail = false) {
  let count = 0;
  for (const key of keys) {
    const rows = (reviewed[key]?.[view] ?? []).filter(row => contains(query, [moduleName(key), ...row]));
    if (!rows.length) continue;
    const group = element("section", "", "cluster");
    group.append(element("h3", moduleDetail ? views[view][0] : moduleName(key)));
    for (const [name, summary, lesson] of rows) {
      const card = element("article", "", "lesson");
      card.append(element("strong", name), element("p", summary), link("Урок в GetCourse", `${courseRoot}lesson/view/id/${lesson}`));
      group.append(card);
      count++;
    }
    results.append(group);
  }
  return count;
}

function render() {
  const route = location.hash.slice(1);
  const query = search.value.trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
  const branch = branches.find(([id]) => id === route);
  const isModule = modules.has(route);
  const view = Object.hasOwn(views, route) ? route : "lessons";
  results.replaceChildren();
  status.hidden = true;
  for (const item of nav) {
    if (item.hash === `#${route || "map"}`) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  title.textContent = isModule ? moduleName(route) : branch ? branch[1] : views[view][0];
  description.textContent = isModule ? "" : views[view][1];
  if (isModule) {
    const [, size, stream] = modules.get(route);
    const detail = reviewed[route];
    description.textContent = `${countLabel(size)}. ${detail?.summary ?? "Подробный разбор этого раздела пока не добавлен."}`;
    const overview = element("div", "", "section-detail");
    overview.append(link("Раздел в GetCourse", `${courseRoot}stream/view/id/${stream}`, "external"));
    results.append(overview);
    if (detail && !["lessons", "theory", "practice"].map(kind => showNotes(kind, [route], query, true)).some(Boolean) && query) {
      status.textContent = "В этом разделе ничего не найдено.";
      status.hidden = false;
    }
    return;
  }
  const count = view === "lessons"
    ? showCatalog(branch?.[2] ?? [...modules.keys()], query)
    : showNotes(view, Object.keys(reviewed), query);
  if (!count) {
    status.textContent = "По этому запросу ничего не найдено.";
    status.hidden = false;
  }
}

search.addEventListener("input", render);
function routeChanged() {
  search.value = "";
  render();
  if (location.hash && !["#map", "#main"].includes(location.hash)) {
    document.querySelector("#lessons").scrollIntoView({ block: "start" });
  }
}
window.addEventListener("hashchange", routeChanged);
render();
if (location.hash && !["#map", "#main"].includes(location.hash)) routeChanged();
