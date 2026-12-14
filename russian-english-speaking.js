import { glossToken } from "./glosses.js?v=20";

const translations = new Map([
  ["у нее", "she has"],
  ["светлые", "light"],
  ["волнистые", "wavy"],
  ["волосы", "hair"],
  ["этот", "this"],
  ["это", "this"],
  ["эта", "this"],
  ["та", "that"],
  ["карандаш", "pencil"],
  ["самый длинный", "is the longest"],
  ["в наборе", "in the set"],
  ["дерево", "tree"],
  ["самое высокое", "is the tallest"],
  ["в парке", "in the park"],
  ["игра", "game"],
  ["игры", "game"],
  ["лучше", "is better than"],
  ["хуже всех", "is the worst"],
  ["головоломка", "puzzle"],
  ["проще", "is easier"],
  ["той", "than that one"],
]);

const normalize = text => text.toLowerCase().replaceAll("ё", "е").replace(/\s+/gu, " ");
const longest = Math.max(...[...translations.keys()].map(label => label.split(" ").length));

export function russianEnglishSpeakingCue(text) {
  const fragment = document.createDocumentFragment();
  const words = [...text.matchAll(/[а-яё]+/giu)];
  fragment.append(text.slice(0, words[0]?.index ?? text.length));
  for (let index = 0; index < words.length;) {
    const start = words[index].index;
    let next = Math.min(index + longest, words.length);
    let end;
    let label;
    let meaning;
    for (; next > index; next--) {
      const last = words[next - 1];
      end = last.index + last[0].length;
      label = text.slice(start, end);
      meaning = translations.get(normalize(label));
      if (meaning || next === index + 1) break;
    }

    if (meaning === "puzzle") {
      const group = document.createElement("span");
      group.className = "speaking-inline-word";
      const english = document.createElement("span");
      english.className = "speaking-inline-translation";
      english.lang = "en";
      english.textContent = "(puzzle)";
      group.append(label, " ", english);
      fragment.append(group);
    } else {
      fragment.append(meaning ? glossToken(label, meaning, { lang: "ru", meaningLang: "en" }) : label);
    }
    const following = words[next]?.index ?? text.length;
    fragment.append(text.slice(end, following));
    index = next;
  }
  return fragment;
}
