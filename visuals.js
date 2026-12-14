function art(file, alt, tile) {
  return { src: `./art/${file}.webp`, alt, ...(tile ? { tile } : {}) };
}

function mnemonic(file, alt, tile) {
  return { ...art(file, alt, tile), mnemonic: true };
}

function scene(file, index, alt) {
  return { ...art(file, alt, [index % 3, Math.floor(index / 3)]), tiles: 3 };
}

const school = (index, alt) => scene("chinese-school-characters", index, alt);
const everyday = (index, alt) => scene("chinese-everyday-v3", index, alt);
const place = (index, alt) => scene("chinese-places-v2", index, alt);
const cafe = (index, alt) => scene("chinese-cafe-v2", index, alt);
const practice = (index, alt) => scene("chinese-practice-scenes", index, alt);
const detail = (index, alt) => art("chinese-practice-details", alt, [index % 2, Math.floor(index / 2)]);
const strip = (...pictures) => ({ strip: pictures });
const inOrder = (...pictures) => ({ pair: pictures });
const count = count => ({ count });
const calendar = (...days) => ({ days });

const studyScene = (index, alt) => scene("english-comparison-scenes", index, alt);
const adjectiveScene = (col, row, alt) => art("english-adjective-scenes", alt, [col, row]);
const caption = (picture, caption) => ({ ...picture, caption });
const englishPictures = {
  niceNotebooks: studyScene(0, "Две тетради. У одной цветочная обложка, у другой простая потёртая."),
  prettyFlowers: studyScene(1, "Рядом стоят два цветка с разными лепестками."),
  backpacks: studyScene(2, "Жёлтый рюкзак заметно больше зелёного."),
  hotTea: studyScene(3, "Над чаем поднимается пар. Рядом стакан холодного молока."),
  easyTask: studyScene(4, "Лисёнок почти собрал простую головоломку из четырёх деталей."),
  difficultTask: studyScene(5, "Лисёнок пытается найти путь в запутанном лабиринте."),
  floralPicture: studyScene(6, "Красочный пейзаж с озером и цветами в рамке."),
  plainPicture: studyScene(7, "Спокойный пейзаж с холмами в простой рамке."),
  interesting: adjectiveScene(0, 0, "Енот увлечённо читает приключения. Над раскрытой книгой виден замок из истории."),
  beautiful: adjectiveScene(1, 0, "Картина с горами и цветами в рамке."),
  difficult: adjectiveScene(0, 1, "Лисёнок задумался над сложным лабиринтом."),
  leoAndMia: art("english-height-scenes", "Лео и Мия стоят рядом на одном полу. Лео выше Мии.", [0, 0]),
};
const taskComparison = strip(caption(englishPictures.easyTask, "A"), caption(englishPictures.difficultTask, "B"));
const pictureComparison = strip(caption(englishPictures.floralPicture, "Эта"), caption(englishPictures.plainPicture, "Та"));
const englishWordPictures = {
  nice: englishPictures.floralPicture,
  easy: englishPictures.easyTask,
  pretty: englishPictures.prettyFlowers,
  big: englishPictures.backpacks,
  hot: englishPictures.hotTea,
  interesting: englishPictures.interesting,
  beautiful: englishPictures.beautiful,
  difficult: englishPictures.difficult,
};
const englishRulePictures = {
  spelling: [englishPictures.niceNotebooks, taskComparison, englishPictures.hotTea],
};
const englishExercisePictures = {
  basics: { 2: englishPictures.leoAndMia },
  spelling: { 0: englishPictures.niceNotebooks, 1: englishPictures.easyTask, 2: englishPictures.backpacks,
    3: englishPictures.hotTea, 4: englishPictures.prettyFlowers, 6: englishPictures.backpacks, 7: pictureComparison },
  "long-words": { 1: pictureComparison, 2: taskComparison, 4: pictureComparison },
  review: { 6: englishPictures.backpacks },
};

const familyFaces = {
  妈妈: [36, 21], 爸爸: [62, 16], 哥哥: [17, 46], 弟弟: [36, 59], 姐姐: [57, 53], 妹妹: [79, 63],
};
const relatives = { 妈妈: "мама", 爸爸: "папа", 哥哥: "старший брат", 弟弟: "младший брат", 姐姐: "старшая сестра", 妹妹: "младшая сестра" };
const family = (...words) => ({
  ...art("chinese-family-v2", `Семья. Стрелка указывает: ${words.map(word => relatives[word]).join(", ")}.`),
  familyFocus: words.map(word => familyFaces[word]),
});

