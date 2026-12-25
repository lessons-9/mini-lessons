// One card = one screen. Secret texts stay out of the slide until explicitly requested.
export const captions = {
  hero: "Слева направо на одной дорожке стоят мышонок Пип, лиса Кит и медведь Бо.",
  kind: "Бо укрыл Пипа зонтом. На спину Бо падают капли.",
  brave: "Пип с фонарём шагает в тёмную пещеру к утёнку.",
  funny: "Кит танцует с кастрюлей на голове. Пип хохочет.",
  lazy: "Кит собирает листья, а Бо лежит у дерева. Рядом с ним грабли.",
  shy: "Кит машет со сцены. Пип краснеет и прячется за занавесом.",
  smart: "Кит достаёт палкой красный мяч из-под скамейки.",
  careful: "Бо сосредоточенно несёт на подносе три полные чашки чая.",
  helpful: "Корзина Пипа опрокинулась. Кит помогает собрать яблоки.",
  generous: "Пип оставил себе одно печенье, а целую гору дарит кролику.",
  patient: "Бо спокойно ждёт, пока улитка доползёт до флажка.",
  creative: "Кит превратила скорлупку, веточку и лист в парусник.",
  confident: "Пип улыбается и обращается к зрителям со сцены.",
};

const cast = ["Pip", "Kit", "Bo"];
const roles = i => [0, 1, 2].map(n => (n + i) % 3 + 1);
const forms = {
  kind: ["kinder", "the kindest"],
  brave: ["braver", "the bravest"],
  funny: ["funnier", "the funniest"],
  lazy: ["lazier", "the laziest"],
  shy: ["shyer", "the shyest"],
  smart: ["smarter", "the smartest"],
};
const ladder = w => [w, ...(forms[w] || ["more " + w, "the most " + w])];

const first = [
  ["kind", "Bo", "It’s raining. Bo shares his umbrella with Pip.", "Кто остался сухим?"],
  ["brave", "Pip", "It’s dark. Pip goes into the cave to help a little duck.", "Зачем Пип идёт в темноту?"],
  ["funny", "Kit", "Kit wears a pot on her head. Pip laughs.", "Что рассмешило Пипа?"],
  ["lazy", "Bo", "Kit works hard. Bo just wants to lie in the sun.", "Кто оставил грабли без дела?"],
  ["shy", "Pip", "Kit waves. Pip wants to say hello, but he hides.", "Почему Пип за занавесом?"],
  ["smart", "Kit", "Kit can’t reach the ball. She uses a stick.", "Как Кит достанет мяч?"],
];
const second = [
  ["careful", "Bo", "Bo walks slowly. He doesn’t spill the tea.", "Зачем Бо идёт так медленно?"],
  ["helpful", "Kit", "Pip drops the basket. Kit helps him pick up the apples.", "Что делает Кит для Пипа?"],
  ["generous", "Pip", "Pip gives away almost all his cookies. He keeps just one.", "Сколько печенья Пип оставил себе?"],
  ["patient", "Bo", "The snail is very slow. Bo waits with a smile.", "Как Бо реагирует на задержку?"],
  ["creative", "Kit", "Kit sees a leaf and a shell. She makes a little boat.", "Во что превратился лист?"],
  ["confident", "Pip", "Now Pip stands tall on stage. He speaks to everyone.", "Как изменился Пип на сцене?"],
];

function stories(words) {
  return words.map(([art, who, text, question], i) => ({
    art, mode: "book", label: "Читает № " + (i % 3 + 1), title: question, text,
    reveal: "Открыть слово", answer: who + " is " + art + ".",
    tip: "Дайте сначала рассмотреть рисунок. " + captions[art] +
      " Пусть чтец прочитает историю, второй ответит на вопрос, третий повторит фразу с новым словом. Нажмите на слово для перевода.",
  }));
}

