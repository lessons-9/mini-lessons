import { art, words, dialogues, schedules, vocabulary } from './content.js';
import { line, zh, tokens, labels, picture, split, btn, icon, jump, first, model, pinyin } from './ui.js?v=2';

const h = (text, detail = '') => `<h1>${text}</h1>${detail ? `<p>${detail}</p>` : ''}`;
const seat = (round, offset = 0) => (round + offset) % 3 + 1;
function roles(round, ...jobs) {
  return `<div class="roles">${jobs.map((job, i) => `<span><b>${seat(round, i)}</b>${job}</span>`).join('')}</div>`;
}
const sample = (str, ru) => `<div class="sample">${line(str)}${ru ? `<p>${ru}</p>` : ''}</div>`;
const show = (state, content, label = 'Показать ответ') =>
  state.shown ? content + btn('reveal', 'Скрыть', 'bare') : btn('reveal', icon('eye') + label);
const story = ['我 星期五 放学 后 在 家 做 作业。', '我 在 家 画画。', '我 晚上 在 家 看 电视。'];
const talk = ['你 星期五 放学 后 做 什么？', '我 星期五 放学 后 在 家 画画。', '你 呢？', '我 在 家 做 作业。'];
function conversation() {
  return `<div class="chat">${talk.map((msg, i) => line(msg, i === 1 || i === 2 ? 'reply' : '')).join('')}</div>`;
}

function route(round) {
  const { day, places, actions } = schedules[round];
  const place = places.find(([d]) => d === day)[1];
  const action = actions.find(([p]) => p === place)[1];
  return { day, places, actions, place, action, result: `我|${day} 放学 后|在 ${place}|${action}` };
}

export function solution(s) {
  if (s.type === 'secret') return model(route(s.round).result);
  if (s.pattern) return model(s.pattern) + `<p>${s.ru}</p>`;
  if (s.type === 'talk') {
    const [day, , , endings] = dialogues[s.round];
    return endings.map(end => line(`我 ${day} 放学 后 ${end}。`)).join('');
  }
  if (s.type === 'example') return conversation();
  if (['story', 'sketch', 'tell'].includes(s.type)) return story.map(text => line(text)).join('');
  if (s.type === 'word') return sample(s.key, s.meaning);
  if (s.answer) return (s.right != null ? `<b>Вариант ${s.right + 1}</b>` : '') + sample(s.answer, s.ru);
  return '';
}

function choice(s, state) {
  const { picked } = state;
  const correct = s.right === picked;
  const listening = s.script != null;
  let task = h(s.title);
  if (listening) {
    task = `<div class="listen">${icon('sound')}Текст ${s.script + 1} · читает учитель</div>` + task +
      '<p>Послушай и запиши номер ответа.</p>';
  } else {
    task += line(s.cue);
    if (s.stage === 0 && s.choices.includes('water')) task += '<p class="hint">Нажми на слово, чтобы узнать его значение.</p>';
  }
  const options = s.choices.map((key, i) => {
    const status = picked === i ? (correct ? 'right' : 'wrong') : '';
    return `<button type="button" class="option ${status}" data-action="pick" data-value="${i}" ${correct ? 'disabled' : ''}>
      <b>${i + 1}</b>${art[key] ? picture(key) : key}
    </button>`;
  }).join('');
  task += `<div class="options ${art[s.choices[0]] ? 'images' : 'text'}">${options}</div>`;
  if (picked == null) return task;
  return task + (correct
    ? `<div class="success">${icon('tick')}Верно!${listening ? ' Повтори всю фразу.' : ''}</div>${sample(s.answer, s.ru)}`
    : `<p class="retry">Попробуй ещё. ${s.tip}</p>`);
}

function build(s, state) {
  const keys = tokens(s.pattern);
  const used = state.used;
  const error = used.findIndex((key, i) => key !== i);
  const done = error < 0 && used.length === keys.length;
  const clues = s.pattern.split('|').flatMap((part, i) => tokens(part).map(() => labels[i]));
  let text = h(s.title, s.ru) + '<p class="hint">Начни с «я». Нажимай слова по порядку.</p>';
  if (done) return text + model(s.pattern) + `<div class="success">${icon('tick')}Готово! Прочитай вслух.</div>`;
  text += `<div class="assembled">${used.length ? line(used.map(i => keys[i]).join(' ')) : '<span>Здесь появится твоя фраза</span>'}</div>
    <div class="bank">${s.order.map(i => `<button type="button" lang="zh-Hans" data-action="add" data-value="${i}" ${used.includes(i) ? 'disabled' : ''}>${keys[i]}</button>`).join('')}</div>`;
  if (error !== -1) {
    text += `<p class="retry">${error === 0 ? 'Сегодня ставим «я» первым.' : `Подумай, что идёт дальше. ${clues[error]}`}</p>`;
  }
  return text + (used.length ? btn('undo', icon('undo') + 'Убрать слово', 'outline') : '');
}

