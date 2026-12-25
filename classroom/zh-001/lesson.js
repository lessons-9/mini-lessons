import { steps, stages, words } from './content.js?v=6';
import { activity, initial, interact, solution } from './activities.js?v=6';
import { icon, btn, first, group, menu, panelTop, reader, guide, cover, header, parts } from './ui.js?v=6';

const screen = document.querySelector('#screen');
const panel = document.querySelector('#panel');
const gloss = document.querySelector('#gloss');
const nav = document.querySelector('#nav');
const pupils = new URLSearchParams(location.search).has('class');
document.body.dataset.total = steps.length;

let index = -1;
let state = initial();

function forwardButton(s) {
  const unfinished = (s.type === 'album' && state.phase < 3) ||
    (s.type === 'secret' && state.votes.length < 3) || (s.type === 'memory' && state.phase < 2);
  if (unfinished) return btn('next', 'Пропустить', 'bare skip');
  const last = index === steps.length - 1 || s.type === 'finish';
  return btn('next', last ? 'К началу' : 'Дальше' + icon('next'), 'primary');
}

function page() {
  const s = steps[index];
  if (!s) return index === -2 ? reader() : cover();
  const count = group(s.stage).length;
  const number = index - first(s.stage) + 1;
  let turn = '';
  if (s.stage === 0 || s.stage === 3 || s.stage === 4 || s.stage === 1) {
    const player = s.stage === 1 ? (number - 1) % 3 + s.round : number - 1;
    turn = `<span class="turn">Ход ${player % 3 + 1}</span>`;
  }
  return `<section class="paper task">
    <div class="status">
      <div class="stage-title">${stages[s.stage][0]}${turn}</div>
      <span>${number} из ${count}</span>
    </div>
    <div class="track"><div style="width:${100 * number / count}%"></div></div>
    <div class="work activity-${s.type}" aria-live="polite">${activity(s, state, pupils)}</div>
    <div class="footer">
      ${btn('prev', icon('back') + 'Назад', 'outline')}
      ${btn('reset', icon('again') + 'Повторить', 'bare')}
      ${forwardButton(s)}
    </div>
  </section>`;
}

function render() {
  if (gloss.open) gloss.close();
  if (panel.open) panel.close();
  // Keep the original link to the introduction usable.
  if (location.hash === '#xiaohong') history.replaceState(null, '', '#hello');
  const hash = location.hash;
  const n = steps.findIndex(step => '#' + step.id === hash);
  index = !pupils && hash === '#scripts' ? -2 : steps[n] ? n : -1;
  state = initial();
  nav.innerHTML = header(index === -1, pupils);
  screen.innerHTML = page();
  document.body.dataset.step = index === -2 ? 'scripts' : index + 1;
  window.scrollTo(0, 0);
  screen.focus({ preventScroll: true });
}

function go(i) {
  const hash = steps[i] ? '#' + steps[i].id : '#home';
  if (location.hash === hash) render();
  else location.hash = hash;
}
function next() {
  go(steps[index]?.type === 'finish' ? -1 : index + 1);
}
function display(dialog, heading, content) {
  dialog.innerHTML = panelTop(heading, dialog.id) + content;
  dialog.showModal();
  dialog.scrollTop = 0;
}
async function copyLink(el) {
  const url = new URL('#scripts', location.href).href;
  try {
    await navigator.clipboard.writeText(url);
    el.innerHTML = icon('tick') + 'Ссылка скопирована';
  } catch {
    const field = document.createElement('input');
    field.readOnly = true;
    field.value = url;
    field.setAttribute('aria-label', 'Скопируйте ссылку');
    el.replaceWith(field);
    field.select();
  }
}

document.addEventListener('click', event => {
  const el = event.target.closest('button');
  if (!el) {
    if (event.target.matches('dialog')) {
      const r = event.target.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) event.target.close();
    }
    return;
  }
  const { action, value } = el.dataset;
  const s = steps[index];
  switch (action) {
    case 'start': return go(0);
    case 'jump': return go(Number(value));
    case 'prev': return go(index - 1);
    case 'next': return next();
    case 'reset': return render();
    case 'stages': return display(panel, 'Этапы урока', menu(index));
    case 'teacher': return pupils ? undefined : display(panel, 'Учителю', guide(s, s && solution(s)));
    case 'copy': return copyLink(el);
    case 'close': return el.closest('dialog').close();
    case 'word': {
      const [sound, meaning] = words[value];
      return display(gloss, `<span lang="zh-Hans">${value}</span>`,
        `<div class="sound">${sound}</div><p>${meaning}</p>` + parts(value));
    }
    default: {
      if (!s) return;
      interact(s, state, action, value);
      const box = screen.querySelector('.work');
      box.innerHTML = activity(s, state, pupils);
      screen.querySelector('.footer [data-action="next"]').outerHTML = forwardButton(s);
      const target = box.querySelector('.success, .retry, .sample, .model');
      if (target) target.scrollIntoView({ block: 'nearest' });
      else if (['secret', 'advance', 'vote'].includes(action)) window.scrollTo(0, 0);
    }
  }
});

window.addEventListener('hashchange', render);
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || panel.open || gloss.open || index === -2 || e.repeat) return;
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft' && index >= 0) go(index - 1);
});
render();
