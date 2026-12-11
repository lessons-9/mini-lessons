function art(file, alt, tile) {
  return { src: `./art/${file}.webp`, alt, ...(tile ? { tile } : {}) };
}

const pictures = {
  home: art("chinese-home", "Домик, дерево и чашка чая."),
  schoolAndHome: art("chinese-actions", "Школа и домик.", [0, 0]),
  tree: art("tree", "Дерево."),
  treeAndAnimals: art("chinese-actions", "Птица на ветке и кошка под деревом.", [1, 0]),
  study: art("chinese-actions", "Зайчонок читает за школьной партой.", [0, 1]),
  food: art("chinese-objects", "Рис, лапша и яблоко.", [0, 0]),
  drinks: art("chinese-objects", "Вода, чай и сок.", [1, 0]),
  shirt: art("chinese-objects", "Зайчонок в сиреневой футболке.", [0, 1]),
  near: art("first-words", "Чашка рядом, школа вдалеке.", [0, 0]),
  far: art("first-words", "Зайчонок смотрит на далёкую школу.", [1, 0]),
};

const glossaryPictures = [
    [/^这$/u, pictures.near],
    [/^那$/u, pictures.far],
    [/^家$/u, pictures.home],
    [/^树$/u, pictures.tree],
    [/^(上|猫|鸟)$/u, pictures.treeAndAnimals],
    [/^(学|学习|学生)$/u, pictures.study],
    [/^穿$/u, pictures.shirt],
];

const rulePictures = {
  basics: [pictures.near],
  locations: [pictures.schoolAndHome, pictures.treeAndAnimals, null, pictures.treeAndAnimals],
  everyday: [null, null, null, null, null, null, null, pictures.food, pictures.drinks],
};

// Exercise indices keep a scene tied to its exact prompt, not keywords shared by different questions.
const chineseExercisePictures = {
  basics: { 0: pictures.near, 1: pictures.far },
  locations: { 2: pictures.tree, 3: pictures.treeAndAnimals, 4: pictures.treeAndAnimals, 7: pictures.treeAndAnimals },
  actions: { 1: pictures.study, 5: pictures.shirt },
  weekdays: { 7: pictures.study },
};

export function visualFor(course, topic, step) {
  if (course.id !== "chinese") return null;
  if (step.kind === "rule") {
    return rulePictures[topic.id]?.[step.groupIndex] ?? null;
  }
  if (step.kind === "word") {
    return glossaryPictures.find(([pattern]) => pattern.test(step.word[0]))?.[1] ?? null;
  }
  const picture = chineseExercisePictures[topic.id]?.[step.exerciseIndex];
  // The text of the task supplies its cues. Do not add a spoken description of the illustration.
  return picture ? { ...picture, alt: "" } : null;
}
