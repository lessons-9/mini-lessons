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
const everyday = (index, alt) => scene("chinese-everyday-v2", index, alt);
const place = (index, alt) => scene("chinese-places-v2", index, alt);
const cafe = (index, alt) => scene("chinese-cafe-v2", index, alt);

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
  mother: everyday(0, "Мама-лиса у двери своего дома."),
  father: everyday(1, "Папа-медведь пьёт чай."),
  brothers: everyday(2, "Старший выдрёнок возле школы, младший возле дома."),
  sisters: everyday(3, "Старшая кошка у доски, младшая кошечка в школьной форме."),
  dog: everyday(4, "Мышонок обнимает собаку."),
  treeDog: everyday(5, "Птица на ветке, собака под деревом."),
  studyMouse: everyday(6, "Мышонок читает за партой."),
  eat: everyday(7, "Лисёнок ест рис за домашним столом."),
  water: everyday(8, "Ёжик пьёт воду из прозрачного стакана."),
  street: place(0, "Папа-медведь идёт по улице."),
  atWork: place(1, "Мама-лиса работает за прилавком пекарни."),
  schoolTeacher: place(2, "Лис-учитель рядом со школой."),
  atHome: place(3, "Мышонок дома."),
  tea: place(4, "Зайчонок пьёт зелёный чай."),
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
};

const glossaryPictures = {
  这: { ...pictures.near, pointer: "nearCup", alt: "Стрелка указывает на чашку прямо перед нами." },
  那: { ...pictures.near, pointer: "farSchool", alt: "Стрелка указывает на школу вдали." },
  是: pictures.pupil, 有: pictures.book, 学生: pictures.girl, 老师: pictures.teacher, 书: pictures.bookMnemonic,
  什么: pictures.what, 谁: pictures.who, 的: pictures.owner, 们: pictures.pupils,
  在: pictures.atHome, 家: pictures.homeMnemonic, 学校: pictures.schoolTeacher, 树: pictures.treeMnemonic,
  上: pictures.aboveMnemonic, 下: pictures.belowMnemonic, 街上: pictures.street,
  妈妈: pictures.mother, 爸爸: pictures.father, "哥哥 / 弟弟": pictures.brothers,
  "姐姐 / 妹妹": pictures.sisters, 猫: pictures.treeAndAnimals, 狗: pictures.dog, 鸟: pictures.birdMnemonic,
  米饭: pictures.rice, 面条: pictures.noodles, 苹果: pictures.apple, 水: pictures.waterMnemonic,
  "茶 / 绿茶": pictures.teaMnemonic, 苹果汁: pictures.juice, 咖啡: pictures.coffee,
  学: pictures.studyMouse, 学习: pictures.pupils, 吃: pictures.eat, 喝: pictures.tea,
  工作: pictures.teacher, 穿: pictures.shirt, 喜欢: pictures.tea, T恤: pictures.whiteShirt,
  服务员: pictures.waiter, 请问: pictures.excuseMe, 菜单: pictures.menu, 可以: pictures.order,
  点菜: pictures.order, 要: pictures.rice, 一份: pictures.noodles, 放: pictures.sugar,
  不放: pictures.noSugar, 对: pictures.yes, 买单: pictures.bill, 谢谢: pictures.thanks,
  前: { days: [4], target: 3 }, 后: { days: [5], target: 6 },
  以前: { pair: [pictures.water, pictures.eat] },
  以后: { pair: [pictures.studyMouse, pictures.eat] },
};

const colorNames = ["красный", "белый", "зелёный", "синий", "чёрный", "жёлтый"];
const shirtColors = Object.fromEntries(["红色", "白色", "绿色", "蓝色", "黑色", "黄色"].map((word, index) =>
  [word, { color: ["#ce4c59", "#fff", "#39815e", "#3764b1", "#222029", "#ffc834"][index], name: colorNames[index] }]));
const counts = Object.fromEntries(Array.from("一二三四五六七八九十", (word, index) => [word, { count: index + 1 }]));

const rulePictures = {
  basics: [pictures.near, pictures.teacherBook, pictures.who, pictures.owner, pictures.pupils],
  locations: [pictures.schoolAndHome, { strip: [pictures.aboveMnemonic, pictures.belowMnemonic] }, pictures.street, pictures.treeAndAnimals],
  everyday: [null, null, null, null, null, null, null, pictures.food, pictures.drinks],
};

// Exercise indices keep a scene tied to its exact prompt, not keywords shared by different questions.
const chineseExercisePictures = {
  basics: { 0: pictures.near, 1: pictures.near, 2: pictures.pupil, 3: pictures.book, 4: pictures.what,
    5: pictures.who, 6: pictures.teacher, 7: pictures.teacherBook, 8: pictures.pupils, 9: pictures.what,
    10: pictures.teacherBook, 11: pictures.sisters },
  locations: { 0: pictures.atHome, 1: pictures.schoolTeacher, 2: pictures.tree, 3: pictures.treeAndAnimals,
    4: pictures.treeAndAnimals, 5: pictures.street, 7: pictures.treeAndAnimals, 8: pictures.treeDog },
  everyday: { 8: { strip: [pictures.noodles, pictures.juice] }, 10: pictures.apple },
  actions: { 0: pictures.studyMouse, 1: pictures.study, 2: pictures.schoolTeacher, 3: pictures.eat,
    5: pictures.shirt, 6: pictures.tea },
  weekdays: { 7: pictures.study, 8: pictures.tea },
  time: { 5: { pair: [pictures.studyMouse, pictures.water] }, 6: { pair: [pictures.studyMouse, pictures.eat] } },
  cafe: { 0: pictures.menu, 1: pictures.waiter, 2: pictures.menu, 3: pictures.order, 4: pictures.rice,
    5: pictures.noSugar, 6: pictures.sugar, 7: pictures.yes, 8: pictures.bill, 9: pictures.thanks,
    10: pictures.order, 11: pictures.noodles },
  review: { 0: pictures.who, 4: pictures.noodles, 6: { pair: [pictures.eat, pictures.studyMouse] } },
};

export function visualFor(course, topic, step) {
  if (course.id !== "chinese") return null;
  if (step.kind === "rule") {
    return rulePictures[topic.id]?.[step.groupIndex] ?? null;
  }
  if (step.kind === "word") {
    const [word] = step.word;
    if (word === "工作" && topic.id === "locations") return pictures.atWork;
    return glossaryPictures[word] ?? shirtColors[word] ?? counts[word] ?? null;
  }
  const picture = chineseExercisePictures[topic.id]?.[step.exerciseIndex];
  // The text of the task supplies its cues. Do not add a spoken description of the illustration.
  return picture ? { ...picture, alt: "" } : null;
}
