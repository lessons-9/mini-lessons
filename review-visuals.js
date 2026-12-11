import { glossedExample } from "./glosses.js?v=20";

const reviewers = {
  A: { name: "Milo", avatar: "a" },
  B: { name: "Pip", avatar: "b" },
  C: { name: "Bo", avatar: "c" },
};

const products = { game: "Игра", pizza: "Пицца", book: "Книга", puzzle: "Головоломка", result: "Результат" };
const comments = {
  game: [
    "I did not like it.",
    "This game is boring.",
    "This game is OK.",
    "This game is fun!",
    "I love this game!",
  ],
  pizza: [
    "It was cold.",
    "Too much salt.",
    "It was OK.",
    "Very tasty!",
    "I want more!",
  ],
  book: [
    "I did not like the story.",
    "I got bored.",
    "The story was OK.",
    "The story was fun!",
    "I love this story!",
  ],
  puzzle: [
    "I did not like it.",
    "I got bored.",
    "It was OK.",
    "It was fun!",
    "I love it!",
  ],
};

function node(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function stars(value, maximum) {
  const strip = node("span", "review-stars");
  strip.setAttribute("role", "img");
  strip.setAttribute("aria-label", `Оценка: ${value} из ${maximum}`);
  for (let index = 0; index < maximum; index++) {
    const star = node("span", "review-star");
    star.setAttribute("aria-hidden", "true");
    star.dataset.filled = String(index < value);
    strip.append(star);
  }
  return strip;
}

export function reviewVisual(type, entries) {
  if (!Object.hasOwn(products, type) || !entries.length) return null;
  const panel = node("div", "review-visual");
  panel.dataset.count = String(entries.length);
  panel.setAttribute("role", "list");
  panel.setAttribute("aria-label", type === "result" ? "Результаты" : "Отзывы");

  for (const { id, value, maximum, length, label, focus } of entries) {
    const reviewer = reviewers[id];
    if (!reviewer || !Number.isInteger(maximum) || maximum < 1 || maximum > 5 || !Number.isInteger(value) || value < 0 || value > maximum) return null;
    const item = node("div", "review-card");
    item.setAttribute("role", "listitem");
    item.dataset.reviewer = id;
    if (focus) item.classList.add("review-focus");
    const title = node("div", "review-main");
    title.append(node("strong", "review-product", label || `${products[type]} ${id}`));
    if (length) title.append(node("span", "review-length", `${length.value} ${length.unit}`));
    if (type === "result") {
      item.classList.add("review-result");
      item.append(title, stars(value, maximum));
      panel.append(item);
      continue;
    }

    const meta = node("div", "review-meta");
    const avatar = node("img", "review-avatar");
    avatar.src = `./art/reviewer-${reviewer.avatar}.webp`;
    avatar.alt = "";
    avatar.width = 40;
    avatar.height = 40;
    avatar.draggable = false;
    const details = node("div", "review-details");
    const author = node("span", "review-author", reviewer.name);
    author.lang = "en";
    details.append(author, stars(value, maximum));
    meta.append(avatar, details);

    item.append(title, meta);
    if (comments[type]) {
      const text = comments[type][Math.max(1, Math.round(value * 5 / maximum)) - 1];
      const quote = node("p", "review-copy");
      quote.lang = "en";
      quote.append(glossedExample(text));
      item.append(quote);
    }
    panel.append(item);
  }
  return panel;
}