function drills(words, partners) {
  return words.map(([art, who], i) => {
    const [base, more, most] = ladder(art);
    return {
      art, mode: "say", label: "Цепочка вслух", title: art,
      roles: roles(i), jobs: ["Прочитай слово", "Сравни двоих", "Назови форму «самый»"],
      reveal: "Сверить формы",
      answer: [base, more, most].join(" → ") + "\n" + who + " is " + more + " than " + partners[i] + ".\n" + who + " is " + most + ".",
      tip: "Дети по очереди называют три формы. Второй и третий составляют фразы про героев. Откройте образец и предложите повторить с другим именем.",
    };
  });
}

function choice(art, title, instruction, options, correct, answer, tip, extra = {}) {
  return { art, mode: "say", label: "Скажи и выбери", title, instruction, options, correct, answer, tip, ...extra };
}

function rule(art, title, text, instruction, tip) {
  return { art, mode: "book", label: "Разберём пример", title, text, instruction, tip, answer: text };
}

function tiles(art, title, order, tip) {
  return { art, mode: "write", label: "Собери фразу", title, order, tip,
    instruction: "Нажимай на слова по порядку. Запиши фразу.",
    answer: order.join(" ") + "." };
}

function listen(n, title, options, correct, script, answer) {
  return choice("hero", title, "Слушайте дважды. Каждый пишет ответ. Затем выбирайте вместе.", options, correct, answer,
    "Читайте с телефона или закройте экран. В первый раз дети слушают, во второй записывают. № " + ((n - 1) % 3 + 1) + " объясняет выбор словами из рассказа.",
    { mode: "listen", label: "Слушаем · " + n, script });
}

const warmup = [
  choice("hero", "Who is the tallest?", "Назови героя и выбери его имя.", cast, "Bo", "Bo is the tallest.",
    "Дайте детям номера 1, 2 и 3 слева направо. У каждого тетрадь. Покажите героев по порядку. Pip — мышонок, Kit — лиса, Bo — медведь. Прочитайте вопрос вслух. Нажмите на подчёркнутое слово для перевода.",
    { label: "Лесная ярмарка", names: true }),
  choice("hero", "Kit is … than Pip.", "Скажи, кто выше.", ["tall", "taller", "the tallest"], "taller", "Kit is taller than Pip.",
    "№ 1 показывает двух героев. № 2 заканчивает предложение. № 3 сравнивает Бо и Кит."),
  choice("hero", "Who has a longer tail, Kit or Pip?", "Посмотри на хвосты.", ["Pip", "Kit"], "Kit", "Kit has a longer tail than Pip.",
    "Напомните разницу между is taller и has a longer tail. Пусть дети покажут длинный хвост."),
  { art: "hero", mode: "say", label: "По кругу", title: "Кто выше, кто ниже?",
    text: "Pip is shorter than Kit.", instruction: "Каждый сравнивает двух зверят по росту. Меняйте пары.",
    tip: "Покажите на пару и скажите образец. По очереди назовите пары Бо и Пип, Кит и Бо, Пип и Бо.",
    answer: "Bo is taller than Pip.\nKit is shorter than Bo.\nPip is shorter than Bo." },
];

const shortRules = [
  rule("kind", "Сравним двоих", "Bo is kinder than Kit.", "К kind добавь -er. Перед вторым именем поставь than.",
    "Для примера представьте, что только Бо поделился зонтом. Назовите другое имя вместо Kit. Для smart тоже добавляем -er."),
  rule("brave", "Кто самый смелый?", "Pip is the bravest of the three.", "Для «самый» нужны the и -est. В brave уже есть e, добавь только -r или -st.",
    "Произнесите brave → braver → the bravest. Для kind и smart добавляем -est."),
  rule("funny", "Куда делась y?", "funny → funnier → the funniest", "В funny и lazy меняем y на i перед -er и -est.",
    "Дети пальцем пишут в воздухе i. Затем в тетради пишут lazier и the laziest."),
  rule("shy", "А в shy оставь y", "shy → shyer → the shyest", "Pip is shyer than Kit.",
    "Сравните со словом funny. Здесь тренируем американские формы shyer и shyest. Произнесите по слогам, затем слитно. Не сравнивайте детей."),
];

