import { art, words, steps, stages, scripts, vocabulary, clues } from './content.js?v=9';

const lines = {
  back: 'M20 12H4m7-7-7 7 7 7',
  next: 'M4 12h16m-7-7 7 7-7 7',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  again: 'M3 11a9 9 0 1 1 2.7 7.4M3 4v7h7',
  close: 'M6 6l12 12M6 18 18 6',
  tick: 'm4 12 5 5L20 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
  pen: 'M5 15 16 4q2-2 4 0t0 4L9 19l-6 2zM14 6l4 4',
  sound: 'M3 17V9a9 9 0 0 1 18 0v8M3 12h4v8H5a2 2 0 0 1-2-2zM21 12h-4v8h2a2 2 0 0 0 2-2z',
  eye: 'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  copy: 'M8 8h12v13H8zM15 5V3H4v13h1',
  undo: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3',
};
export const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${lines[key]}"/></svg>`;
export const btn = (action, label, cls = 'soft', value = '') =>
  `<button type="button" class="btn ${cls}" data-action="${action}" data-value="${value}">${label}</button>`;

const code = 'ZH-L01';
export const title = `${code} · Что я делаю после школы?`;
export const first = stage => steps.findIndex(s => s.stage === stage);
export const group = stage => steps.filter(s => s.stage === stage);
export const jump = (i, label, cls = 'soft') => btn('jump', label, cls, i);
export function picture(key, cls = '') {
  const file = key === 'draw' && cls !== 'scene' ? 'drawing-card' : key;
  const [width, height] = file === 'friends' ? [1296, 864] : file === 'draw' ? [1080, 720] : [720, 720];
  return `<img class="${cls}" src="./art/${file}.webp?v=5" alt="${art[key]}" width="${width}" height="${height}" draggable="false">`;
}
export const split = (key, text) => `<div class="split">${picture(key, 'scene')}<div class="column">${text}</div></div>`;

export const tokens = str => str.split(/[ |。？！…]+/).filter(Boolean);
export const pinyin = str => tokens(str).map(w => words[w][0]).join(' ');
export function zh(str, focus = '') {
  // Keep the preposition with its place and the verb with its object on narrow screens.
  const text = str.replaceAll(' …', '…').trim().replace(/(我|在|做|看|放学|学|喝|吃) (是|家|学校|作业|什么|电视|后|汉语|水|茶|苹果汁|面条)/g, '$1~$2');
  return text.split(/ +/).map(chunk => {
    const stop = chunk.match(/[。？！…]$/)?.[0] || '';
    const keys = chunk.slice(0, chunk.length - stop.length).split('~');
    const whole = focus === keys.join(' ');
    const buttons = keys.map(w => {
      if (w === '_') return '<span class="gap" role="img" aria-label="Пропуск" lang="ru">…</span>';
      if (!words[w]) throw new Error('Нет слова в словаре ' + w);
      const word = `<button class="han" type="button" lang="zh-Hans" data-action="word" data-value="${w}" aria-haspopup="dialog">${w}</button>`;
      return !whole && focus === w ? `<mark>${word}</mark>` : word;
    }).join('');
    const unit = whole ? `<mark>${buttons}</mark>` : keys.length > 1 ? `<span class="chunk">${buttons}</span>` : buttons;
    return stop ? `<span class="ending">${unit}<span>${stop}</span></span>` : unit;
  }).join('');
}
export const line = (str, cls = '', focus = '') => `<div class="line ${cls}" lang="zh-Hans">${zh(str, focus)}</div>`;
export function parts(key, withHint = true) {
  const cue = clues[key];
  if (!cue) return '';
  const cards = cue.slice(0, 2).map(([han, pin, ru]) =>
    `<span class="piece"><b lang="zh-Hans">${han}</b><span>${pin}</span><strong>${ru}</strong></span>`);
  return `<div class="parts">${cards.join('<span aria-hidden="true">+</span>')}</div>` +
    (withHint ? `<div class="word-hint">${cue[2]}</div>` : '');
}
export const labels = ['Кто?', 'Когда?', 'Где?', 'Что делает?'];
export function model(pattern, focus) {
  return `<div class="model">${pattern.split('|').map((part, i) => part ?
    `<div class="part c${i}"><strong>${labels[i]}</strong>${line(part + (i === 3 ? '。' : ''), '', focus)}</div>` : ''
  ).join('')}</div>`;
}