function memory(s, state) {
  const { phase } = state;
  const pics = s.pics.map((pic, i) => i === s.missing && phase === 1 ?
    '<div class="unknown">?</div>' : picture(pic, phase === 2 && i === s.missing ? 'found' : '')).join('');
  return h(['Запомните картинки', 'Что исчезло?', 'Проверяем догадку'][phase]) +
    roles(s.round, 'слово', 'фраза с местом', 'добавь время') +
    `<div class="film count-${s.pics.length}">${pics}</div>` +
    (phase === 2 ? (state.shown ? '' : line(s.key)) + show(state, sample(s.answer, s.ru), 'Пример фразы')
      : btn('advance', phase === 0 ? 'Спрятать картинку' : 'Открыть картинку', 'primary'));
}

function secret(s, state) {
  const { day, places, actions, place, action, result } = route(s.round);
  const { phase, opened, votes, mistake } = state;
  const roleNames = ['Календарь', 'Карта', 'Дневник'];
  const badges = roles(s.round, ...roleNames);
  if (phase < 3) {
    const who = seat(s.round, phase);
    if (!opened) return h(`Секрет № ${phase + 1} из 3`) + badges +
      `<div class="private">${icon('lock')}<h2>Смотрит только игрок ${who}</h2><p>Другие игроки отворачиваются. Запиши подсказку и закрой карточку.</p></div>` +
      btn('secret', 'Открыть секрет', 'primary');
    const card = phase === 0 ? line(day + ' 放学 后') : (phase === 1 ? places : actions).map(([a, b]) =>
      `<div class="mapping">${line((phase === 2 ? '在 ' : '') + a)}${icon('next')}${line((phase === 1 ? '在 ' : '') + b)}</div>`
    ).join('');
    return h(`${who} · ${roleNames[phase]}`, phase ? 'Перепиши обе строки. Какая нужна, узнаешь от друга.' : 'Запиши, когда закончились уроки.') +
      `<div class="secret-card">${card}</div>` + btn('advance', icon('lock') + 'Скрыть карточку', 'primary');
  }
  if (phase === 3) {
    return h('Соберите день лисёнка') + badges +
      `<div class="relay">
        <p><b>${seat(s.round)}</b> Назови день и добавь «после школы».</p>
        <p><b>${seat(s.round, 1)}</b> Повтори время и найди по нему место.</p>
        <p><b>${seat(s.round, 2)}</b> Повтори место и назови действие.</p>
      </div>
      <p>Все запишите по одной детали со слуха. Игрок ${seat(s.round)}, скажи всю фразу от лица лисёнка.</p>` +
      btn('advance', 'Сверить по частям', 'primary');
  }
  if (votes.length === 3) return h('Расписание собрано!', 'Прочитайте вместе. Сверьте записи в тетрадях.') + model(result);
  const i = votes.length;
  const choices = [places.map(row => row[0]), actions.map(row => '在 ' + row[0]), actions.map(row => row[1])][i];
  const right = [day, '在 ' + place, action][i];
  return h(['Какой день вы услышали?', 'Где был лисёнок?', 'Что он делал?'][i], `Игрок ${seat(s.round, i + 1)}, выбери по ответу друга.`) +
    `<div class="vote">${choices.map(str => `<div>${line(str)}${btn('vote', 'Выбрать', 'soft', str === right ? 'yes' : 'no')}</div>`).join('')}</div>` +
    (mistake ? '<p class="retry">Попроси друга ещё раз прочитать его подсказку.</p>' : '');
}

function dialogue(s, state) {
  const [day, when, pics, endings] = dialogues[s.round];
  const picks = pics.map((key, i) => `<button type="button" class="option ${state.picked === i ? 'selected' : ''}" data-action="pick" data-value="${i}"><b>${i + 1}</b>${picture(key)}</button>`).join('');
  return h(`Что ты делаешь ${when}?`) + roles(s.round, 'спроси', 'ответь', 'выбери на слух') +
    (state.picked == null ? line(`你 ${day} 放学 后 做 什么？`) +
    '<p>Загадай один кадр и ответь целой фразой. Послушав, друг нажмёт на картинку.</p>' : '') +
    `<div class="options images">${picks}</div>` +
    (state.picked != null ? sample(`我 ${day} 放学 后 ${endings[state.picked]}。`, 'Совпало? Если нет, уточните место и действие.') : '');
}