const practice1 = [
  choice("lazy", "Bo is … than Kit today.", "Кто ленивее? Прочитай фразу.", ["lazy", "the laziest", "lazier"], "lazier",
    "Bo is lazier than Kit today.", "Дайте найти на рисунке две подсказки. Кит работает, а грабли Бо лежат на земле."),
  choice("shy", "Pip is … than Kit on stage.", "Пип застенчивее Кит.", ["shyer", "shy", "the shyest"], "shyer",
    "Pip is shyer than Kit on stage.", "Спросите, какую букву нужно сохранить в shy."),
  tiles("brave", "Пип самый смелый из троих", ["Pip", "is", "the", "bravest", "of the three"],
    "Каждый собирает фразу в тетради. Затем дети добавляют на экране по одному слову. Для исправления нажмите на выбранное слово."),
  listen(1, "Who is the funniest?", cast, "Kit",
    "Pip tells a joke. Bo tells a funnier joke. Then Kit dances with a pot on her head. Everyone laughs. Pip says, “Kit is even funnier than Bo!”",
    "Kit is the funniest."),
  listen(2, "Кого описал Бо?", ["Pip", "Kit", "Bo"], "Pip",
    "My friend is shorter than Kit. He’s shy on stage, but he walks into a dark cave to help a duck. He’s very brave.",
    "Pip is shy, but he’s brave."),
  listen(3, "Какое слово подходит?", ["lazy", "smart", "shy"], "smart",
    "The ball is under the bench. Bo can’t reach it. Kit has an idea. She gets the ball with a stick.",
    "Kit is smart. She uses a stick."),
];

// Each clue alone leaves two possible winners. Change both the speaking order and the winner.
function medals(rounds) {
  return rounds.map(([word, a, b, c], i) => {
    const [, more, most] = ladder(word);
    const clues = [a + " is " + more + " than " + b + ".", b + " is " + more + " than " + c + "."];
    if (i % 2) clues.reverse();
    return choice("hero", "Who is " + most + "?", "Откройте улики по одной. Смотрит только чтец. Потом закройте и скажите вслух.",
      cast, a, a + " is " + most + ".\n" + clues.join(" "),
      "Новая история в каждом раунде. Двое отворачиваются, пока чтец запоминает свою улику. Ведущий задаёт вопрос и слушает обоих. Каждый рисует в тетради стрелки от первого имени ко второму в каждой фразе. Ведущий называет победителя полной фразой. Сверьте обе стрелки.",
      { mode: "team", label: "Две улики · " + (i + 1), roles: roles(i), jobs: ["Читает улику 1", "Читает улику 2", "Задаёт вопрос"], secrets: clues });
  });
}

function interview(i, art, question, frame, answer) {
  return { art, mode: "team", label: "Интервью · " + (i + 1), roles: roles(i),
    jobs: ["Спроси", "Ответь", "Запиши и прочти"], title: question, text: frame, answer,
    tip: "Первый читает вопрос, второй отвечает по картинке или придумывает ответ. Третий записывает услышанное и читает вслух. Первый сверяет имя и форму. Принимайте разные обоснованные версии." };
}

const stop = {
  art: "hero", mode: "write", label: "Конец первой части", title: "Здесь можно остановиться",
  instruction: "Запиши одно сравнение про героев. Прочитай соседу. Он называет исходное слово.",
  answer: "Kit is funnier than Bo. → funny\nPip is the bravest. → brave\nBo is kinder than Kit. → kind",
  tip: "В следующий раз откройте «Часть 2» в этапах. Там будет короткое повторение. Если осталось время, возьмите запасной раунд первой части.",
  pause: true,
};

const recall = [
  choice("hero", "Who is the shortest?", "Вспомните троих друзей.", cast, "Pip", "Pip is the shortest.",
    "Снова присвойте детям номера 1, 2, 3. Слева направо — Pip, Kit и Bo. Попросите показать самого высокого, затем самого низкого.", { names: true }),
  choice("funny", "Kit is … than Bo.", "Кит смешнее Бо.", ["funnier", "the funniest", "funny"], "funnier",
    "Kit is funnier than Bo.", "Каждый запишет недостающее слово и объяснит, что случилось с y."),
  choice("shy", "Pip is … of the three.", "Пип самый застенчивый.", ["shyer", "shy", "the shyest"], "the shyest",
    "Pip is the shyest of the three.", "Попросите сравнить написание с funniest."),
  { art: "brave", mode: "say", label: "Без подсказки", title: "Какой Пип в пещере?",
    instruction: "Назовите слово, сравните Пипа с Бо, затем выберите самого смелого из троих.",
    answer: "Pip is brave.\nPip is braver than Bo.\nPip is the bravest of the three.",
    tip: "По одной фразе каждому. Если трудно, начните со слова brave. Поменяйте очередь и повторите с kind." },
];

