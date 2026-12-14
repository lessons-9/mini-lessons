import { reviewVisual } from "./review-visuals.js?v=20";

const art = {
  ruler: { blue: "blue-ruler", green: "green-ruler" },
  pencil: { blue: "blue-pencil", green: "green-pencil", orange: "orange-pencil" },
  pizza: { default: "pizza" },
  tree: { default: "tree" },
};

const colors = { blue: "Синий", green: "Зелёный", orange: "Оранжевый" };
const nouns = { ruler: "Линейка", pencil: "Карандаш", pizza: "Пицца", game: "Игра", book: "Книга", tree: "Дерево" };
const objects = {
  pencil: /\bpencils?\b|карандаш/iu,
  pizza: /\bpizzas?\b|пицц/iu,
  game: /\bgames?\b|игр[ауеы]/iu,
  book: /\bbooks?\b|книг/iu,
};
const ratedPizzas = { A: 5, B: 3, C: 1 };
const ratedGames = { A: 2, B: 5, C: 4 };
const interestingBooks = { A: 4, B: 2, C: 5 };
const booksByPages = { 20: "book-thin", 40: "book-medium", 60: "book-thick" };

function node(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  if (value) element.textContent = value;
  return element;
}

function visual(type, mode, entries, cue) {
  const books = type === "book" && mode === "length";
  if (books && entries.some(({ value }) => !Object.hasOwn(booksByPages, value))) return null;
  const panel = mode === "score" ? reviewVisual(type, entries) : node("div", "measurement-visual");
  if (!panel) return null;
  panel.dataset.mode = books ? "books" : mode;
  panel.dataset.count = String(entries.length);
  panel.dataset.object = type;
  if (cue !== undefined) {
    const compact = cue.trim().replace(/^[\s.,;:]+|[\s,;:]+$/gu, "");
    if (compact) panel.dataset.cue = compact;
    else panel.dataset.hideCue = "true";
  }
  if (mode === "score") return panel;
  for (const { id, color, value, unit, extent, focus } of entries) {
    const item = node("div", "measurement-item");
    if (id) item.dataset.item = id;
    if (color) item.dataset.color = color;
    if (focus) item.dataset.focus = "true";
    const figure = node("div", "measurement-art");
    if (extent !== undefined) {
      item.style.setProperty("--extent", `${Math.round(extent * 100)}%`);
      figure.style.setProperty("--extent", `${Math.round(extent * 100)}%`);
    }
    const picture = node("img", "measurement-image");
    const asset = books ? booksByPages[value] : art[type][color] || art[type].default;
    const colorName = type === "ruler" ? colors[color]?.replace(/ый$/u, "ая").replace(/ий$/u, "яя") : colors[color];
    picture.alt = id ? "" : colorName ? `${colorName} ${nouns[type].toLowerCase()}` : nouns[type];
    picture.draggable = false;
    if (type === "ruler") {
      const fallback = node("span", "ruler-fallback");
      if (picture.alt) {
        fallback.setAttribute("role", "img");
        fallback.setAttribute("aria-label", picture.alt);
      } else {
        fallback.setAttribute("aria-hidden", "true");
      }
      picture.hidden = true;
      picture.addEventListener("load", () => {
        picture.hidden = false;
        fallback.hidden = true;
      }, { once: true });
      figure.append(fallback);
    }
    picture.src = `./art/${asset}.webp`;
    figure.append(picture);
    const caption = node("div", "measurement-caption");
    if (id) caption.append(node("strong", "measurement-label", books ? `Книга ${id}` : id));
    if (value !== undefined) caption.append(node("span", "measurement-value", `${value} ${unit}`));
    if (type !== "book" && extent !== undefined && value !== undefined) figure.append(node("span", "measurement-scale"));
    item.append(figure);
    if (caption.childNodes.length) item.append(caption);
    panel.append(item);
  }
  return panel;
}

function letterColors(ids) {
  const byLetter = { A: "blue", B: "orange", C: "green" };
  return ids.map(id => byLetter[id]);
}