export function activity(s, state) {
  switch (s.type) {
    case 'word':
      return split(s.pic, `<div class="caption">Слово ${s.round + 1} из ${vocabulary.length}</div>` +
        line(s.key, 'big') + `<div class="sound">${pinyin(s.key)}</div><h1>${s.meaning}</h1>
        <p>Повтори за учителем. ${s.gesture}</p>`);
    case 'say': {
      const phrase = h(s.title, s.prompt) +
        (s.cue ? line(s.cue) : '') + show(state, sample(s.answer, s.ru));
      return s.pic ? split(s.pic, phrase) : phrase;
    }
    case 'choice': return choice(s, state);
    case 'bridge':
      return split(s.pic, h(s.title) + `<div class="equation">${line('放学')}+${line('后')}</div>
        <p>Уроки закончились. Добавь «после».</p>` + show(state, sample(s.answer, s.ru)));
    case 'model':
      return h(s.title, s.pattern.includes('||') ? `<span class="place-rule">${zh('在')} + место</span> ставим перед действием.` : s.prompt) + picture(s.pic, 'spot') + model(s.pattern) + `<p class="translation">${s.ru}</p>`;
    case 'build': return build(s, state);
    case 'memory': return memory(s, state);
    case 'secret': return secret(s, state);
    case 'example':
      return h('Сыграйте разговор вдвоём', 'Третий слушает. Кто рисует, а кто делает уроки?') +
        conversation() + show(state, '<p>Второй собеседник рисует. Первый делает задание.</p>');
    case 'talk': return dialogue(s, state);
    case 'story':
      return h('Три кадра, один рассказ', 'Прочитайте за лисёнка по одной фразе. В последней найдите слово «вечером».') +
        `<div class="strip">${['homework', 'draw', 'tv'].map((pic, i) => `<div>${picture(pic)}${line(story[i])}</div>`).join('')}</div>`;
    case 'sketch':
      return h('Нарисуй свой день', 'Придумай три кадра в тетради. Выбери будний день.') +
        `<div class="sketch">${['После школы', 'Потом', 'Вечером'].map((label, i) => `<div><b>${i + 1}</b>${icon('pen')}${label}</div>`).join('')}</div>` +
        '<p>Подпиши каждый кадр по-китайски. В первой фразе укажи день, время и место. Пока никому не показывай!</p>';
    case 'tell':
      return h(`История игрока ${seat(s.round)}`, 'Закрой подписи и расскажи о своём дне тремя фразами.') +
        roles(s.round, 'расскажи', 'запиши день и место', 'зарисуй три действия') +
        `<div class="focus-box">${state.shown ? solution(s) :
          '<h2>Слушатели, что вы узнали?</h2><p>Назовите день, место и действия по порядку. Сравните с рисунками рассказчика.</p>'}</div>` +
        btn('reveal', state.shown ? 'Скрыть пример' : 'Нужен пример');
    case 'finish':
      return split('friends', h('Урок пройден!', 'Теперь каждый может рассказать лисёнку о своём дне.') +
        `<div class="column">${jump(first(10), 'Запасные раунды' + icon('next'), 'primary')}${jump(0, 'Повторить урок', 'soft')}</div>`);
  }
}

export function initial() {
  return { phase: 0, used: [], votes: [], picked: null, opened: false, shown: false, mistake: false };
}

export function interact(s, state, action, value) {
  switch (action) {
    case 'pick': state.picked = Number(value); break;
    case 'reveal': state.shown = !state.shown; break;
    case 'add': {
      const i = Number(value);
      if (state.used.every((key, index) => key === index) && !state.used.includes(i)) state.used.push(i);
      else if (state.used.at(-1) !== state.used.length - 1 && !state.used.slice(0, -1).includes(i)) state.used[state.used.length - 1] = i;
      break;
    }
    case 'undo': state.used.pop(); break;
    case 'advance': state.phase++; state.opened = false; break;
    case 'secret': state.opened = true; break;
    case 'vote':
      state.mistake = value !== 'yes';
      if (!state.mistake) state.votes.push(true);
      break;
  }
}