const longRules = [
  rule("careful", "Сравним двоих", "Bo is more careful than Kit.", "Перед careful ставим more. Само слово не меняется.",
    "Бо несёт чай, а Кит в этой истории пролила свой. Дайте заменить careful на helpful и patient. Используйте тот же порядок."),
  rule("creative", "Выберем из троих", "Kit is the most creative.", "Для «самый» ставим the most перед словом.",
    "Для всех шести новых слов используем more и the most. Скажите creative → more creative → the most creative."),
];

const practice2 = [
  choice("helpful", "Kit is … than Bo today.", "Кит охотнее помогает.", ["the most helpful", "more helpful", "helpful"], "more helpful",
    "Kit is more helpful than Bo today.", "В этой истории Бо отдыхает. Напомните о граблях под деревом."),
  choice("generous", "Pip is … of the three.", "Пип самый щедрый.", ["the most generous", "generous", "more generous"], "the most generous",
    "Pip is the most generous of the three.", "Пусть дети сравнят две тарелки. Спросите, какую часть угощения отдал Пип."),
  tiles("confident", "Теперь Пип увереннее, чем прежде", ["Pip", "is", "more", "confident", "than", "before"],
    "Напомните, как Пип прятался за занавесом. Сравнить можно и одного героя в разные моменты."),
  listen(4, "Who is the most patient?", cast, "Bo",
    "Kit waits for a minute. Pip waits for two minutes. Bo sits and smiles. He waits all day for the snail.",
    "Bo is the most patient."),
  listen(5, "Кто помог Пипу?", cast, "Kit",
    "Pip drops his apples. Bo wants to help, but his paws are full. Kit picks up every apple and gives the basket back to Pip.",
    "Kit helps Pip. She is helpful."),
  listen(6, "Каким стал Пип?", ["more careful", "more patient", "more confident"], "more confident",
    "Last week Pip hid behind the curtain. Today he walks on stage, smiles and speaks to everyone. He isn’t afraid to speak now.",
    "Pip is more confident now."),
];

// A visitor knows only the color. The guide knows two possible qualities.
// The third child listens for two names, without knowing which one will be needed.
const tickets = [
  ["green", "red", "careful", "creative", "Bo", "Kit",
    "Kit is more creative than Bo and Pip. Bo is more careful than Kit and Pip."],
  ["yellow", "blue", "helpful", "patient", "Kit", "Pip",
    "Pip is more patient than Kit and Bo. Kit is more helpful than Pip and Bo."],
  ["red", "green", "confident", "generous", "Kit", "Bo",
    "Bo is more generous than Pip and Kit. Kit is more confident than Bo and Pip."],
];
function ticketRound(extra = false) {
  return tickets.map(([x, y, w, v, a, b, script], i) => {
    const useY = extra ? i !== 1 : i === 1;
    const [color, word, who] = useY ? [y, v, b] : [x, w, a];
    const numbers = roles(i);
    return choice("hero", "К кому идти?", "Секреты читаем по одному. Затем назовите цвет, нужное качество и имя.",
      cast, who, color + " → " + word + " → " + who + "\nGo to " + who + ". " + who + " is the most " + word + ".",
      "Первые двое по очереди читают свои карточки. Остальные отворачиваются. Шепните № " + numbers[2] + " текст с телефона, он записывает обе пары. № " + numbers[0] + " называет цвет билета. № " + numbers[1] + " спрашивает, кто самый подходящий. № " + numbers[2] + " отвечает по записи. Все записывают маршрут и сверяют его.",
      { mode: "team", label: "Билет · " + (i + 1), roles: numbers, jobs: ["Билет", "Карта", "Слушает учителя"],
        secrets: ["I have a " + color + " ticket. Where do I go?", x + " → " + w + "\n" + y + " → " + v + "\nWho is the most …?"],
        script, support: "I have a … ticket.\nWho is the most …?\nGo to …" });
  });
}