function numbersFrom(cue, mode) {
  const pattern = mode === "score"
    ? /([A-CАВС])\s*:?\s*(\d+)\s+из\s+(\d+)/giu
    : /([A-CАВС])\s*:?\s*(\d+)\s*(см|страниц[аы]?|стр\.?)(?!\p{L})/giu;
  const latin = { А: "A", В: "B", С: "C" };
  const records = {};
  const remaining = cue.replace(pattern, (_, letter, value, unit) => {
    const id = latin[letter.toUpperCase()] || letter.toUpperCase();
    records[id] = mode === "score"
      ? { value: Number(value), maximum: Number(unit), unit: `из ${unit}` }
      : { value: Number(value), unit };
    return "";
  }).replace(/Оценки(?:\s+за\s+вкус)?\s*:|Оценка\s*:?/giu, "")
    .replace(/(^|\s)[.,;:]+(?=\s|$)/gu, " ").replace(/\s{2,}/gu, " ");
  return { records, remaining };
}

function labelledTerms(text, type) {
  const expression = new RegExp(`\\b${type}\\s+([A-C])\\b`, "giu");
  return [...new Set([...text.matchAll(expression)].map(match => match[1].toUpperCase()))];
}

function quantified(type, mode, prompt, cue) {
  const { records, remaining } = numbersFrom(cue, mode);
  const keys = Object.keys(records);
  if (!keys.length) return null;
  const labels = labelledTerms(prompt, type);
  // A comparative sentence names the two operands. A superlative still needs the entire group.
  const onlyPair = /\bthan\b/iu.test(prompt) && labels.length === 2 && labels.every(id => records[id]);
  const ids = onlyPair ? labels : keys;
  const palette = letterColors(ids);
  const max = Math.max(...ids.map(id => records[id].value));
  const entries = ids.map((id, index) => {
    const quantity = records[id];
    return {
      id, ...quantity,
      color: type === "pencil" ? palette[index] : undefined,
      extent: mode === "length" && type !== "book" && max > 0 ? quantity.value / max : undefined,
    };
  });
  return visual(type, mode, entries, remaining);
}

function coloredLengths(type, text) {
  const colorsInText = [...text.matchAll(new RegExp(`\\b(blue|green|orange)\\s+${type}\\b`, "giu"))]
    .map(match => match[1].toLowerCase());
  const availableColors = colorsInText.filter(color => art[type][color]);
  if (!availableColors.length || (availableColors.length === 1 && /\bthan\b/iu.test(text))) return null;
  if (availableColors.length === 1) return visual(type, "items", [{ color: availableColors[0] }]);
  const before = /\bshorter\b/iu.test(text) ? [2 / 3, 1] : /\blonger\b/iu.test(text) ? [1, 2 / 3] : null;
  if (!before) return null;
  return visual(type, "length", availableColors.slice(0, 2).map((color, index) => ({ color, extent: before[index] })));
}

function sampleRatings(type, text, table) {
  const labels = labelledTerms(text, type);
  const ids = /\bthan\b/iu.test(text) ? labels : /\b(?:best|worst|most interesting)\b/iu.test(text) ? Object.keys(table) : [];
  if (ids.length < 2 || !ids.every(id => table[id] !== undefined)) return null;
  return visual(type, "score", ids.map(id => ({ id, value: table[id], unit: "из 5", maximum: 5 })));
}

function ratedCards(type, entries) {
  return visual(type, "score", entries.map(([id, value, label, focus]) => ({ id, value, maximum: 5, label, focus })));
}

function coloredLines() {
  const visual = node("div", "line-comparison");
  visual.setAttribute("role", "img");
  visual.setAttribute("aria-label", "Зелёная линия короче синей.");
  visual.append(node("span", "line-green"), node("span", "line-blue"));
  return visual;
}

function pencilSet(focus) {
  return visual("pencil", "length", [
    { color: "blue", extent: 1, focus: focus === "longest" },
    { color: "orange", extent: 2 / 3 },
    { color: "green", extent: 1 / 3, focus: focus === "shortest" },
  ]);
}

function trees(tallest = false) {
  return tallest ? visual("tree", "height", [
    { extent: 0.63 }, { extent: 1, focus: true }, { extent: 0.78 },
  ]) : visual("tree", "items", [{}]);
}