export function header(isCover, pupils) {
  const home = isCover && !pupils ? `<a class="brand" href="../">${icon('back')}Очные уроки</a>` :
    `<a class="brand" href="#home" aria-label="${title}"><span class="code">${code}</span><span class="name">Что я делаю после школы?</span></a>`;
  return `${home}<div class="controls">
    ${btn('stages', icon('list') + 'Этапы', 'bare')}
    ${pupils ? '' : `<a class="btn bare zoom-link" href="./zoom.html${location.hash}" aria-label="Режим для Zoom">Zoom</a>
    ${btn('teacher', icon('book') + 'Учителю', 'soft')}`}
  </div>`;
}

export function cover() {
  return `<section class="cover">
    <div class="cover-copy">
      <div class="byline"><span class="code">${code}</span>Китайский язык</div>
      <h1>Что я делаю<br><em>после школы?</em></h1>
      <p>Познакомимся с&nbsp;красной пандой и&nbsp;соберём её комикс о&nbsp;пятнице.</p>
      ${btn('start', 'Познакомиться' + icon('next'), 'primary start')}
    </div>
    ${picture('friends', 'cover-art')}
  </section>
  <section class="vocab" aria-label="Шесть действий">
    <h2>Шесть действий</h2>
    <div class="tiles">${vocabulary.map(v =>
      `<button class="tile" data-action="jump" data-value="${steps.findIndex(s => s.type === 'word' && s.key === v.key)}" aria-label="Открыть слово ${v.key.replaceAll(' ', '')}">
        ${picture(v.pic)}<span lang="zh-Hans">${v.key.replaceAll(' ', '')}</span>
      </button>`
    ).join('')}</div>
  </section>`;
}

const introLinks = { panda: 'Загадка', 'bear-cat': 'Собери слово', 'red-panda': 'Красная панда', hello: 'А ты кто?', 'step-1': 'Разминка' };
const extra = ['Слушаем · место', 'Слушаем · очерёдность', 'Собираем фразу', 'Исправляем ошибку', 'Расписание', 'Диалог', 'Игра на память', 'Меняем меню'];
export function menu(index) {
  return `<p>${title}</p>${jump(-1, 'Обложка', 'bare')}
    <ol class="stages">${stages.map(([label], i) => {
      const current = steps[index]?.stage === i;
      const n = first(i);
      return `<li class="${current ? 'current' : ''}">
        ${jump(n, `<b>${i === 10 ? '+' : i + 1}</b>${label}${icon('next')}`, 'bare stage-link')}
        ${i === 10 || i === 1 || i === 0 || current ? `<div class="row links">${group(i).map((s, j) => {
          if (i === 0 && !introLinks[s.id]) return '';
          if (i === 1 && s.type !== 'word') return '';
          const text = i === 0 ? introLinks[s.id] : i === 1 ? s.meaning : i === 10 ? extra[j] : String(j + 1);
          return jump(n + j, text, n + j === index ? 'primary' : 'soft');
        }).join('')}</div>` : ''}
      </li>`;
    }).join('')}</ol>`;
}

export const panelTop = (heading, id = 'panel') => `<div class="panel-top"><h2 id="${id}-title">${heading}</h2><button class="btn bare" aria-label="Закрыть" data-action="close">${icon('close')}</button></div>`;