function pair(i, title, pictures, correct, answer) {
  return { mode: "say", label: "Выбирает № " + i, title, pictures, correct, answer,
    instruction: "Нажми на картинку и объясни свой выбор.",
    tip: "Один читает вопрос и выбирает рисунок. Двое других называют поступок и противоположную ситуацию. Поменяйтесь на следующем экране." };
}
const pairs = [
  pair(1, "Where is Pip shyer?", ["confident", "shy"], "shy", "Pip is shyer behind the curtain."),
  pair(2, "Where is Kit more helpful?", ["helpful", "funny"], "helpful", "Kit is more helpful here. She picks up the apples."),
  pair(3, "Where is Bo lazier?", ["careful", "lazy"], "lazy", "Bo is lazier here. Kit works, but Bo doesn’t help."),
];

const mix = [
  choice("hero", "Kit has a … tail than Pip.", "Сравни хвосты.", ["longer", "long", "the longest"], "longer",
    "Kit has a longer tail than Pip.", "Напомните, что после has a здесь идут признак и существительное. Пусть дети покажут кончик хвоста Кит."),
  choice("patient", "Bo is … than Kit.", "Бо терпеливее Кит.", ["patient", "the most patient", "more patient"], "more patient",
    "Bo is more patient than Kit.", "Попросите объяснить выбор и заменить patient на kind, изменив форму."),
  tiles("hero", "Бо самый высокий из троих", ["Bo", "is", "the", "tallest", "of the three"],
    "После сборки поменяйте высокий на большой. Дети пишут biggest с двумя g."),
  choice("smart", "Kit is … of the three.", "Кит самая сообразительная.", ["smarter", "the smartest", "smart"], "the smartest",
    "Kit is the smartest of the three.", "Пусть дети объяснят, как Кит достала мяч."),
  tiles("creative", "Кит изобретательнее Пипа", ["Kit", "is", "more", "creative", "than", "Pip"],
    "После проверки замените creative на funny и попросите переписать предложение."),
  { art: "hero", mode: "write", label: "Редактор", title: "Найди лишнее слово",
    text: "Bo is more taller than Kit.", instruction: "Исправь фразу в тетради. Затем замени tall на careful.",
    answer: "Bo is taller than Kit.\nBo is more careful than Kit.",
    tip: "Сначала каждый пишет сам. Один читает исправление, другой объясняет выбор, третий читает новую фразу." },
];

function storyteller(i, art, who, task, answer) {
  return { art, mode: "say", label: "Рассказ · " + (i + 1), title: "История про " + who,
    instruction: task, roles: roles(i), jobs: ["Расскажи", "Запиши сравнение", "Задай вопрос"],
    support: "This is …\n… is … than …\n… is the …\nWhy? Because …",
    tip: "Рассказчик говорит без чтения. Второй читает вслух одно записанное сравнение. Третий задаёт вопрос о сюжете, рассказчик отвечает. Предложите опору только при заминке.",
    answer };
}

const workshop = [
  { art: "creative", mode: "write", label: "Мастерская", title: "Придумай новый номер",
    instruction: "№ 1 — Пип, № 2 — Кит, № 3 — Бо. Нарисуй выступление. Запиши три подсказки про внешность, поступок и характер.",
    tip: "№ 1 берёт Пипа, № 2 — Кит, № 3 — Бо. Следом каждый расскажет о своём номере. Пусть добавят сравнение с другом и выберут, в чём герой лучший.",
    answer: "Kit · long tail · a leaf boat · creative\nKit makes a boat. She is more creative than Bo." },
  storyteller(0, "confident", "Пипа", "Опиши Пипа, его номер и то, как он изменился. Кто самый смелый?",
    "Pip is the shortest. He sings on stage. He’s more confident than before. I think he’s the bravest.\nWhat does he sing? A song about a duck."),
  storyteller(1, "funny", "Кит", "Опиши Кит и её выступление. Сравни её с Бо. Чем она всех удивила?",
    "Kit has a long tail. She dances in a funny hat. She’s funnier than Bo. She’s the most creative.\nWhat’s she wearing on her head? A pot!"),
  storyteller(2, "careful", "Бо", "Опиши Бо и его номер. Сравни его с Кит. Что у него получается лучше всех?",
    "Bo is taller than Kit. He dances with three cups. He is the most careful. He doesn’t spill the tea.\nHow many cups does he have? Three."),
];

