import { glossToken } from "./glosses.js?v=20";

// Keep a Russian expression together only when it names one Mandarin word or fixed phrase.
const definitions = [
  ["я", "我", "wǒ"],
  ["ты", "你", "nǐ"],
  ["он", "他", "tā"],
  ["она", "她", "tā"],
  ["мы", "我们", "wǒmen"],
  ["они", "他们", "tāmen"],
  ["у меня", "我", "wǒ"],
  ["у вас", "你们", "nǐmen"],
  ["это / этот / эта / эти", "这", "zhè"],
  ["вон та / вон тот / вон то / та / тот", "那", "nà"],
  ["тут / здесь", "这儿", "zhèr"],
  ["там", "那儿", "nàr"],
  ["что", "什么", "shénme"],
  ["кто", "谁", "shéi"],
  ["где", "哪儿", "nǎr"],
  ["когда", "什么时候", "shénme shíhou"],
  ["в какой день", "星期几", "xīngqījǐ"],
  ["какой / какое", "什么", "shénme"],
  ["какие", "哪些", "nǎxiē"],
  ["есть", "有", "yǒu"],
  ["ученик / ученица", "学生", "xuésheng"],
  ["учитель / учителя / учительница", "老师", "lǎoshī"],
  ["школа / школу / школе", "学校", "xuéxiào"],
  ["книга / книгу / книгой", "书", "shū"],
  ["дома / домой", "在家", "zài jiā"],
  ["дом / доме", "家", "jiā"],
  ["в", "在", "zài"],
  ["на", "上", "shàng"],
  ["под", "下", "xià"],
  ["находится / находится ли", "在", "zài"],
  ["дерево / дереве / деревом", "树", "shù"],
  ["на улице", "在街上", "zài jiē shàng"],
  ["улица / улице", "街", "jiē"],
  ["работает / работать", "工作", "gōngzuò"],
  ["мама / маму", "妈妈", "māma"],
  ["папа / папу", "爸爸", "bàba"],
  ["старший брат / старшего брата", "哥哥", "gēge"],
  ["младший брат / младшего брата", "弟弟", "dìdi"],
  ["старшая сестра / старшую сестру", "姐姐", "jiějie"],
  ["младшая сестра / младшую сестру", "妹妹", "mèimei"],
  ["девочках / девочки", "女孩子", "nǚháizi"],
  ["кошка / кошку / кошки / кот", "猫", "māo"],
  ["собака / собаку / собаки", "狗", "gǒu"],
  ["птица / птицу / птицы", "鸟", "niǎo"],
  ["животное / животные", "动物", "dòngwù"],
  ["люблю / любит / любишь / любить", "喜欢", "xǐhuan"],
  ["пить / пью / пьешь / пьет / пьем", "喝", "hē"],
  ["ем / едим / ест / поем / кушать / кушаю", "吃", "chī"],
  ["яблоко / яблоки", "苹果", "píngguǒ"],
  ["яблочный сок / яблочного сока", "苹果汁", "píngguǒzhī"],
  ["лапша / лапшу / лапши", "面条", "miàntiáo"],
  ["рис / риса", "米饭", "mǐfàn"],
  ["вода / воду / воды", "水", "shuǐ"],
  ["чай / чаю / чая", "茶", "chá"],
  ["зеленый чай / зеленого чая", "绿茶", "lǜchá"],
  ["кофе", "咖啡", "kāfēi"],
  ["напитки / напиток", "饮料", "yǐnliào"],
  ["изучаю / изучает", "学", "xué"],
  ["китайский / китайский язык", "汉语", "Hànyǔ"],
  ["учусь / учимся / учится / занятия / занятий", "学习", "xuéxí"],
  ["ношу / носить / надеваю / надеть", "穿", "chuān"],
  ["футболка / футболку", "T恤", "T xù"],
  ["понедельник / понедельника / в понедельник", "星期一", "xīngqīyī"],
  ["вторник / вторника / во вторник", "星期二", "xīngqī’èr"],
  ["среда / среду / среды / в среду", "星期三", "xīngqīsān"],
  ["четверг / четверга / в четверг", "星期四", "xīngqīsì"],
  ["пятница / пятницу / пятницы / пятницей / в пятницу", "星期五", "xīngqīwǔ"],
  ["суббота / субботу / субботы / в субботу", "星期六", "xīngqīliù"],
  ["воскресенье / воскресенья / в воскресенье", "星期日", "xīngqīrì"],
  ["перед / до", "以前", "yǐqián"],
  ["после", "以后", "yǐhòu"],
  ["идет / наступает", "是", "shì"],
  ["сначала", "先", "xiān"],
  ["делаю / делать", "做", "zuò"],
  ["еда / едой / еды / обеда", "吃饭", "chīfàn"],
  ["извините", "请问", "qǐngwèn"],
  ["меню", "菜单", "càidān"],
  ["официант / официанту", "服务员", "fúwùyuán"],
  ["можно", "可以", "kěyǐ"],
  ["заказать / закажи / заказ", "点菜", "diǎncài"],
  ["мне", "我要", "wǒ yào"],
  ["одну / один / одного / 1", "一", "yī"],
  ["два / две / 2", "二", "èr"],
  ["три / 3", "三", "sān"],
  ["четыре / четырех / 4", "四", "sì"],
  ["пять / пяти / 5", "五", "wǔ"],
  ["шесть / 6", "六", "liù"],
  ["семь / 7", "七", "qī"],
  ["восемь / 8", "八", "bā"],
  ["девять / 9", "九", "jiǔ"],
  ["десять / десяти / 10", "十", "shí"],
  ["число / числа", "数字", "shùzì"],
  ["в какой строке", "哪一行", "nǎ yì háng"],
  ["стоят по порядку", "按顺序排列", "àn shùnxù páiliè"],
  ["по порядку", "按顺序", "àn shùnxù"],
  ["в этом порядке", "按这个顺序", "àn zhège shùnxù"],
  ["от", "从", "cóng"],
  ["порцию / порция / порции", "份", "fèn"],
  ["без", "不放", "bú fàng"],
  ["сахар / сахара", "糖", "táng"],
  ["добавляют / добавить / добавь", "放", "fàng"],
  ["спасибо", "谢谢", "xièxie"],
  ["пожалуйста", "请", "qǐng"],
  ["счет / счету", "买单", "mǎidān"],
  ["правильно / верно", "对", "duì"],
  ["повторил / повторить", "重复", "chóngfù"],
  ["ответить / ответ", "回答", "huídá"],
  ["красный / красная / красное", "红色", "hóngsè"],
  ["белый / белая / белое", "白色", "báisè"],
  ["зеленый / зеленая / зеленое", "绿色", "lǜsè"],
  ["синий / синяя / синее", "蓝色", "lánsè"],
  ["черный / черная / черное", "黑色", "hēisè"],
  ["желтый / желтая / желтое / золотисто-желтая", "黄色", "huángsè"],
  ["цвет / цвета / цветов", "颜色", "yánsè"],
  ["флаг / флаге / флага", "国旗", "guóqí"],
  ["сверху вниз", "从上往下", "cóng shàng wǎng xià"],
  ["слева направо", "从左往右", "cóng zuǒ wǎng yòu"],
  ["и", "和", "hé"],
];

