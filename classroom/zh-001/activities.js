import { art, words, dialogues, schedules, vocabulary, story, clues } from './content.js?v=9';
import { line, zh, tokens, labels, picture, split, btn, icon, jump, first, model, pinyin, parts } from './ui.js?v=9';

const h = (text, detail = '') => `<h1>${text}</h1>${detail ? `<p>${detail}</p>` : ''}`;
const seat = (round, offset = 0) => (round + offset) % 3 + 1;
function roles(round, ...jobs) {
  return `<div class="roles">${jobs.map((job, i) => `<span><b>${seat(round, i)}</b>${job}</span>`).join('')}</div>`;
}
const sample = (str, ru, focus) => `<div class="sample">${line(str, '', focus)}${ru ? `<p>${ru}</p>` : ''}</div>`;
const answer = s => sample(s.answer, s.ru, s.focus || s.key);
const show = (state, content, label = 'Показать ответ', close = 'Скрыть ответ') =>
  state.shown ? content + btn('reveal', close, 'bare') : btn('reveal', icon('eye') + label);

function illustrated(rows) {
  return `<div class="examples">${rows.map(([pic, text, ru, focus]) =>
    `<div class="illustrated">${picture(pic)}${sample(text, ru, focus)}</div>`
  ).join('')}</div>`;
}

function comparison(s) {
  const { days, after } = s.change;
  const visual = i => days ? `<span class="calendar">${days[i]}</span>` : picture(i ? after : s.pic);
  return `<div class="examples">
    <div class="illustrated">${visual(0)}${line(s.cue)}</div>
    <div class="illustrated">${visual(1)}${answer(s)}</div>
  </div>`;
}

function chatTurn(speaker, messages, scene) {
  const avatar = speaker === 'bear' ? 'bear-card' : 'portrait';
  return `<div class="turn-${speaker}">
    ${scene ? picture(scene, 'action-pic') : picture(avatar, 'avatar')}
    <div class="messages">${messages}</div>
  </div>`;
}

const question = day => chatTurn('bear', line(`你 ${day} 放学 后 做 什么？`));

function conversation(shown) {
  const action = (start, verb) => line(start + ' ' + verb + '。', '', shown ? verb : '');
  return `<div class="chat">
    ${question('星期五')}
    ${chatTurn('panda', action('我 星期五 放学 后 在 家', '画画') + line('你 呢？'), shown && 'draw')}
    ${chatTurn('bear', action('我 在 家', '做 作业'), shown && 'bear-homework')}
  </div>`;
}

function route(round) {
  const { day, places, actions } = schedules[round];
  const place = places.find(([d]) => d === day)[1];
  const action = actions.find(([p]) => p === place)[1];
  return { day, places, actions, place, action, result: `我|${day} 放学 后|在 ${place}|${action}` };
}

export function solution(s) {
  if (s.type === 'secret') return model(route(s.round).result);
  if (s.pattern) return model(s.pattern, s.focus) + `<p>${s.ru}</p>` + (s.retell ? model(s.retell.pattern, '小熊猫') + `<p>${s.retell.ru}</p>` : '');
  if (s.change) return comparison(s);
  if (s.type === 'talk') {
    const { day, reply, choices } = dialogues[s.round];
    return illustrated(choices.map(([pic, fill]) => [pic, `我 ${day} 放学 后 ${reply.replace('_', fill)}。`, '', fill]));
  }
  if (s.type === 'example') return conversation(true);
  if (s.type === 'finish') return line('这 是 小熊猫。', '', '小熊猫') + line('小熊猫 在 家 画画。', '', '在 家');
  if (['album', 'story', 'sketch', 'tell'].includes(s.type)) return illustrated(story);
  if (s.type === 'word') return sample(s.key, s.meaning, s.key);
  if (s.answer) return (s.right != null ? `<b>Вариант ${s.right + 1}</b>` : '') + answer(s);
  return '';
}

