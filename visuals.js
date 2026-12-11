function art(file, alt, tile) {
  return { src: `./art/${file}.webp`, alt, ...(tile ? { tile } : {}) };
}

const pictures = {
  guide: art("guide", ""),
  home: art("chinese-home", "Домик, дерево и чашка чая."),
  pencils: art("english-pencils", "Три карандаша разной длины."),
  schoolAndHome: art("chinese-actions", "Школа и домик.", [0, 0]),
  treeAndAnimals: art("chinese-actions", "Птица на ветке и кошка под деревом.", [1, 0]),
  study: art("chinese-actions", "Зайчонок читает за школьной партой.", [0, 1]),
  teaAtHome: art("chinese-actions", "Енот пьёт чай дома.", [1, 1]),
  food: art("chinese-objects", "Рис, лапша и яблоко.", [0, 0]),
  drinks: art("chinese-objects", "Вода, чай и сок.", [1, 0]),
  shirt: art("chinese-objects", "Зайчонок в сиреневой футболке.", [0, 1]),
  animals: art("chinese-objects", "Кошка и птица.", [1, 1]),
  pizza: art("associations", "Три кусочка пиццы.", [0, 0]),
  books: art("associations", "Три книги.", [1, 0]),
  hair: art("associations", "Двое детей с разными причёсками.", [0, 1]),
  studyAndFood: art("associations", "Тетрадь и миска с едой.", [1, 1]),
  near: art("first-words", "Чашка рядом, школа вдалеке.", [0, 0]),
  far: art("first-words", "Зайчонок смотрит на далёкую школу.", [1, 0]),
  family: art("first-words", "Зайчонок и двое взрослых кроликов.", [0, 1]),
  colors: art("first-words", "Красный, жёлтый и синий мелки.", [1, 1]),
};

const glossaryPictures = {
  chinese: [
    [/^这$/u, pictures.near],
    [/^那$/u, pictures.far],
    [/^(爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|家人)$/u, pictures.family],
    [/色$/u, pictures.colors],
    [/^家$/u, pictures.home],
    [/^(学校|在)$/u, pictures.schoolAndHome],
    [/^(树|上|下)$/u, pictures.treeAndAnimals],
    [/^(学|学习|学生)$/u, pictures.study],
    [/^(猫|鸟)$/u, pictures.animals],
    [/^(吃|米饭|面条|苹果)$/u, pictures.food],
    [/^(喝|水|茶(?: \/ 绿茶)?|苹果汁)$/u, pictures.drinks],
    [/^(穿|T恤)$/u, pictures.shirt],
  ],
  english: [
    [/^(long|short)$/iu, pictures.pencils],
    [/^interesting$/iu, pictures.books],
    [/^(good|the best)$/iu, pictures.pizza],
    [/^(wavy|straight|short|long|dark|light) hair$/iu, pictures.hair],
  ],
};

const rulePictures = {
  chinese: {
    basics: [pictures.near],
    locations: [pictures.schoolAndHome, pictures.treeAndAnimals, null, pictures.treeAndAnimals],
    actions: [pictures.study, pictures.teaAtHome, pictures.shirt],
    weekdays: [null, null, null, pictures.teaAtHome],
    time: [null, pictures.studyAndFood, pictures.studyAndFood],
    cafe: [null, null, pictures.food, pictures.drinks],
    everyday: [null, null, null, null, null, null, pictures.animals, pictures.food, pictures.drinks],
  },
  english: {
    basics: [pictures.pencils, pictures.pencils, pictures.pencils],
    spelling: [null, null, null, pictures.pencils],
    "long-words": [pictures.books, pictures.books],
    "good-bad": [pictures.pizza, pictures.pizza, pictures.drinks, pictures.pizza],
    appearance: [null, pictures.hair, pictures.hair, pictures.hair],
  },
};

const exercisePictures = {
  chinese: [
    [/вслух|порядок действий|раньше|после уч[ёе]бы/iu, null],
    [/для предмета рядом/iu, pictures.near],
    [/для места вдали/iu, pictures.far],
    [/под деревом|на дереве|«дерево»/iu, pictures.treeAndAnimals],
    [/учусь в школе|изучаю китайский|«я ученик»/iu, pictures.study],
    [/учитель в школе|«я дома»/iu, pictures.schoolAndHome],
    [/пь[юё]м чай дома|пью чай дома|любишь пить чай/iu, pictures.teaAtHome],
    [/ношу футболку/iu, pictures.shirt],
    [/закажи.*(?:порцию|рис|лапшу)|порцию риса/iu, pictures.food],
    [/закажи.*(?:чай|сок)|чай без сахара/iu, pictures.drinks],
  ],
  english: [
    [/\bpencils?\b|карандаш/iu, pictures.pencils],
    [/\bpizzas?\b|пицц/iu, pictures.pizza],
    [/\bbook [abc]\b|книг[аиуе] [abc]\b/iu, pictures.books],
    [/у алекса длинные волнистые волосы|у мии волосы длиннее/iu, pictures.hair],
  ],
};

function findPicture(entries, phrase) {
  return entries?.find(([pattern]) => pattern.test(phrase))?.[1];
}

export function visualFor(course, topic, step, exercise) {
  const language = course.id;
  if (step.kind === "rule") {
    if (language === "chinese" && topic.id === "everyday") {
      if (/цвет/iu.test(step.group.title)) return pictures.colors;
      if (/семья|родственни|мама|папа/iu.test(step.group.title)) return pictures.family;
    }
    return rulePictures[language]?.[topic.id]?.[step.groupIndex] ?? pictures.guide;
  }
  if (step.kind === "word") {
    return findPicture(glossaryPictures[language], step.word?.[0] ?? "") ?? pictures.guide;
  }
  if (step.kind !== "exercise") return null;
  const drill = exercise ?? topic.exercises[step.exerciseIndex];
  if (!drill) return null;
  const picture = findPicture(exercisePictures[language], `${drill.prompt} ${drill.cue ?? ""}`);
  // The text of the task supplies its cues. Do not add a spoken description of the illustration.
  return picture ? { ...picture, alt: "" } : null;
}