const vocabulary = new Map(
  definitions.flatMap(([labels, han, pinyin]) => labels.split(" / ").map(label => [label, { han, pinyin }])),
);
const longest = Math.max(...[...vocabulary.keys()].map(label => label.split(" ").length));

function normalized(text) {
  return text.toLowerCase().replaceAll("ё", "е").replace(/\s+/gu, " ");
}

function lookup(label, sentence, end) {
  const following = normalized(sentence.slice(end));
  if (label === "есть" && /^\s+(яблок|рис|лапш|ед[ау]|кашу|хлеб|мясо|суп)/u.test(following)) {
    return { han: "吃", pinyin: "chī" };
  }
  if (label === "два" && /^\s+цвета/u.test(following)) return { han: "两", pinyin: "liǎng" };
  if (label === "одну" && /^\s+порци/u.test(following)) return { han: "一", pinyin: "yí" };
  if (label === "они" && /\(\s*о девочках/u.test(following)) return { han: "她们", pinyin: "tāmen" };
  if (["ем", "едим", "ест", "поем"].includes(label) && /^\s+дома/u.test(following)) return { han: "吃饭", pinyin: "chīfàn" };
  if (label === "перед" && /^\s+пятницей/u.test(following)) return { han: "前", pinyin: "qián" };
  if (label === "после" && /^\s+(пятницы|субботы|среды)/u.test(following)) return { han: "后", pinyin: "hòu" };
  if (label === "до" && /^\s+(?:[0-9]|четырех|десяти)/u.test(following)) return { han: "到", pinyin: "dào" };
  if (label === "в" && /^\s+ча[ей](?:\s|$)/u.test(following)) return { han: "里", pinyin: "lǐ" };
  return vocabulary.get(label);
}

export function russianChineseParts(text) {
  const matches = [...text.matchAll(/[а-яё]+(?:-[а-яё]+)*|[0-9]+/giu)];
  const parts = [];
  let cursor = 0;
  for (let index = 0; index < matches.length;) {
    const start = matches[index].index;
    if (start > cursor) parts.push({ text: text.slice(cursor, start) });
    let candidate = Math.min(index + longest, matches.length);
    let entry;
    let label;
    while (candidate > index) {
      const last = matches[candidate - 1];
      cursor = last.index + last[0].length;
      label = text.slice(start, cursor);
      entry = lookup(normalized(label), text, cursor);
      if (entry || candidate === index + 1) break;
      candidate--;
    }
    parts.push({ text: label, ...entry });
    index = candidate;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  return parts;
}

export function russianChineseGlossedText(text) {
  const fragment = document.createDocumentFragment();
  for (const part of russianChineseParts(text)) {
    fragment.append(part.han ? glossToken(part.text, part.han, { lang: "ru", reading: part.pinyin, meaningLang: "zh" }) : part.text);
  }
  return fragment;
}