function choice(s, state) {
  const { picked } = state;
  const correct = s.right === picked;
  const listening = s.script != null;
  let task = h(s.title);
  if (!correct && listening) {
    task = `<div class="listen">${icon('sound')}Текст ${s.script + 1} · читает учитель</div>` + task +
      '<p>Послушай и запиши номер ответа.</p>';
  } else if (!correct) {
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
    ? `<div class="success">${icon('tick')}Верно!${listening ? ' Повтори всю фразу.' : ''}</div>${answer(s)}`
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
    (phase === 2 ? (state.shown ? '' : line(s.key)) + show(state, answer(s), 'Пример фразы', 'Скрыть пример')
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
    return h(`${who} · ${roleNames[phase]}`, phase ? 'Перепиши обе строки. Какая нужна, узнаешь от друга.' : 'Запиши день и слова «после школы».') +
      `<div class="secret-card">${card}</div>` + btn('advance', icon('lock') + 'Скрыть карточку', 'primary');
  }
  if (phase === 3) {
    return h('Соберите расписание панды') + badges +
      `<div class="relay">
        <p><b>${seat(s.round)}</b> Назови день и добавь «после школы».</p>
        <p><b>${seat(s.round, 1)}</b> Повтори время и найди по нему место.</p>
        <p><b>${seat(s.round, 2)}</b> Повтори место и назови действие.</p>
      </div>
      <p>Все запишите по одной детали со слуха. Игрок ${seat(s.round)}, скажи всю фразу от лица панды.</p>` +
      btn('advance', 'Сверить по частям', 'primary');
  }
  if (votes.length === 3) return h('Расписание собрано!', 'Прочитайте вместе. Сверьте записи в тетрадях.') + model(result);
  const i = votes.length;
  const choices = [places.map(row => row[0]), actions.map(row => '在 ' + row[0]), actions.map(row => row[1])][i];
  const right = [day, '在 ' + place, action][i];
  return h(['Какой день вы услышали?', 'Где была панда?', 'Что она делала?'][i], `Игрок ${seat(s.round, i + 1)}, выбери по ответу друга.`) +
    `<div class="vote">${choices.map(str => `<div>${line(str)}${btn('vote', 'Выбрать', 'soft', str === right ? 'yes' : 'no')}</div>`).join('')}</div>` +
    (mistake ? '<p class="retry">Попроси друга ещё раз прочитать его подсказку.</p>' : '');
}

function dialogue(s, { picked }) {
  const { day, reply, choices } = dialogues[s.round];
  const fill = choices[picked]?.[1];
  const message = `<div class="line" lang="zh-Hans">
    <span class="chunk">${zh(`我 ${day} 放学 后`)}</span>
    <span class="chunk">${zh(reply.replace('_', fill || '_') + '。', fill)}</span>
  </div>`;
  const picks = choices.map(([pic], i) =>
    `<button type="button" class="option${picked === i ? ' selected' : ''}" aria-pressed="${picked === i}" data-action="pick" data-value="${i}"><b>${i + 1}</b>${picture(pic)}</button>`
  ).join('');
  return h('Что ответит панда?') + roles(s.round, 'спроси', 'ответь', 'назови номер') +
    `<div class="chat">${question(day)}${chatTurn('panda', message)}</div>
    <div class="options images">${picks}</div>` +
    (fill ? '<p class="sample">Панда, это твоя картинка?</p>' :
      '<p>Загадай кадр и ответь за панду.</p>');
}

function album(s, { phase, mistake }) {
  if (phase === story.length) {
    return split('reunion', h('Кадры на месте!', 'Назовите день недели. Что делала панда?') +
      '<p class="hint">Дальше прочитайте её рассказ по очереди.</p>');
  }
  const cards = [2, 0, 1].map(i => {
    const done = i < phase;
    return `<button type="button" class="option ${done ? 'right' : ''}" data-action="frame" data-value="${i}" ${done ? 'disabled' : ''}>
      ${picture(story[i][0])}${done ? '<b>' + (i + 1) + '</b>' : ''}
    </button>`;
  }).join('');
  return `<div class="listen">${icon('sound')}Текст ${s.script + 1} · читает учитель</div>` +
    h('Соберите пятницу панды', `Игрок ${phase + 1}, выбери ${['первый', 'второй', 'последний'][phase]} кадр и повтори фразу.`) +
    `<div class="options images">${cards}</div>` +
    (mistake ? '<p class="retry">Послушай фразу ещё раз. Что делает панда?</p>' : '');
}

function riddle(shown) {
  const card = (key, pic) => `<div class="animal">${picture(pic)}${line(key)}
    <span>${words[key][0]}</span><strong>${words[key][1]}</strong></div>`;
  return h('Кто такой «кот-медведь»?', 'Скажи по-китайски сначала «медведь», потом «кот».') +
    `<div class="rebus">${card('熊', 'bear-card')}<span>+</span>${card('猫', 'cat-card')}<span>=</span>
      ${shown ? card('熊猫', 'giant') : '<button type="button" class="mystery" data-action="reveal" aria-label="Открыть ответ">?</button>'}
    </div>` + btn('reveal', shown ? 'Загадать снова' : 'Открыть ответ', shown ? 'soft' : 'primary');
}

function combine(s, { phase, mistake }) {
  const signs = [...s.key];
  if (phase === signs.length) {
    return split(s.pic, `<div class="success">${icon('tick')}Слово собрано!</div>` +
      line(s.key, 'big') + `<div class="sound">${pinyin(s.key)}</div>` + answer(s));
  }
  const slots = signs.map((key, i) => i < phase ? zh(key) : '<span>?</span>').join('');
  const choices = s.order.map(i => `<button type="button" data-action="sign" data-value="${i}"
    lang="zh-Hans" ${i < phase ? 'disabled' : ''}>${signs[i]}</button>`).join('');
  return split(s.pic, h(s.title, 'Выбери знаки по порядку.') +
    `<div class="slots">${slots}</div><div class="bank">${choices}</div>` +
    (mistake ? `<p class="retry">Вспомни «${words[signs[phase]][1]}». Попробуй ещё.</p>` : ''));
}

export function activity(s, state, pupils = false) {
  switch (s.type) {
    case 'riddle': return riddle(state.shown);
    case 'combine': return combine(s, state);
    case 'meet':
      return split(s.pic, line(s.key, 'big') + (state.shown ? '' :
        `<div class="sound">${pinyin(s.key)}</div><h1>${words[s.key][1]}</h1>` +
        parts(s.key, false) + `<p>${s.prompt}</p>`) +
        show(state, answer(s), 'Сказать целиком'));
    case 'album': return album(s, state);
    case 'word':
      if (pupils && s.demo && !state.shown) {
        return split(s.pic, h('Прозвенел звонок!') + btn('reveal', icon('eye') + 'Открыть слово', 'primary'));
      }
      return split(s.pic, `<div class="caption">Слово ${s.round + 1} из ${vocabulary.length}</div>` +
        line(s.key, 'big') + `<div class="sound">${pinyin(s.key)}</div><h1>${s.meaning}</h1>` +
        parts(s.key, false) + `<p>${clues[s.key]?.[2] || s.gesture}</p>`);
    case 'say': {
      if (state.shown && s.change) return h(s.title) + show(state, comparison(s));
      if (s.pattern && state.shown) {
        return `<div class="model-heading">${picture(s.pic, 'spot')}<div>${h('Сверь запись', s.ru)}</div></div>` +
          show(state, model(s.pattern, s.focus));
      }
      const phrase = h(s.title, state.shown ? '' : s.prompt) +
        (s.cue && !state.shown ? line(s.cue) : '') + show(state, state.shown ? answer(s) : '');
      return split(s.pic, phrase);
    }
    case 'choice': return choice(s, state);
    case 'bridge':
      return split(s.pic, h(s.title) + (state.shown ? '' : `<div class="equation">${line('放学')}+${line('后')}</div>
        <p>Уроки закончились. Добавь «после».</p>`) + show(state, answer(s)));
    case 'model': {
      const current = s.retell && state.shown ? s.retell : s;
      const prompt = current !== s ? 'Изменилось только первое слово.' : s.pattern.includes('||')
        ? `<span class="place-rule">${zh('在')} + место</span> ставим перед действием.` : s.prompt;
      const heading = current === s ? h(s.title, prompt) + picture(s.pic, 'spot') :
        `<div class="model-heading">${picture(s.pic, 'spot')}<div>${h('Кто рисует?', prompt)}</div></div>`;
      return heading + model(current.pattern, current !== s ? '小熊猫' : '') +
        `<p class="translation">${current.ru}</p>` +
        (s.retell ? btn('reveal', state.shown ? 'Говорит панда' : 'Расскажи о панде') : '');
    }
    case 'build': return build(s, state);
    case 'memory': return memory(s, state);
    case 'secret': return secret(s, state);
    case 'example':
      return h('Кто рисует, а кто делает уроки?', 'Двое читают, третий отвечает.') +
        conversation(state.shown) + btn('reveal', state.shown ? 'Скрыть ответ' : icon('eye') + 'Показать ответ');
    case 'talk': return dialogue(s, state);
    case 'story':
      return h('Пятница красной панды', 'Прочитайте за панду по одной фразе. В последней найдите слово «вечером».') +
        `<div class="strip">${story.map(([pic, text]) => `<div>${picture(pic)}${line(text)}</div>`).join('')}</div>`;
    case 'sketch':
      return h('Комикс для панды', 'А что делаешь после школы ты? Выбери будний день и нарисуй три кадра.') +
        `<div class="sketch">${['После школы', 'Потом', 'Вечером'].map((label, i) => `<div><b>${i + 1}</b>${icon('pen')}${label}</div>`).join('')}</div>` +
        '<p>Подпиши каждый кадр по-китайски. В первой фразе укажи день, время и место. Пока никому не показывай!</p>';
    case 'tell':
      if (state.shown) return h('Пятница панды') + illustrated(story) + btn('reveal', 'Скрыть пример', 'bare');
      return h(`История игрока ${seat(s.round)}`, 'Закрой подписи и расскажи панде о своём дне тремя фразами.') +
        roles(s.round, 'расскажи', 'запиши день и место', 'зарисуй три действия') +
        '<div class="focus-box"><h2>Слушатели, что вы узнали?</h2><p>Назовите день, место и действия по порядку. Сравните с рисунками рассказчика.</p></div>' +
        btn('reveal', 'Нужен пример');
    case 'finish':
      return split(state.shown ? 'draw' : 'reunion', h('Теперь мы знакомы!', state.shown ? '' : 'Кто это? Расскажи, где она рисует.') +
        (state.shown ? '' : line('这 是 谁？')) + show(state, solution(s)) +
        `<div class="column">${jump(first(10), 'Запасные раунды' + icon('next'), 'primary')}${jump(0, 'Повторить урок', 'soft')}</div>`);
  }
}

export function initial() {
  return { phase: 0, used: [], votes: [], picked: null, opened: false, shown: false, mistake: false };
}

export function interact(s, state, action, value) {
  switch (action) {
    case 'sign':
    case 'frame':
      state.mistake = Number(value) !== state.phase;
      if (!state.mistake) state.phase++;
      break;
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
