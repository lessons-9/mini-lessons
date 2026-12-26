import { steps, words } from './content.js?v=8';
import { guide } from './ui.js?v=8';
import { solution } from './activities.js?v=8';

const board = document.querySelector('#board');
const notes = document.querySelector('#notes');
const setup = document.querySelector('#setup');
const hide = document.querySelector('#hide');
const meaning = document.querySelector('#meaning');
const exit = document.querySelector('#exit');
let current;

function showNotes() {
  if (innerWidth < 960) return;
  setup.hidden = true;
  notes.innerHTML = guide(current, current && solution(current), true);
  notes.hidden = hide.hidden = false;
  notes.scrollTop = 0;
  meaning.hidden = true;
}

function conceal() {
  notes.hidden = hide.hidden = meaning.hidden = true;
  notes.replaceChildren();
  setup.hidden = false;
}

function sync() {
  const hash = board.contentWindow.location.hash;
  current = steps.find(s => '#' + s.id === hash);
  const target = current ? hash : '#home';
  exit.href = './' + target;
  if (location.hash !== target) history.replaceState(null, '', target);
  if (!notes.hidden) showNotes();
}

// The lesson runs unchanged in a separate viewport. Its menus and popovers
// cannot spill across the divider. No teacher content is sent into the frame.
board.addEventListener('load', () => {
  board.contentWindow.addEventListener('hashchange', sync);
  sync();
});
board.src = './?class' + (location.hash === '#scripts' ? '#home' : location.hash);
window.addEventListener('hashchange', () => {
  if (board.contentWindow.location.hash !== location.hash) {
    board.contentWindow.location.replace('./?class' + location.hash);
  }
});
window.addEventListener('resize', conceal);
document.querySelector('#show').addEventListener('click', showNotes);
hide.addEventListener('click', conceal);
notes.addEventListener('click', event => {
  const word = event.target.closest('[data-action="word"]')?.dataset.value;
  if (!word) return;
  const [sound, ru] = words[word];
  meaning.innerHTML = `<span lang="zh-Hans">${word}</span> · ${sound} · ${ru}`;
  meaning.hidden = false;
});
meaning.addEventListener('click', () => { meaning.hidden = true; });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') conceal();
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    const child = board.contentWindow;
    child.document.dispatchEvent(new child.KeyboardEvent('keydown', { key: event.key }));
  }
});