const pictures = {
  schoolAndHome: art("chinese-actions", "Школа и домик.", [0, 0]),
  tree: art("tree", "Дерево."),
  treeMnemonic: mnemonic("chinese-mnemonic-shu", "Стволы и ветки складываются в знак 树 целиком."),
  aboveMnemonic: mnemonic("chinese-mnemonic-above", "Птица на прямой веточке. Земля, ствол и ветка напоминают знак 上."),
  belowMnemonic: mnemonic("chinese-mnemonic-below", "Собака в тени под веткой, направленной вниз. Ветки напоминают знак 下."),
  bookMnemonic: mnemonic("chinese-mnemonic-book", "Обложка и страницы книги повторяют форму знака 书."),
  waterMnemonic: mnemonic("chinese-object-mnemonics", "Потоки воды складываются в знак 水.", [0, 0]),
  birdMnemonic: mnemonic("chinese-object-mnemonics", "Птица сидит в ветках, повторяющих знак 鸟.", [1, 0]),
  homeMnemonic: mnemonic("chinese-object-mnemonics", "Крыша и балки домика с поросёнком складываются в знак 家.", [0, 1]),
  teaMnemonic: mnemonic("chinese-object-mnemonics", "Чайные веточки и листья образуют знак 茶.", [1, 1]),
  treeAndAnimals: art("chinese-actions", "Птица на ветке и кошка под деревом.", [1, 0]),
  study: art("chinese-actions", "Зайчонок читает за школьной партой.", [0, 1]),
  food: art("chinese-objects", "Рис, лапша и яблоко.", [0, 0]),
  rice: art("chinese-rice", "Миска риса."),
  noodles: art("chinese-noodles", "Одна миска лапши с палочками."),
  drinks: art("chinese-objects", "Вода, чай и сок.", [1, 0]),
  shirt: art("chinese-objects", "Зайчонок в сиреневой футболке.", [0, 1]),
  near: art("first-words", "Чашка рядом, школа вдалеке.", [0, 0]),
  pupil: school(0, "Зайчонок с портфелем показывает на себя у парты."),
  book: school(1, "Тот же зайчонок показывает на свою книгу."),
  girl: school(2, "Кошечка в школьной форме сидит за партой."),
  teacher: school(3, "Лис-учитель у классной доски."),
  what: school(4, "Енот с любопытством смотрит на чашку."),
  who: school(5, "Енот вопросительно смотрит на лису в дверях."),
  owner: school(6, "Кошечка показывает на свою книгу."),
  pupils: school(7, "Зайчонок и кошечка сидят за партами."),
  teacherBook: school(8, "Лис-учитель держит свою книгу рядом с учеником."),
  dog: everyday(4, "Мышонок обнимает собаку."),
  treeDog: everyday(5, "Птица на ветке, собака под деревом."),
  studyMouse: everyday(6, "Мышонок читает за партой."),
  eat: everyday(7, "Лисёнок ест рис за домашним столом."),
  water: everyday(8, "Ёжик пьёт воду из прозрачного стакана."),
  street: place(0, "Папа-медведь идёт по улице."),
  atWork: place(1, "Мама-лиса работает за прилавком пекарни."),
  schoolTeacher: place(2, "Лис-учитель рядом со школой."),
  atHome: place(3, "Мышонок дома."),
  tea: place(4, "Зайчонок пьёт чай."),
  coffee: place(5, "Папа-медведь пьёт кофе."),
  juice: place(6, "Стакан яблочного сока рядом с яблоком."),
  apple: place(7, "Красное яблоко и долька."),
  whiteShirt: place(8, "Зайчонок в белой футболке."),
  waiter: cafe(0, "Выдра-официант с подносом."),
  menu: cafe(1, "Официант подаёт посетителю меню."),
  order: cafe(2, "Посетитель показывает блюдо в меню, официант записывает заказ."),
  excuseMe: cafe(3, "Мышонок поднимает лапку, чтобы позвать официанта."),
  sugar: cafe(4, "Ложка добавляет сахар в чашку чая."),
  noSugar: cafe(5, "Ёжик отодвигает сахар от чашки чая."),
  yes: cafe(6, "Белочка кивает и подтверждает заказ."),
  bill: cafe(7, "Официант кладёт на стол счёт."),
  thanks: cafe(8, "Мышонок благодарит официанта."),
  fatherTea: practice(0, "Мама-лиса и папа-медведь дома за столом. Папа пьёт чай."),
  waterOutside: practice(3, "Ёжик пьёт воду на улице."),
  eatTogether: practice(4, "Маленькие зверята едят за столом у себя дома."),
  studyHome: practice(5, "Зайчонок читает книгу дома."),
  drinkJuice: practice(7, "Мышонок пьёт яблочный сок."),
  likesRed: practice(8, "Белочка выбирает красное яблоко."),
  blackCat: detail(0, "Чёрная кошка."),
  fatherWorks: detail(1, "Папа-медведь работает за ноутбуком дома."),
  motherSchool: detail(2, "Мама-лиса работает в школе у доски."),
  motherTea: detail(3, "Мама-лиса пьёт чай дома."),
};

