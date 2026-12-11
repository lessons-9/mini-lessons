import { chinese } from "./chinese.js?v=17";
import { glossToken } from "./glosses.js?v=20";

const separateWords = new Set(["一份", "不放", "街上"]);

const words = new Map([
  ...chinese.topics.flatMap(topic => (topic.words ?? []).flatMap(([word, reading, meaning]) =>
    /^[\p{Script=Han}T]+$/u.test(word) && !separateWords.has(word) ? [[word, [reading, meaning]]] : [])),
  ["我", ["wǒ", "я"]],
  ["他", ["tā", "он"]],
  ["她", ["tā", "она"]],
  ["你", ["nǐ", "ты"]],
  ["我们", ["wǒmen", "мы"]],
  ["他们", ["tāmen", "они"]],
  ["她们", ["tāmen", "они (о девочках или женщинах)"]],
  ["哥哥", ["gēge", "старший брат"]],
  ["弟弟", ["dìdi", "младший брат"]],
  ["姐姐", ["jiějie", "старшая сестра"]],
  ["妹妹", ["mèimei", "младшая сестра"]],
  ["和", ["hé", "и"]],
  ["个", ["gè", "счётное слово, например для людей"]],
  ["人", ["rén", "человек"]],
  ["点", ["diǎn", "час (при указании времени)"]],
  ["里", ["lǐ", "внутри, в"]],
  ["天", ["tiān", "день"]],
  ["街", ["jiē", "улица"]],
  ["份", ["fèn", "счётное слово для порций"]],
  ["不", ["bù", "не"]],
  ["茶", ["chá", "чай"]],
  ["绿茶", ["lǜchá", "зелёный чай"]],
  ["汉语", ["Hànyǔ", "китайский язык"]],
  ["汉字", ["hànzì", "иероглифы"]],
  ["面", ["miàn", "в слове 面条 означает «мука» или «тесто»"]],
  ["条", ["tiáo", "полоска; также счётное слово для длинных тонких предметов"]],
  ["吃饭", ["chīfàn", "есть"]],
  ["买单", ["mǎidān", "оплатить счёт. В кафе так просят счёт"]],
  ["点菜", ["diǎncài", "заказывать блюда"]],
  ["吗", ["ma", "частица для вопроса с ответом «да» или «нет»"]],
  ["糖", ["táng", "сахар"]],
  ["星期日", ["xīngqīrì", "воскресенье"]],
  ["星期天", ["xīngqītiān", "воскресенье"]],
  ["的", ["de", "частица. Ставится после владельца или описания"]],
  ["这", ["zhè", "это, этот (рядом)"]],
  ["那", ["nà", "то, тот (вдалеке)"]],
  ["是", ["shì", "быть, являться"]],
  ["有", ["yǒu", "иметь, есть"]],
]);

const longest = Math.max(...Array.from(words.keys(), word => word.length));

function* splitText(text) {
  for (let start = 0; start < text.length;) {
    let end = Math.min(start + longest, text.length);
    while (end > start && !words.has(text.slice(start, end))) end--;
    if (end === start) {
      const character = String.fromCodePoint(text.codePointAt(start));
      yield [character];
      start += character.length;
      continue;
    }
    const word = text.slice(start, end);
    yield [word, words.get(word)];
    start = end;
  }
}

export function chineseGlossedText(text) {
  const fragment = document.createDocumentFragment();
  for (const [word, entry] of splitText(text)) {
    if (!entry) fragment.append(word);
    else {
      const [reading, meaning] = entry;
      fragment.append(glossToken(word, meaning, { lang: "zh", reading }));
    }
  }
  return fragment;
}

const contextualTones = new Map([["一份", "yí"], ["一天", "yì"], ["不放", "bú"]]);

export function chineseReading(text) {
  if (!text || !/\p{Script=Han}/u.test(text)) return "";
  const parts = Array.from(splitText(text));
  return parts.map(([word, entry], index) =>
    contextualTones.get(word + (parts[index + 1]?.[0] ?? "")) ?? entry?.[0].split(" / ")[0] ?? word,
  ).join(" ").replace(/\s+([，。？！、,!?])/gu, "$1").replace(/[，、]/gu, ",").replace(/。/gu, ".")
    .replace(/？/gu, "?").replace(/！/gu, "!").replace(/\s+/gu, " ").trim();
}