export function guide(s, solution, zoom = false) {
  const minutes = stages.slice(0, -1).reduce((sum, stage) => sum + stage[1], 0);
  const links = `<div class="teacher-links"><a class="btn soft" href="#scripts" target="_blank" rel="noopener">${icon('book')}Тексты для чтения</a>
    ${btn('copy', icon('copy') + 'Ссылка для телефона', 'outline')}</div>`;
  const intro = `<p>Около ${Math.round(minutes / 5) * 5} минут · трое детей · один экран</p>
    <p>Красная панда знакомится с детьми. Ветер перепутал три рисунка её пятницы. Дети собирают комикс по рассказу и отвечают своим.</p>
    <p>Соберите названия животных из знакомых частей. Значения частей помогают запомнить слово, отдельно их не проверяем. Отрабатываем шесть действий и порядок слов. Предметы на картинках служат подсказками.</p>
    <p>Присвойте детям номера 1, 2 и 3. Приготовьте тетради и карандаши. Нажмите на слово в китайской фразе, чтобы увидеть произношение и перевод.</p>
    ${zoom ? '<p>Читайте тексты в правой колонке. Левую часть экрана оставьте детям.</p>' :
      `<p>Для Zoom выберите «Zoom» на компьютере и покажите детям только левую часть окна. Если показываете весь экран, читайте подсказки с телефона.</p>${links}`}
    <details><summary>Время по этапам</summary>${stages.map(([name, time], i) => `<p class="timing">${name}<b>${i === 10 ? '+' : ''}${time} мин</b></p>`).join('')}</details>
    <p>Если времени мало, пропустите игру и сократите устные замены. Сохраните все три смены ролей. Клавиши ← и → листают шаги.</p>`;
  if (!s) return intro;
  const [name, time, note] = stages[s.stage];
  const demo = s.demo ? `<p><b>${s.demo.title}</b></p>` +
    s.demo.scenes.map(([ask, cue, phrase, meaning]) =>
      `<p>${ask}</p><p>${cue}</p>${line(phrase)}<p class="reading">${pinyin(phrase)} — ${meaning}</p>`
    ).join('') + (zoom ? '<p>Теперь нажмите «Открыть слово» слева.</p>' : '') : '';
  const audio = s.script == null ? '' : zoom
    ? `<p>Текст № ${s.script + 1} · прочитайте дважды</p>${line(scripts[s.script][1])}
      <p class="reading">${scriptSounds(scripts[s.script][1])}</p>`
    : `<p>Текст № ${s.script + 1}. Читайте с телефона, если дети видят весь экран.</p>${links}`;
  return `<p class="caption">${name} · около ${time} мин на этап</p>
    ${demo}${audio}
    <p>${note}</p>${s.note ? `<p>${s.note}</p>` : ''}
    ${s.type === 'word' ? `<p>${s.gesture}</p>` : ''}
    ${solution ? `<details><summary>${s.script != null ? 'Текст и ответ' : 'Ответ или пример'}</summary>${solution}</details>` : ''}
    <details><summary>Как провести урок</summary>${intro}</details>`;
}

const scriptSounds = text => text.split('。').filter(s => s.trim()).map(s => pinyin(s) + '.').join(' ');

export function reader() {
  return `<section class="paper reader"><p class="caption">Только для учителя</p>
    <h1>Тексты для чтения</h1><p>Читайте два раза. Дети записывают номер ответа. В тексте 5 они выбирают три кадра по порядку. Не показывайте им этот экран.</p>
    ${scripts.map(([question, text, ru,, right], i) =>
      `<article><h2>${i + 1}. ${question}</h2>${line(text)}
      <p class="sound">${scriptSounds(text)}</p>
      <p>${ru} <b>${right == null ? 'По порядку — еда, рисование, телевизор.' : 'Ответ № ' + (right + 1) + '.'}</b></p></article>`).join('')}
    ${jump(first(4), 'К аудированию' + icon('next'), 'primary')}</section>`;
}