const colors = Object.fromEntries([
  ["红色", "Красная клубника."], ["白色", "Белый снег на ели."], ["绿色", "Зелёный лист."],
  ["蓝色", "Синее небо."], ["黑色", "Чёрный уголь."], ["黄色", "Жёлтый подсолнух."],
].map(([word, alt], index) => [word, scene("chinese-nature-colors", index, alt)]));

const glossaryPictures = {
  这: { ...pictures.near, pointer: "nearCup", alt: "Стрелка указывает на чашку прямо перед нами." },
  那: { ...pictures.near, pointer: "farSchool", alt: "Стрелка указывает на школу вдали." },
  是: pictures.pupil, 有: pictures.book, 学生: pictures.girl, 老师: pictures.teacher, 书: pictures.bookMnemonic,
  什么: pictures.what, 谁: pictures.who, 的: pictures.owner, 们: pictures.pupils,
  在: pictures.atHome, 家: pictures.homeMnemonic, 学校: pictures.schoolTeacher, 树: pictures.treeMnemonic,
  上: pictures.aboveMnemonic, 下: pictures.belowMnemonic, 街上: pictures.street,
  妈妈: family("妈妈"), 爸爸: family("爸爸"), 哥哥: family("哥哥"), 弟弟: family("弟弟"),
  姐姐: family("姐姐"), 妹妹: family("妹妹"), 猫: pictures.treeAndAnimals, 狗: pictures.dog, 鸟: pictures.birdMnemonic,
  米饭: pictures.rice, 面条: pictures.noodles, 苹果: pictures.apple, 水: pictures.waterMnemonic,
  茶: pictures.teaMnemonic, 苹果汁: pictures.juice, 咖啡: pictures.coffee,
  学: pictures.studyMouse, 学习: pictures.pupils, 吃: pictures.eat, 喝: pictures.tea,
  工作: pictures.teacher, 穿: pictures.shirt, 喜欢: pictures.tea, T恤: pictures.whiteShirt,
  服务员: pictures.waiter, 请问: pictures.excuseMe, 菜单: pictures.menu, 可以: pictures.order,
  点菜: pictures.order, 要: pictures.rice, 一份: pictures.noodles, 放: pictures.sugar,
  不放: pictures.noSugar, 对: pictures.yes, 买单: pictures.bill, 谢谢: pictures.thanks,
  前: { days: [4], target: 3 }, 后: { days: [5], target: 6 },
  以前: { pair: [pictures.water, pictures.eat] },
  以后: { pair: [pictures.studyMouse, pictures.eat] },
};

const counts = Object.fromEntries(Array.from("一二三四五六七八九十", (word, index) => [word, count(index + 1)]));

const rulePictures = {
  basics: [pictures.near, pictures.teacherBook, pictures.who, pictures.owner, pictures.pupils, pictures.book],
  locations: [pictures.schoolAndHome, { strip: [pictures.aboveMnemonic, pictures.belowMnemonic] }, pictures.street, pictures.treeAndAnimals, pictures.schoolAndHome],
  everyday: [count(4), count(10), strip(colors.红色, colors.白色, colors.绿色), strip(colors.蓝色, colors.黑色, colors.黄色),
    null, null, pictures.treeDog, pictures.food, pictures.drinks, { flag: "hungary" }],
  actions: [pictures.study, strip(pictures.teacher, pictures.eat, pictures.water), strip(pictures.shirt, pictures.tea), pictures.pupils],
  weekdays: [calendar(0, 1, 2), calendar(3, 4, 5), calendar(6), calendar(2), pictures.pupils],
  time: [calendar(3, 4), inOrder(pictures.water, pictures.eat), inOrder(pictures.studyMouse, pictures.eat)],
  cafe: [pictures.waiter, pictures.order, pictures.noodles, pictures.sugar, pictures.thanks],
  audio: [pictures.fatherTea],
};

