const meanings = {
  a: "ставим перед названием одного предмета, если неважно или пока неясно, о каком именно речь",
  an: "то же, что a. Выбираем an, когда следующее слово начинается с гласного звука",
  alex: "Алекс",
  and: "и",
  apple: "яблоко",
  apples: "яблоки",
  are: "форма be для нескольких предметов. Обычно отдельно не переводится",
  as: "как",
  bad: "плохой",
  bag: "сумка",
  beautiful: "красивый",
  best: "лучший, лучше всех",
  better: "лучше",
  big: "большой",
  bigger: "больше",
  biggest: "самый большой",
  bike: "велосипед",
  blue: "синий",
  book: "книга",
  books: "книги",
  bored: "мне скучно, заскучал",
  boring: "скучный",
  box: "коробка",
  boy: "мальчик",
  brown: "коричневый",
  bus: "автобус",
  card: "открытка",
  cat: "кот, кошка",
  chocolate: "шоколад",
  cold: "холодный",
  colder: "холоднее",
  coldest: "самый холодный",
  cup: "чашка",
  curly: "кудрявый",
  dark: "тёмный",
  difficult: "трудный",
  did: "в did not показывает прошедшее время",
  dog: "собака",
  easy: "лёгкий, простой",
  easier: "легче",
  easiest: "самый лёгкий",
  english: "английский язык",
  eyes: "глаза",
  flower: "цветок",
  first: "первый",
  from: "от, из",
  fun: "весёлый, увлекательный",
  game: "игра",
  games: "игры",
  girl: "девочка",
  good: "хороший",
  got: "начал, стал",
  "good-looking": "симпатичный, привлекательный",
  green: "зелёный",
  group: "группа",
  hair: "волосы",
  handsome: "красивый, статный",
  happy: "счастливый",
  happier: "счастливее",
  happiest: "самый счастливый",
  has: "«имеет». Ставим после имени человека или после he, she, it, чтобы сказать, что у него есть",
  have: "иметь, у кого-то есть",
  he: "он",
  hero: "герой",
  home: "дом",
  hot: "горячий",
  hotter: "горячее",
  hottest: "самый горячий",
  house: "дом",
  i: "я",
  in: "в, внутри",
  interesting: "интересный",
  is: "ставим после he, she, it или названия одного предмета, чтобы сказать, кто это, какой он или где он",
  it: "это, оно",
  "it's": "это, сокращённо от it is",
  juice: "сок",
  large: "большой",
  leo: "Лео",
  light: "светлый",
  like: "любить, нравиться",
  line: "линия",
  list: "список",
  long: "длинный",
  longer: "длиннее",
  longest: "самый длинный",
  love: "любить, обожать",
  mia: "Мия",
  milk: "молоко",
  mine: "мой, моя, моё",
  more: "перед признаком означает «более»",
  most: "вместе с the означает «самый»",
  much: "много",
  my: "мой, моя, моё",
  new: "новый",
  nice: "приятный, симпатичный",
  nicer: "симпатичнее",
  nicest: "самый симпатичный",
  notebook: "тетрадь",
  not: "не",
  ok: "нормально",
  old: "старый",
  older: "старше",
  oldest: "самый старший",
  on: "на",
  one: "один",
  orange: "оранжевый",
  park: "парк",
  pen: "ручка",
  pencil: "карандаш",
  photo: "фотография",
  picture: "картинка",
  pizza: "пицца",
  pretty: "красивый, милый",
  prettier: "красивее",
  prettiest: "самый красивый",
  prince: "принц",
  puzzle: "головоломка",
  question: "вопрос",
  red: "красный",
  result: "результат",
  room: "комната",
  ruler: "линейка",
  sam: "Сэм",
  salt: "соль",
  school: "школа",
  second: "второй",
  set: "набор",
  she: "она",
  shelf: "полка",
  shop: "магазин",
  short: "короткий, а о росте «невысокий»",
  shorter: "короче, а о росте «ниже»",
  shortest: "самый короткий, а о росте «самый невысокий»",
  small: "маленький",
  smaller: "меньше",
  smallest: "самый маленький",
  soup: "суп",
  story: "сказка, история",
  straight: "прямой",
  tall: "высокий",
  taller: "выше",
  tallest: "самый высокий",
  task: "задание",
  tasty: "вкусный",
  tea: "чай",
  than: "«чем». Ставим прямо перед тем, с чем сравниваем",
  that: "тот, та, то",
  "that's": "это или то, сокращённо от that is",
  the: "ставим перед названием, если понятно, о каком предмете речь. Для «самый» ставим перед формой на -est или перед most",
  these: "эти",
  this: "этот, эта, это",
  those: "те",
  today: "сегодня",
  too: "слишком",
  tree: "дерево",
  trees: "деревья",
  two: "два",
  very: "очень",
  warm: "тёплый",
  warmer: "теплее",
  warmest: "самый тёплый",
  want: "хотеть",
  was: "был, была, было",
  water: "вода",
  wavy: "волнистый",
  we: "мы",
  white: "белый",
  worse: "хуже",
  worst: "худший, хуже всех",
  yellow: "жёлтый",
  young: "молодой, юный",
  younger: "младше",
  youngest: "самый младший",
  your: "твой, твоя, твоё",
  zoo: "зоопарк",
};