function illustratedSample(text) {
  if (/\btree\b/iu.test(text) && /\btaller\b/iu.test(text)) return visual("tree", "height", [
    { id: "1", extent: 1 }, { id: "2", extent: .64 },
  ]);
  if (/\btree\b/iu.test(text) && /\b(?:tall|tallest)\b/iu.test(text)) return trees(/\btallest\b/iu.test(text));
  if (/\bruler\b/iu.test(text)) return coloredLengths("ruler", text);
  if (/\bpencil\b/iu.test(text)) {
    const colored = coloredLengths("pencil", text);
    if (colored) return colored;
    if (/\b(?:the longest|the shortest)\b/iu.test(text)) return pencilSet(/\bthe longest\b/iu.test(text) ? "longest" : "shortest");
    if (/\b(?:this|the) pencil is (?:short|long)\b/iu.test(text)) {
      const short = /\bshort\b/iu.test(text);
      return visual("pencil", "length", [{ color: short ? "green" : "blue", extent: short ? 0.62 : 1 }]);
    }
  }
  if (/\bpizza\b/iu.test(text)) {
    return sampleRatings("pizza", text, ratedPizzas) ?? (/\bthis pizza is good\b/iu.test(text)
      ? ratedCards("pizza", [["A", 4, "Эта пицца"]]) : null);
  }
  if (/\bgame\b/iu.test(text)) return sampleRatings("game", text, ratedGames);
  if (/\bbooks?\b.*\binteresting\b/iu.test(text)) return sampleRatings("book", text, interestingBooks);
  if (/\bthis result is bad\b/iu.test(text)) return ratedCards("result", [["A", 1, "Результат"]]);
  return null;
}

export function comparisonVisual(topic, step, exercise) {
  if (step.kind !== "exercise") {
    return illustratedSample(step.kind === "word" ? step.word?.[4] ?? "" : step.group?.example?.[0] ?? "");
  }
  const question = exercise ?? topic.exercises[step.exerciseIndex];
  if (!question) return null;
  if (topic.id === "review" && step.exerciseIndex === 3) {
    return ratedCards("book", [["A", interestingBooks.A], ["B", interestingBooks.B]]);
  }
  const { prompt, cue = "", visualCue = cue } = question;
  for (const [type, pattern] of Object.entries(objects)) {
    if (!pattern.test(`${prompt} ${cue}`)) continue;
    const ratings = quantified(type, "score", prompt, visualCue);
    if (ratings) return ratings;
    if (type === "book" || type === "pencil") {
      const measured = quantified(type, "length", prompt, visualCue);
      if (measured) return measured;
    }
  }
  if (/\bThe blue ruler is ___/iu.test(prompt) && !/\bthan\b/iu.test(prompt)) {
    return visual("ruler", "items", [{ color: "blue" }]);
  }
  if (/\bThis tree is ___/iu.test(prompt)) return trees();
  if (topic.id === "basics" && step.exerciseIndex === 3 && /tallest/iu.test(prompt)) return trees(true);
  if (topic.id === "basics" && step.exerciseIndex === 6 && /самое высокое дерево/iu.test(cue)) return trees(true);
  if (topic.id === "basics" && step.exerciseIndex === 5 && /зел[её]н/iu.test(cue)) {
    return visual("ruler", "length", [{ color: "green", extent: 2 / 3 }, { color: "blue", extent: 1 }]);
  }
  if (topic.id === "spelling") {
    if (step.exerciseIndex === 5) return pencilSet("shortest");
    if (step.exerciseIndex === 8) return coloredLines();
  }
  if (topic.id === "long-words" && step.exerciseIndex === 0) return ratedCards("book", [["A", 4], ["B", 2]]);
  if ((topic.id === "long-words" && step.exerciseIndex === 3) || (topic.id === "review" && step.exerciseIndex === 7)) {
    return sampleRatings("book", "Book C is the most interesting.", interestingBooks);
  }
  if (topic.id === "good-bad") {
    if (step.exerciseIndex === 4) return ratedCards("result", [["A", 4, "Этот результат"], ["B", 1, "Тот результат"]]);
    if (step.exerciseIndex === 5) return ratedCards("game", [["A", 5, "Эта игра"], ["B", 2, "Та игра"]]);
    if (step.exerciseIndex === 6) return ratedCards("result", [["A", 4], ["B", 1, "Этот результат", true], ["C", 3]]);
    if (step.exerciseIndex === 7) return ratedCards("puzzle", [["A", 2, "Эта головоломка"], ["B", 5, "Та головоломка"]]);
  }
  return null;
}