// Exercise indices keep a scene tied to its exact prompt, not keywords shared by different questions.
const chineseExercisePictures = {
  basics: { 0: pictures.near, 1: pictures.near, 2: pictures.pupil, 3: pictures.book, 4: pictures.what,
    5: pictures.who, 6: pictures.teacher, 7: pictures.teacherBook, 8: pictures.pupils, 9: pictures.what,
    10: pictures.teacherBook, 11: family("姐姐", "妹妹"), 13: pictures.book },
  locations: { 0: pictures.atHome, 1: pictures.schoolTeacher, 2: pictures.tree, 3: pictures.treeAndAnimals,
    4: pictures.treeAndAnimals, 5: pictures.street, 6: pictures.fatherWorks, 7: pictures.treeAndAnimals, 8: pictures.treeDog,
    10: pictures.schoolTeacher },
  everyday: { 0: count(4), 1: count(10), 4: pictures.fatherTea, 5: family("妹妹", "哥哥"), 6: family("姐姐", "弟弟"),
    7: pictures.treeAndAnimals, 8: strip(pictures.noodles, pictures.juice), 9: strip(pictures.water, pictures.tea, pictures.coffee),
    10: pictures.apple, 11: pictures.motherTea, 12: pictures.likesRed, 13: count(4), 14: count(9), 15: pictures.blackCat,
    16: pictures.treeDog },
  actions: { 0: pictures.studyMouse, 1: pictures.study, 2: pictures.schoolTeacher, 3: pictures.eatTogether, 4: pictures.waterOutside,
    5: pictures.shirt, 6: pictures.tea, 7: pictures.tea, 9: pictures.study, 10: pictures.eat },
  weekdays: { 0: calendar(0), 1: calendar(1), 2: calendar(2), 3: calendar(3), 4: calendar(4),
    5: calendar(5), 6: calendar(6), 7: pictures.study, 8: pictures.tea, 9: calendar(6),
    10: pictures.study, 12: pictures.study, 13: pictures.studyHome },
  time: { 0: calendar(4), 1: calendar(4), 2: calendar(5), 3: pictures.water, 4: calendar(4),
    5: inOrder(pictures.studyMouse, pictures.water), 6: inOrder(pictures.studyMouse, pictures.eat) },
  cafe: { 0: pictures.menu, 1: pictures.waiter, 2: pictures.menu, 3: pictures.order, 4: pictures.rice,
    5: pictures.noSugar, 6: pictures.sugar, 7: pictures.yes, 8: pictures.bill, 9: pictures.thanks,
    10: pictures.order, 11: pictures.noodles },
  audio: { 0: pictures.tea, 1: pictures.fatherWorks },
  review: { 0: pictures.who, 1: pictures.treeDog, 2: pictures.drinkJuice, 3: calendar(2), 4: pictures.noodles,
    5: pictures.motherSchool, 6: inOrder(pictures.eat, pictures.studyHome) },
};

export function visualFor(course, topic, step) {
  if (course.id === "english") {
    if (step.kind === "rule") return englishRulePictures[topic.id]?.[step.groupIndex] ?? null;
    if (step.kind === "word") return englishWordPictures[step.word[0]] ?? null;
    return englishExercisePictures[topic.id]?.[step.exerciseIndex] ?? null;
  }
  if (course.id !== "chinese") return null;
  if (step.kind === "rule") {
    return rulePictures[topic.id]?.[step.groupIndex] ?? null;
  }
  if (step.kind === "word") {
    const [word] = step.word;
    if (topic.id === "weekdays") {
      const day = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六"].indexOf(word);
      return calendar(day < 0 ? 6 : day);
    }
    if (word === "工作" && topic.id === "locations") return pictures.atWork;
    return glossaryPictures[word] ?? colors[word] ?? counts[word] ?? null;
  }
  const picture = chineseExercisePictures[topic.id]?.[step.exerciseIndex];
  // The text of the task supplies its cues. Do not add a spoken description of the illustration.
  return picture ? { ...picture, alt: "" } : null;
}