const superlatives = new Set([
  "best", "biggest", "coldest", "easiest", "happiest", "hottest", "longest", "most",
  "nicest", "oldest", "prettiest", "shortest", "smallest", "tallest", "warmest", "worst", "youngest",
]);
const labels = new Set(["bag", "book", "card", "game", "juice", "pencil", "pizza", "ruler", "task"]);
const englishWords = /[a-z]+(?:[-'’][a-z]+)*/giu;
let nextTooltip = 0;
let active;

function glossFor(token, previous, following) {
  const word = token.toLowerCase().replaceAll("’", "'");
  if ("ABC".includes(token) && token.length === 1 && (token !== "A" || labels.has(previous))) {
    return "предмет с буквой " + token;
  }
  if (word === "the" && superlatives.has(following)) {
    return "для «самый» ставим the прямо перед формой, например the tallest или the best";
  }
  if ((word === "this" || word === "that") && following === "is") return "это";
  if (word === "more" && previous === "want") return "ещё, больше";
  if (word === "one" && (previous === "that" || previous === "this")) {
    return "заменяет название уже названного предмета";
  }
  if ((word === "long" || word === "short") && following === "hair") {
    return word === "long" ? "длинные" : "короткие";
  }
  if (word === "light" && (following === "hair" || following === "eyes")) return "светлые";
  if (word === "dark" && following === "hair") return "тёмные";
  return Object.hasOwn(meanings, word) ? meanings[word] : undefined;
}

export function closeGloss() {
  if (!active) return;
  const { unit, trigger, popup } = active;
  trigger.setAttribute("aria-expanded", "false");
  trigger.removeAttribute("aria-describedby");
  popup.remove();
  unit.removeAttribute("data-gloss-open");
  active = undefined;
  document.removeEventListener("pointerdown", dismissOutside);
  document.removeEventListener("focusin", dismissOutside);
  document.removeEventListener("keydown", dismissWithKeyboard);
}

function dismissOutside(event) {
  if (active && !active.unit.contains(event.target)) closeGloss();
}

function dismissWithKeyboard(event) {
  if (event.key === "Escape") closeGloss();
}

function toggleGloss(unit, trigger, meaning, reading, meaningLang) {
  const alreadyOpen = active?.trigger === trigger;
  closeGloss();
  if (alreadyOpen) return;

  const popup = document.createElement("span");
  popup.className = "gloss-popover";
  popup.id = "gloss-popover-" + (++nextTooltip);
  popup.lang = meaningLang;
  popup.setAttribute("role", "tooltip");
  popup.setAttribute("aria-live", "polite");
  unit.append(popup);
  if (meaningLang === "zh") {
    const characters = document.createElement("span");
    characters.className = "gloss-han";
    characters.textContent = meaning;
    popup.append(characters);
  }
  if (reading) {
    const pinyin = document.createElement("span");
    pinyin.className = "gloss-reading";
    pinyin.lang = "zh-Latn-pinyin";
    pinyin.textContent = reading;
    popup.append(pinyin);
  }
  if (meaningLang !== "zh") popup.append(document.createTextNode(meaning));
  trigger.setAttribute("aria-expanded", "true");
  trigger.setAttribute("aria-describedby", popup.id);
  unit.setAttribute("data-gloss-open", "");
  active = { unit, trigger, popup };
  trigger.dispatchEvent(new CustomEvent("lesson-gloss-opened", { bubbles: true }));

  const card = unit.closest(".flow-card, .flow-screen");
  if (card) {
    const box = card.getBoundingClientRect();
    const bounds = popup.getBoundingClientRect();
    const left = Math.max(box.left, 0) + 10;
    const right = Math.min(box.right, document.documentElement.clientWidth) - 10;
    const shift = bounds.left < left ? left - bounds.left : Math.min(0, right - bounds.right);
    if (shift) popup.style.setProperty("--gloss-shift", shift + "px");
  }

  document.addEventListener("pointerdown", dismissOutside);
  document.addEventListener("focusin", dismissOutside);
  document.addEventListener("keydown", dismissWithKeyboard);
}

export function glossToken(text, meaning, { lang, reading, meaningLang = "ru" } = {}) {
  const unit = document.createElement("span");
  unit.className = "gloss-unit";
  const trigger = document.createElement("button");
  trigger.className = "gloss-token";
  trigger.type = "button";
  if (lang) trigger.lang = lang;
  trigger.setAttribute("aria-expanded", "false");
  trigger.textContent = text;
  trigger.addEventListener("click", () => toggleGloss(unit, trigger, meaning, reading, meaningLang));
  unit.append(trigger);
  return unit;
}

export function glossedExample(text) {
  const fragment = document.createDocumentFragment();
  const tokens = [...text.matchAll(englishWords)];
  let cursor = 0;
  tokens.forEach(([token], index) => {
    const start = tokens[index].index;
    if (start > cursor) fragment.append(text.slice(cursor, start));
    cursor = start + token.length;
    const meaning = glossFor(token, tokens[index - 1]?.[0].toLowerCase() ?? "", tokens[index + 1]?.[0].toLowerCase() ?? "");
    if (!meaning) {
      fragment.append(token);
      return;
    }

    fragment.append(glossToken(token, meaning));
  });
  if (cursor < text.length) fragment.append(text.slice(cursor));
  return fragment;
}
