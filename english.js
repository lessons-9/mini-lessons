const rule = (title, text, example, translation) => ({
  title, text, example: [example, '', translation],
});

const word = (term, meaning, explanation, example, translation) => [
  term, '', meaning, explanation, example, '', translation,
];

const choice = (prompt, cue, options, answer, feedback) => ({
  kind: 'choice', prompt, cue, options, answer, feedback,
});

const order = (prompt, cue, options, correct, feedback) => ({
  kind: 'order', prompt, cue, options, answer: [correct], feedback,
});

const input = (prompt, cue, answer, feedback) => ({
  kind: 'input', prompt, cue, answer, feedback,
});

export const english = {
  id: 'english',
  name: 'Английский',
  title: 'Степени сравнения',
  description: 'Сравниваем предметы, описываем внешность и учимся говорить «лучше» и «хуже».',
  topics: [
    {
      id: 'basics',
      title: 'Сравниваем предметы',
      intro: 'Сначала назови признак. Затем сравни два предмета или выбери один из всей группы.',
      notes: [
        rule('Обычная форма', 'Назови признак: a long pencil или The pencil is long.', 'This pencil is long.', 'Этот карандаш длинный.'),
        rule('Сравнительная степень', 'К коротким словам, таким как long или tall, добавь er. Когда называешь второй предмет, поставь перед ним than.', 'Pencil A is longer than pencil B.', 'Карандаш A длиннее карандаша B.'),
        rule('Превосходная степень', 'Чтобы выбрать самый длинный предмет из группы, используй the и добавь к слову est. Группу можно назвать в конце.', 'Pencil A is the longest in the set.', 'Карандаш A самый длинный в наборе.'),
      ],
      words: [
        word('long', 'длинный', 'long, longer, the longest', 'The blue ruler is longer than the green ruler.', 'Синяя линейка длиннее зелёной.'),
        word('short', 'короткий, невысокий', 'short, shorter, the shortest', 'Pencil C is the shortest.', 'Карандаш C самый короткий.'),
        word('tall', 'высокий ростом', 'tall, taller, the tallest', 'Leo is taller than Mia.', 'Лео выше Мии.'),
        word('than', 'чем', 'Ставим перед тем, с чем сравниваем.', 'The blue pencil is shorter than the red pencil.', 'Синий карандаш короче красного.'),
        word('the', 'определённый артикль', 'В нашей модели ставим the перед превосходной формой.', 'That is the tallest tree in the park.', 'Это самое высокое дерево в парке.'),
        word('in the set', 'в наборе', 'Помогает назвать группу, из которой выбираем.', 'This is the longest pencil in the set.', 'Это самый длинный карандаш в наборе.'),
      ],
      exercises: [
        choice('Pencil A is ___ than pencil B.', 'A: 15 см, B: 10 см. Используй long.', ['the longest', 'longer', 'long'], 'longer', 'Мы сравниваем два карандаша. К long прибавляем er.'),
        choice('Pencil C is ___.', 'A: 15 см, B: 10 см, C: 5 см. Какой самый короткий?', ['shortest than', 'shorter', 'the shortest'], 'the shortest', 'Карандаш C самый короткий из трёх. Используем the shortest.'),
        choice('Leo is taller ___ Mia.', 'Лео выше Мии.', ['than', 'the', 'in'], 'than', 'Than показывает, с кем сравниваем Лео.'),
        choice('Mia is ___ tallest in the group.', 'Мия самая высокая в группе.', ['than', 'the', 'a'], 'the', 'В сочетании the tallest нужен артикль the.'),
        choice('The blue ruler is ___.', 'Синяя линейка длинная. В этой фразе никого ни с кем не сравниваем.', ['long', 'longer', 'the longest'], 'long', 'Просто называем признак, поэтому подходит long.'),
        order('Собери предложение.', 'Синяя линейка короче красной линейки.', ['the red ruler', 'than', 'The blue ruler', 'shorter', 'is'], ['The blue ruler', 'is', 'shorter', 'than', 'the red ruler'], 'Сначала называем предмет, затем ставим is, shorter, than и второй предмет.'),
        order('Собери предложение.', 'Это самое высокое дерево в парке.', ['tree', 'is', 'in the park', 'the tallest', 'This'], ['This', 'is', 'the tallest', 'tree', 'in the park'], 'После is ставим the tallest и указываем, что именно самое высокое: tree.'),
      ],
    },
    {
      id: 'spelling',
      title: 'Как меняется написание',
      intro: 'Подсказка для er и est: посмотри на последние буквы слова.',
      notes: [
        rule('На конце e', 'Если слово заканчивается на e, прибавь только r или st. Например, nice, nicer, the nicest.', 'This notebook is nicer than that one.', 'Эта тетрадь симпатичнее той.'),
        rule('На конце согласная и y', 'Замени y на i и прибавь er или est. Например, easy, easier, the easiest.', 'This is the easiest question.', 'Это самый лёгкий вопрос.'),
        rule('Как в big и hot', 'У коротких слов вроде big и hot удваиваем последнюю согласную: bigger, biggest, hotter, hottest. У short в конце две согласные rt, поэтому получаются shorter и shortest.', 'My bag is bigger than your bag.', 'Моя сумка больше твоей.'),
      ],
      words: [
        word('nice', 'приятный, симпатичный', 'nice, nicer, the nicest', 'This card is the nicest.', 'Эта открытка самая симпатичная.'),
        word('easy', 'лёгкий, простой', 'easy, easier, the easiest', 'Task A is easier than task B.', 'Задание A легче задания B.'),
        word('big', 'большой', 'big, bigger, the biggest', 'This is the biggest bag.', 'Это самая большая сумка.'),
        word('hot', 'горячий', 'hot, hotter, the hottest', 'The tea is hotter than the milk.', 'Чай горячее молока.'),
        word('pretty', 'красивый, милый', 'pretty, prettier, the prettiest. Можно описывать открытки, цветы или рисунки.', 'This flower is prettier than that one.', 'Этот цветок красивее того.'),
      ],
      exercises: [
        choice('This notebook is ___ than that one.', 'Используй nice.', ['niceer', 'the nicest', 'nicer'], 'nicer', 'В nice уже есть e. Добавим только r.'),
        input('This is the ___ question.', 'Впиши форму easy. Слово the уже стоит в предложении.', ['easiest'], 'Меняем y на i и добавляем est: easiest.'),
        choice('My bag is ___ than your bag.', 'Используй big.', ['biger', 'bigger', 'biggest'], 'bigger', 'Удваиваем g: bigger.'),
        input('The tea is ___ than the milk.', 'Впиши форму hot.', ['hotter'], 'Удваиваем t: hotter.'),
        choice('This flower is ___ than that one.', 'Используй pretty.', ['prettier', 'prettyer', 'the prettiest'], 'prettier', 'Меняем y на i и добавляем er: prettier.'),
        choice('This is the ___ pencil.', 'Используй short.', ['shorttest', 'shorter', 'shortest'], 'shortest', 'У short в конце rt. Просто добавляем est: shortest.'),
        input('This is the ___ bag.', 'Впиши форму big. Слово the уже стоит в предложении.', ['biggest'], 'Пишем две g и прибавляем est: biggest.'),
      ],
    },
    {
      id: 'long-words',
      title: 'More и the most',
      intro: 'С длинными словами, такими как beautiful и interesting, форма самого слова остаётся прежней.',
      notes: [
        rule('Сравниваем с другим', 'Поставь more перед прилагательным. Чтобы назвать второй предмет, добавь than.', 'Book A is more interesting than book B.', 'Книга A интереснее книги B.'),
        rule('Выбираем из группы', 'Поставь the most перед прилагательным.', 'This is the most beautiful picture in the book.', 'Это самая красивая картинка в книге.'),
      ],
      words: [
        word('beautiful', 'красивый', 'beautiful, more beautiful, the most beautiful', 'This picture is more beautiful than that one.', 'Эта картинка красивее той.'),
        word('interesting', 'интересный', 'interesting, more interesting, the most interesting', 'Book C is the most interesting.', 'Книга C самая интересная.'),
        word('difficult', 'трудный', 'difficult, more difficult, the most difficult', 'Task C is the most difficult.', 'Задание C самое трудное.'),
      ],
      exercises: [
        choice('Book A is ___ than book B.', 'Книга A интереснее книги B.', ['interesting', 'more interesting', 'the most interesting'], 'more interesting', 'Перед interesting ставим more. Перед второй книгой уже есть than.'),
        choice('This is ___ picture in the book.', 'Это самая красивая картинка в книге.', ['most beautiful', 'more beautiful', 'the most beautiful'], 'the most beautiful', 'Выбираем из всех картинок в книге, поэтому ставим the most beautiful.'),
        choice('Task B is more ___ than task A.', 'Задание B труднее задания A.', ['difficult', 'difficulter', 'the most difficult'], 'difficult', 'С more само прилагательное остаётся прежним.'),
        order('Собери предложение.', 'Книга C самая интересная в списке.', ['interesting', 'Book C', 'in the list', 'the most', 'is'], ['Book C', 'is', 'the most', 'interesting', 'in the list'], 'The most ставим перед interesting, а in the list называет группу.'),
        input('This picture is ___ than that one.', 'Используй beautiful. Впиши всю сравнительную форму.', ['more beautiful'], 'Сравнительная форма beautiful состоит из двух слов: more beautiful.'),
      ],
    },
    {
      id: 'good-bad',
      title: 'Лучше и хуже',
      intro: 'У good и bad свои формы. Прочитай каждую тройку вслух и попробуй сравнить пиццы.',
      notes: [
        rule('Good, better, the best', 'Good значит «хороший». Better значит «лучше», а the best значит «лучший из всех».', 'Pizza A is better than pizza B.', 'Пицца A лучше пиццы B.'),
        rule('Bad, worse, the worst', 'Bad значит «плохой». Worse значит «хуже», а the worst значит «худший из всех».', 'Pizza C is the worst.', 'Пицца C хуже всех.'),
        rule('Ещё одно знакомое исключение', 'Far значит «далеко». Для расстояния возможны farther или further и the farthest или the furthest.', 'The park is farther than the shop.', 'Парк дальше, чем магазин.'),
      ],
      words: [
        word('good', 'хороший', 'Называет признак.', 'This pizza is good.', 'Эта пицца хорошая.'),
        word('better', 'лучше', 'Сравнительная форма good. Сравнение можно продолжить словом than.', 'Juice A is better than juice B.', 'Сок A лучше сока B.'),
        word('the best', 'лучший, лучше всех', 'Превосходная форма good. Здесь пишем the.', 'Pizza A is the best.', 'Пицца A лучше всех.'),
        word('bad', 'плохой', 'Называет признак.', 'This result is bad.', 'Это плохой результат.'),
        word('worse', 'хуже', 'Сравнительная форма bad. Сравнение можно продолжить словом than.', 'This result is worse than that one.', 'Этот результат хуже того.'),
        word('the worst', 'худший, хуже всех', 'Превосходная форма bad. Здесь пишем the.', 'That result is the worst.', 'Тот результат хуже всех.'),
        word('far', 'далёкий, далеко', 'far, farther или further, the farthest или the furthest', 'The zoo is the farthest from home.', 'Зоопарк дальше всего от дома.'),
      ],
      exercises: [
        choice('Pizza A is ___ than pizza B.', 'Оценки за вкус: A 5 из 5, B 3 из 5, C 1 из 5.', ['the best', 'worse', 'better'], 'better', 'У A оценка выше, чем у B. Better than значит «лучше, чем».'),
        choice('Pizza C is ___ than pizza B.', 'Оценки за вкус: A 5 из 5, B 3 из 5, C 1 из 5.', ['worse', 'better', 'the worst'], 'worse', 'У C оценка ниже, чем у B. Worse than значит «хуже, чем».'),
        choice('Pizza A is ___.', 'Оценки за вкус: A 5 из 5, B 3 из 5, C 1 из 5. Выбери лучшую из всех.', ['better', 'good', 'the best'], 'the best', 'У A самая высокая оценка. The best значит «лучше всех».'),
        choice('Pizza C is ___.', 'Оценки за вкус: A 5 из 5, B 3 из 5, C 1 из 5. Выбери худшую из всех.', ['the worst', 'bad', 'worse'], 'the worst', 'У C самая низкая оценка. The worst значит «хуже всех».'),
        order('Собери предложение.', 'Тот результат хуже этого.', ['than', 'is', 'this one', 'That result', 'worse'], ['That result', 'is', 'worse', 'than', 'this one'], 'После is ставим worse, затем than и второй результат.'),
        input('This game is ___ than that one.', 'Эта игра лучше той. Впиши одно слово.', ['better'], 'У good сравнительная форма better.'),
        input('This is ___ result in the set.', 'Это худший результат из всего набора. Впиши два слова.', ['the worst'], 'У bad превосходная форма the worst.'),
        input('The park is ___ than the shop.', 'До парка дальше, чем до магазина. Используй far.', ['farther', 'further'], 'Для расстояния подходят и farther, и further.'),
      ],
    },
    {
      id: 'appearance',
      title: 'Внешность и возраст',
      intro: 'Вспомни слова для описания роста, возраста, волос и глаз. В упражнениях сравниваем измеримые признаки вымышленных персонажей.',
      notes: [
        rule('Рост и возраст с is', 'Когда описываем рост или возраст одного персонажа, можно сказать He is tall или She is young.', 'Sam is younger than Alex.', 'Сэм младше Алекса.'),
        rule('Волосы и глаза с has', 'После has можно назвать признак и то, что описываем: dark hair, light eyes, longer hair.', 'Mia has longer hair than Leo.', 'У Мии волосы длиннее, чем у Лео.'),
      ],
      words: [
        word('young', 'молодой, юный', 'young, younger, the youngest. О возрасте детей younger значит «младше».', 'Mia is younger than Leo.', 'Мия младше Лео.'),
        word('old', 'старый, пожилой', 'old, older, the oldest. При сравнении возраста older значит «старше».', 'Leo is older than Mia.', 'Лео старше Мии.'),
        word('curly hair', 'кудрявые волосы', 'Curly описывает волосы, которые вьются. Формы: curlier, the curliest.', 'Mia has curly hair.', 'У Мии кудрявые волосы.'),
        word('wavy hair', 'волнистые волосы', 'Wavy описывает волосы с мягкими волнами. Формы: wavier, the waviest.', 'Alex has wavy hair.', 'У Алекса волнистые волосы.'),
        word('straight hair', 'прямые волосы', 'Straight описывает волосы без волн или кудрей.', 'Sam has straight hair.', 'У Сэма прямые волосы.'),
        word('short hair', 'короткие волосы', 'Shorter hair значит «более короткие волосы».', 'Leo has short hair.', 'У Лео короткие волосы.'),
        word('long hair', 'длинные волосы', 'Longer hair значит «более длинные волосы».', 'Mia has long hair.', 'У Мии длинные волосы.'),
        word('dark hair', 'тёмные волосы', 'Dark, darker, the darkest.', 'Mia has dark hair.', 'У Мии тёмные волосы.'),
        word('light hair', 'светлые волосы', 'Light, lighter, the lightest. Здесь light описывает цвет.', 'Alex has light hair.', 'У Алекса светлые волосы.'),
        word('light eyes', 'светлые глаза', 'Lighter eyes значит «более светлые глаза».', 'Sam has light eyes.', 'У Сэма светлые глаза.'),
        word('handsome', 'красивый, статный', 'Часто так говорят о мужчине или о персонаже сказки.', 'The prince in the story is handsome.', 'Принц в сказке красивый.'),
        word('good-looking', 'привлекательный, симпатичный', 'Можно сказать more good-looking и the most good-looking.', 'The hero in the story is good-looking.', 'Герой сказки симпатичный.'),
      ],
      exercises: [
        choice('Leo is ___ than Mia.', 'Лео 13 лет, Мии 11. Лео старше.', ['older', 'younger', 'the oldest'], 'older', 'Older than значит «старше, чем».'),
        choice('Mia is ___ in the group.', 'Мии 11 лет, Сэму 12, Лео 13. Мия младше всех.', ['younger', 'the youngest', 'the oldest'], 'the youngest', 'Мия младше остальных. The youngest значит «самая младшая».'),
        choice('У Алекса длинные волнистые волосы.', 'Выбери перевод.', ['Alex has long, straight hair.', 'Alex has short, curly hair.', 'Alex has long, wavy hair.'], 'Alex has long, wavy hair.', 'Long значит «длинные», wavy значит «волнистые».'),
        choice('Mia has dark, curly hair and light eyes.', 'Выбери перевод.', ['У Мии светлые волнистые волосы и тёмные глаза.', 'У Мии тёмные кудрявые волосы и светлые глаза.', 'У Мии короткие прямые волосы и светлые глаза.'], 'У Мии тёмные кудрявые волосы и светлые глаза.', 'Dark значит «тёмные», curly значит «кудрявые», light eyes значит «светлые глаза».'),
        choice('У Лео короткие светлые волосы, а у Сэма прямые волосы.', 'Выбери перевод.', ['Leo has short, light hair and Sam has straight hair.', 'Leo has short, dark hair and Sam has wavy hair.', 'Leo has long, light hair and Sam has curly hair.'], 'Leo has short, light hair and Sam has straight hair.', 'Short значит «короткие», light значит «светлые», straight значит «прямые».'),
        order('Собери предложение.', 'У Мии волосы длиннее, чем у Лео.', ['has', 'than', 'Mia', 'Leo', 'longer hair'], ['Mia', 'has', 'longer hair', 'than', 'Leo'], 'После has ставим longer hair, затем than и имя второго персонажа.'),
        choice('The prince in the story is handsome.', 'Что значит handsome?', ['младше', 'статный, красивый', 'невысокий'], 'статный, красивый', 'Handsome описывает приятную внешность, часто у мужчины или персонажа сказки.'),
        choice('The hero in the story is good-looking.', 'Как ещё можно сказать «симпатичный»?', ['good-looking', 'straight', 'young'], 'good-looking', 'Good-looking значит «привлекательный, симпатичный».'),
      ],
    },
    {
      id: 'review',
      title: 'Итоговая практика',
      intro: 'Сравни книги по длине и по оценкам. Чем больше баллов, тем лучше оценка.',
      notes: [
        rule('Данные о книгах', 'Book A: 20 страниц, оценка 4 из 5. Book B: 40 страниц, оценка 2 из 5. Book C: 60 страниц, оценка 5 из 5.', 'Book B is longer than book A.', 'Книга B длиннее книги A.'),
      ],
      exercises: [
        choice('Book A is ___ than book C.', 'A: 20 страниц. C: 60 страниц. Сравни длину.', ['the shortest', 'longer', 'shorter'], 'shorter', 'У A меньше страниц, чем у C. Shorter than значит «короче, чем».'),
        choice('Book C is ___ in the set.', 'A: 20 страниц. B: 40 страниц. C: 60 страниц. Сравни длину.', ['the longest', 'longer', 'the shortest'], 'the longest', 'У C больше всего страниц. The longest значит «самая длинная».'),
        choice('Book A is ___ than book B.', 'Оценка A: 4 из 5. Оценка B: 2 из 5.', ['worse', 'better', 'the best'], 'better', 'У A оценка выше, чем у B. Здесь подходит better.'),
        input('Book B is ___ than book C.', 'Оценка B: 2 из 5. Оценка C: 5 из 5. Впиши одно слово.', ['worse'], 'У B оценка хуже, чем у C. Нужна форма worse.'),
        order('Собери предложение о лучшей книге.', 'Оценки: A 4 из 5, B 2 из 5, C 5 из 5.', ['in the set', 'Book C', 'the best', 'is'], ['Book C', 'is', 'the best', 'in the set'], 'У C самая высокая оценка. The best значит «лучшая».'),
        input('Book B is ___ in the set.', 'Оценки: A 4 из 5, B 2 из 5, C 5 из 5. Используй bad. Впиши два слова.', ['the worst'], 'У B самая низкая оценка из трёх. The worst значит «худшая».'),
      ],
    },
  ],
};