const finish = {
  art: "confident", mode: "write", label: "Финал", title: "Две фразы на память",
  instruction: "Напиши сравнение о внешности и фразу о характере со словом «самый». Прочитай их без подсказки.",
  tip: "Поменяйтесь тетрадями по кругу. Найдите than и the. Попросите назвать ещё одну форму со словом из другой группы.",
  answer: "Bo is taller than Kit. Bo is the most patient.\nPip is shorter than Bo. Pip is the bravest.",
  end: true,
};

function section(part, id, name, minutes, steps) {
  return { part, id, name, minutes, steps };
}
export const sections = [
  section(1, "start", "Вспоминаем внешность", 4, warmup),
  section(1, "stories", "Шесть поступков", 6, stories(first)),
  section(1, "short", "Как добавить -er и -est", 4, shortRules),
  section(1, "chain", "Три формы вслух", 4, drills(first, ["Kit", "Bo", "Bo", "Kit", "Kit", "Pip"])),
  section(1, "listen", "Фразы и загадки на слух", 6, practice1),
  section(1, "medals", "Игра «Две улики»", 6, medals([
    ["brave", "Pip", "Kit", "Bo"], ["funny", "Kit", "Bo", "Pip"], ["kind", "Bo", "Pip", "Kit"],
  ])),
  section(1, "talk", "Интервью по кругу", 5, [
    interview(0, "brave", "Who is braver, Pip or Bo?", "I think … is braver than …", "I think Pip is braver than Bo."),
    interview(1, "funny", "Who is the funniest?", "… is the funniest. Look at …", "Kit is the funniest. Look at her hat!"),
    interview(2, "shy", "Is Kit shyer than Pip?", "No, …", "No, Pip is shyer than Kit."),
  ]),
  section(1, "pause", "Остановка", 2, [stop]),
  section(2, "restart", "После перерыва", 4, recall),
  section(2, "actions", "Новые поступки", 6, stories(second)),
  section(2, "long", "More и the most", 2, longRules),
  section(2, "echo", "Скажи по образцу", 4, drills(second, ["Kit", "Bo", "Bo", "Pip", "Pip", "Bo"])),
  section(2, "mystery", "Слушаем и проверяем", 6, practice2),
  section(2, "tickets", "Игра «Билет на ярмарку»", 6, ticketRound()),
  section(2, "pictures", "Сравни картинки", 2, pairs),
  section(2, "mix", "Внешность и характер", 5, mix),
  section(2, "show", "Наше выступление", 8, workshop),
  section(2, "finish", "Финал", 2, [finish]),
];

export const extras = [
  section(1, "bonus1", "Ещё три расследования", 5, medals([
    ["smart", "Kit", "Pip", "Bo"], ["shy", "Pip", "Bo", "Kit"], ["funny", "Bo", "Pip", "Kit"],
  ])),
  section(2, "bonus2", "Билеты другого цвета", 5, ticketRound(true)),
  section(2, "bonus3", "Изобрази без слов", 4, ["patient", "helpful", "creative"].map((word, i) => ({
    art: "hero", mode: "team", label: "Пантомима · " + (i + 1), title: "Угадай поступок",
    roles: roles(i), jobs: ["Покажи", "Угадай", "Сравни"], secrets: [word],
    instruction: "Смотрит только актёр. Покажи, что делает герой. Друзья угадают слово и придумают сравнение.",
    tip: "Предложите актёру вспомнить сцену с ярмарки. Принимайте разные формы сравнения. Все записывают подходящую фразу.",
    answer: ["Bo is more patient than Kit.", "Kit is the most helpful.", "Kit is more creative than Bo."][i],
  }))),
];
