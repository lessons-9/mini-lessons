const art = {
  ruler: { blue: "blue-ruler", green: "green-ruler" },
  pencil: { blue: "blue-pencil", green: "green-pencil", orange: "orange-pencil" },
  pizza: { default: "pizza" },
  game: { default: "game" },
  book: { default: "book" },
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

function node(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  if (value) element.textContent = value;
  return element;
}

function rating(points, outOf) {
  const bar = node("span", "measurement-rating");
  bar.setAttribute("aria-hidden", "true");
  for (let index = 0; index < outOf; index++) {
    const mark = node("span", "measurement-mark");
    if (index < points) mark.dataset.filled = "true";
    bar.append(mark);
  }
  return bar;
}

function visual(type, mode, entries, cue) {
  const panel = node("div", "measurement-visual");
  panel.dataset.mode = mode;
  panel.dataset.count = String(entries.length);
  panel.dataset.object = type;
  if (cue !== undefined) {
    const compact = cue.trim().replace(/^[\s.,;:]+|[\s,;:]+$/gu, "");
    if (compact) panel.dataset.cue = compact;
    else panel.dataset.hideCue = "true";
  }
  for (const { id, color, value, unit, extent, maximum, focus } of entries) {
    const item = node("div", "measurement-item");
    if (id) item.dataset.item = id;
    if (color) item.dataset.color = color;
    if (focus) item.dataset.focus = "true";
    const figure = node("div", "measurement-art");
    const picture = node("img", "measurement-image");
    picture.src = `./art/${art[type][color] || art[type].default}.webp`;
    const colorName = type === "ruler" ? colors[color]?.replace(/ый$/u, "ая").replace(/ий$/u, "яя") : colors[color];
    picture.alt = id ? "" : colorName ? `${colorName} ${nouns[type].toLowerCase()}` : nouns[type];
    picture.draggable = false;
    if (extent !== undefined) {
      item.style.setProperty("--extent", `${Math.round(extent * 100)}%`);
      figure.style.setProperty("--extent", `${Math.round(extent * 100)}%`);
    }
    figure.append(picture);
    const caption = node("div", "measurement-caption");
    if (id) caption.append(node("strong", "measurement-label", id));
    if (value !== undefined) caption.append(node("span", "measurement-value", `${value} ${unit}`));
    if (mode === "score") caption.append(rating(value, maximum));
    if (extent !== undefined && value !== undefined) figure.append(node("span", "measurement-scale"));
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
      extent: mode === "length" && max > 0 ? quantity.value / max : undefined,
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

function objectGroup(type, text) {
  const labels = labelledTerms(text, type);
  if (/\bthan\b/iu.test(text)) {
    if (labels.length === 2) return visual(type, "items", labels.map(id => ({ id })));
    if (/\bthis (?:game|book)\b.*\bthan that one\b/iu.test(text)) {
      return visual(type, "items", (type === "book" ? ["Эта", "Та"] : ["Эта игра", "Та игра"]).map(id => ({ id })));
    }
    return null;
  }
  if (labels.length && /\b(?:most|best|worst)\b/iu.test(text)) {
    return visual(type, "items", ["A", "B", "C"].map(id => ({ id })));
  }
  if (/\b(?:in|on) the book\b|\bthis (?:game|book)\b/iu.test(text)) return visual(type, "items", [{}]);
  return null;
}

function sampleRatings(type, text, table) {
  const labels = labelledTerms(text, type);
  const ids = /\bthan\b/iu.test(text) ? labels : /\b(?:best|worst)\b/iu.test(text) ? Object.keys(table) : [];
  if (ids.length < 2 || !ids.every(id => table[id] !== undefined)) return null;
  return visual(type, "score", ids.map(id => ({ id, value: table[id], unit: "из 5", maximum: 5 })));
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
    return sampleRatings("pizza", text, ratedPizzas) ?? (/\bthis pizza\b/iu.test(text) ? visual("pizza", "items", [{}]) : null);
  }
  if (/\bgame\b/iu.test(text)) return sampleRatings("game", text, ratedGames) ?? objectGroup("game", text);
  if (/\bbook\b/iu.test(text)) return objectGroup("book", text);
  return null;
}

export function comparisonVisual(topic, step, exercise) {
  if (step.kind !== "exercise") {
    return illustratedSample(step.kind === "word" ? step.word?.[4] ?? "" : step.group?.example?.[0] ?? "");
  }
  const question = exercise ?? topic.exercises[step.exerciseIndex];
  if (!question) return null;
  const { prompt, cue = "" } = question;
  for (const [type, pattern] of Object.entries(objects)) {
    if (!pattern.test(`${prompt} ${cue}`)) continue;
    const ratings = quantified(type, "score", prompt, cue);
    if (ratings) return ratings;
    if (type === "book" || type === "pencil") {
      const measured = quantified(type, "length", prompt, cue);
      if (measured) return measured;
    }
    if (type === "game" || type === "book") {
      const contextual = objectGroup(type, prompt);
      if (contextual) return contextual;
    }
  }
  if (/\bThe blue ruler is ___/iu.test(prompt) && !/\bthan\b/iu.test(prompt)) {
    return visual("ruler", "items", [{ color: "blue" }]);
  }
  if (/\bThis tree is ___/iu.test(prompt)) return trees();
  if (topic.id === "basics" && step.exerciseIndex === 6 && /самое высокое дерево/iu.test(cue)) return trees(true);
  if (/\bThis is the ___ pencil\b/iu.test(prompt) && /\bshort\b/iu.test(cue)) return pencilSet("shortest");
  if (topic.id === "basics" && step.exerciseIndex === 5 && /зел[её]н/iu.test(cue)) {
    return visual("ruler", "length", [{ color: "green", extent: 2 / 3 }, { color: "blue", extent: 1 }]);
  }
  return null;
}
