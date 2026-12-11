import { chinese } from "./chinese.js?v=13";
import { glossToken } from "./glosses.js?v=11";

const words = new Map([
  ...chinese.topics.flatMap(topic => (topic.words ?? []).flatMap(([word, reading, meaning]) =>
    /^[\p{Script=Han}T]+$/u.test(word) ? [[word, [reading, meaning]]] : [])),
  ["我", ["wǒ", "я"]],
  ["他", ["tā", "он"]],
  ["她", ["tā", "она"]],
  ["你", ["nǐ", "ты"]],
  ["我们", ["wǒmen", "мы"]],
  ["他们", ["tāmen", "они"]],
  ["她们", ["tāmen", "они (о девочках или женщинах)"]],
  ["书", ["shū", "книга"]],
  ["茶", ["chá", "чай"]],
  ["绿茶", ["lǜchá", "зелёный чай"]],
  ["汉语", ["Hànyǔ", "китайский язык"]],
  ["汉字", ["hànzì", "иероглифы"]],
  ["在家", ["zài jiā", "дома"]],
  ["在学校", ["zài xuéxiào", "в школе"]],
  ["树上", ["shù shàng", "на дереве"]],
  ["树下", ["shù xià", "под деревом"]],
  ["吃饭", ["chīfàn", "есть"]],
  ["买单", ["mǎidān", "оплатить счёт. В кафе так просят счёт"]],
  ["点菜", ["diǎncài", "заказывать блюда"]],
  ["吗", ["ma", "частица для вопроса с ответом «да» или «нет»"]],
  ["糖", ["táng", "сахар"]],
  ["茶里", ["chá lǐ", "в чае"]],
  ["一天", ["yì tiān", "один день"]],
  ["前一天", ["qián yì tiān", "предыдущий день"]],
  ["后一天", ["hòu yì tiān", "следующий день"]],
  ["星期日", ["xīngqīrì", "воскресенье"]],
  ["星期天", ["xīngqītiān", "воскресенье"]],
  ["的", ["de", "частица. Ставится после владельца или описания"]],
  ["这", ["zhè", "это, этот (рядом)"]],
  ["那", ["nà", "то, тот (вдалеке)"]],
  ["是", ["shì", "быть, являться"]],
  ["有", ["yǒu", "иметь, есть"]],
]);

const longest = Math.max(...Array.from(words.keys(), word => word.length));

export function chineseGlossedText(text) {
  const fragment = document.createDocumentFragment();
  for (let start = 0; start < text.length;) {
    let end = Math.min(start + longest, text.length);
    while (end > start && !words.has(text.slice(start, end))) end--;
    if (end === start) {
      const character = String.fromCodePoint(text.codePointAt(start));
      fragment.append(character);
      start += character.length;
      continue;
    }
    const word = text.slice(start, end);
    const [reading, meaning] = words.get(word);
    fragment.append(glossToken(word, meaning, { lang: "zh", reading }));
    start = end;
  }
  return fragment;
}
