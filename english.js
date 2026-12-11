const rule = (title, text, example, translation) => ({
  title, text, example: [example, '', translation],
});

const word = (term, meaning, explanation, example, translation) => [
  term, '', meaning, explanation, example, '', translation,
];

const choice = (prompt, cue, options, answer, feedback, visualCue) => ({
  kind: 'choice', prompt, cue, options, answer, feedback, visualCue,
});

const order = (prompt, cue, options, feedback, ...patterns) => ({
  kind: 'order', prompt, cue, options, feedback, patterns,
  answer: patterns.map(pattern => pattern.flatMap(([, ...tokens]) => tokens)),
});

const input = (prompt, cue, answer, feedback, visualCue) => ({
  kind: 'input', prompt, cue, answer, feedback, visualCue,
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
        rule('Обычная форма', 'Назови предмет, затем поставь is и добавь признак в обычной форме.', 'The blue ruler is long.', 'Синяя линейка длинная.'),
        rule('tall → taller', 'Добавь -er к tall, чтобы получилось taller, «выше». Поставь than прямо перед тем, с кем сравниваешь.', 'Leo is taller than Mia.', 'Лео выше Мии.'),
        rule('tall → the tallest', 'Выбираешь самый высокий предмет из группы? Добавь -est к tall и поставь the перед tallest.', 'This tree is the tallest in the park.', 'Это дерево самое высокое в парке.'),
      ],
      words: [
        word('long', 'длинный', 'long, longer, the longest', 'The blue ruler is long.', 'Синяя линейка длинная.'),
        word('short', 'короткий, невысокий', 'short, shorter, the shortest', 'This pencil is short.', 'Этот карандаш короткий.'),
        word('tall', 'высокий', 'tall, taller, the tallest', 'This tree is tall.', 'Это дерево высокое.'),
        word('than', '«чем». Ставь перед тем, с чем сравниваешь.', 'В примере сравниваем длину синего карандаша с длиной зелёного.', 'The blue pencil is shorter than the green pencil.', 'Синий карандаш короче зелёного.'),
        word('the', 'Ставь перед названием, если понятно, о каком предмете речь. Для «самый» ставь the перед формой на -est.', 'Из всех деревьев в парке выделяем самое высокое.', 'That is the tallest tree in the park.', 'Это самое высокое дерево в парке.'),
        word('in the set', '«в наборе». Ставь в конце, чтобы назвать всю группу.', '', 'This is the longest pencil in the set.', 'Это самый длинный карандаш в наборе.'),
      ],
      exercises: [
        choice('Pencil A is ___ than pencil B.', 'Карандаш A длиннее карандаша B.', ['the longest', 'longer', 'long'], 'longer', 'Сравниваем два карандаша. К long прибавляем -er.', 'A: 15 см, B: 10 см.'),
        choice('Pencil C is ___.', 'Карандаш C самый короткий.', ['shortest than', 'shorter', 'the shortest'], 'the shortest', 'Выбираем из всех трёх. Перед short с окончанием -est нужен артикль the.', 'A: 15 см, B: 10 см, C: 5 см.'),
        choice('Leo is taller ___ Mia.', 'Лео выше Мии.', ['than', 'the', 'in'], 'than', 'Than показывает, с кем сравниваем Лео.'),
        choice('That tree is ___ tallest in the park.', 'Вон то дерево самое высокое в парке.', ['than', 'the', 'a'], 'the', 'Когда говорим «самый высокий» среди всех деревьев, ставим the перед tallest.'),
        choice('The blue ruler is ___.', 'Синяя линейка длинная.', ['long', 'longer', 'the longest'], 'long', 'Называем признак одной линейки. Используем long.'),
        order('Собери предложение.', 'Зелёная линейка короче синей.',
          ['the blue ruler', 'than', 'The green ruler', 'shorter', 'is'],
          'Перед второй линейкой ставим than.',
          [['Что', 'The green ruler'], ['Является', 'is'], ['Короче', 'shorter'], ['Чем', 'than'], ['Что', 'the blue ruler']]),
        order('Собери предложение.', 'Это самое высокое дерево в парке.',
          ['tree', 'is', 'in the park', 'the tallest', 'This'],
          'Оба порядка допустимы. The tallest значит «самое высокое».',
          [['Это', 'This'], ['Является', 'is'], ['Самое высокое', 'the tallest'], ['Что', 'tree'], ['Где', 'in the park']],
          [['Это дерево', 'This', 'tree'], ['Является', 'is'], ['Самое высокое', 'the tallest'], ['Где', 'in the park']]),
      ],
    },
    {
      id: 'spelling',
      title: 'Как меняется написание',
      intro: 'Подсказка для er и est: посмотри на последние буквы слова.',
      notes: [
        rule('На конце e', 'Если слово заканчивается на e, прибавь только r или st. Например, nice, nicer, the nicest.', 'This notebook is nicer than that one.', 'Эта тетрадь симпатичнее той.'),
        rule('На конце согласная и y', 'Замени y на i и прибавь er или est. Например, easy, easier, the easiest.', 'This is the easiest question.', 'Это самый лёгкий вопрос.'),
        rule('Когда удваиваем согласную', 'Если в односложном слове сразу перед последней согласной стоит одна гласная буква, обычно удваиваем согласную перед -er и -est. Например, big → bigger, hot → hotter.', 'My bag is bigger than your bag.', 'Моя сумка больше твоей.'),
      ],
      words: [
        word('nice', 'приятный, симпатичный', 'nice, nicer, the nicest', 'This picture is nice.', 'Эта картинка симпатичная.'),
        word('easy', 'лёгкий, простой', 'easy, easier, the easiest', 'This task is easy.', 'Это задание лёгкое.'),
        word('big', 'большой', 'big, bigger, the biggest', 'This bag is big.', 'Эта сумка большая.'),
        word('hot', 'горячий', 'hot, hotter, the hottest', 'The tea is hotter than the milk.', 'Чай горячее молока.'),
        word('pretty', 'красивый, милый', 'pretty, prettier, the prettiest. Можно описывать открытки, цветы или рисунки.', 'This flower is prettier than that one.', 'Этот цветок красивее того.'),
      ],
      exercises: [
        choice('This notebook is ___ than that one.', 'Эта тетрадь симпатичнее той.', ['niceer', 'the nicest', 'nicer'], 'nicer', 'В nice уже есть e. Добавим только r.'),
        input('This is the ___ task.', 'Это самое лёгкое задание. Используй easy.', ['easiest'], 'В easy перед y стоит согласная. Меняем y на i и прибавляем -est.'),
        choice('My bag is ___ than your bag.', 'Моя сумка больше твоей.', ['biger', 'bigger', 'biggest'], 'bigger', 'В big перед g стоит одна гласная буква. Перед -er удваиваем g.'),
        input('The tea is ___ than the milk.', 'Чай горячее молока. Используй hot.', ['hotter'], 'В hot перед t стоит одна гласная буква. Перед -er удваиваем t.'),
        choice('This flower is ___ than that one.', 'Этот цветок красивее того.', ['prettier', 'prettyer', 'the prettiest'], 'prettier', 'В pretty перед y стоит согласная. Меняем y на i и прибавляем -er.'),
        choice('This is the ___ pencil.', 'Это самый короткий карандаш.', ['shorttest', 'shorter', 'shortest'], 'shortest', 'У short на конце две согласные. Добавляем -est без удвоения.'),
        input('This is the ___ bag.', 'Это самая большая сумка. Используй big.', ['biggest'], 'В big перед g стоит одна гласная буква. Перед -est удваиваем g.'),
      ],
    },
    {
      id: 'long-words',
      title: 'More и the most',
      intro: 'С длинными словами, такими как beautiful и interesting, форма самого слова остаётся прежней.',
      notes: [
        rule('more + прилагательное', 'Чтобы сравнить два предмета, поставь more перед длинным прилагательным. Само слово сохраняет свою форму.', 'Book A is more interesting than book B.', 'Книга A интереснее книги B.'),
        rule('the most + прилагательное', 'The most перед длинным прилагательным значит «самый». Само слово сохраняет свою форму.', 'This is the most beautiful picture in the book.', 'Это самая красивая картинка в книге.'),
      ],
      words: [
        word('beautiful', 'красивый', 'beautiful, more beautiful, the most beautiful', 'This picture is beautiful.', 'Эта картинка красивая.'),
        word('interesting', 'интересный', 'interesting, more interesting, the most interesting', 'This book is interesting.', 'Эта книга интересная.'),
        word('difficult', 'трудный', 'difficult, more difficult, the most difficult', 'This task is difficult.', 'Это задание трудное.'),
      ],
      exercises: [
        choice('Book A is ___ than book B.', 'Книга A интереснее книги B.', ['interesting', 'more interesting', 'the most interesting'], 'more interesting', 'Перед interesting ставим more. Перед второй книгой уже есть than.'),
        choice('This is ___ picture in the book.', 'Это самая красивая картинка в книге.', ['most beautiful', 'more beautiful', 'the most beautiful'], 'the most beautiful', 'Перед длинным прилагательным для «самая» нужны оба слова the most.'),
        choice('Task B is more ___ than task A.', 'Задание B труднее задания A.', ['difficult', 'difficulter', 'the most difficult'], 'difficult', 'С more само прилагательное остаётся прежним.'),
        order('Собери предложение.', 'Книга C самая интересная в списке.',
          ['interesting', 'Book C', 'in the list', 'the most', 'is'],
          'The most interesting значит «самая интересная».',
          [['Что', 'Book C'], ['Является', 'is'], ['Самая интересная', 'the most', 'interesting'], ['Где', 'in the list']]),
        input('This picture is ___ than that one.', 'Эта картинка красивее той. Используй beautiful.', ['more beautiful'], 'При сравнении ставим more перед beautiful. Написание beautiful сохраняется.'),
      ],
    },
    {
      id: 'good-bad',
      title: 'Лучше и хуже',
      intro: 'У good и bad свои формы. Прочитай каждую тройку вслух и попробуй сравнить пиццы.',
      notes: [
        rule('good → better → the best', 'Good значит «хороший». Better значит «лучше», а the best значит «лучше всех».', 'Pizza A is better than pizza B.', 'Пицца A лучше пиццы B.'),
        rule('bad → worse → the worst', 'Bad значит «плохой». Worse значит «хуже», а the worst значит «хуже всех».', 'Pizza C is the worst.', 'Пицца C хуже всех.'),
      ],
      words: [
        word('good', 'хороший', 'Называет признак.', 'This pizza is good.', 'Эта пицца хорошая.'),
        word('better', 'лучше', 'Сравнительная форма good. Сравнение можно продолжить словом than.', 'Juice A is better than juice B.', 'Сок A лучше сока B.'),
        word('the best', 'лучший, лучше всех', 'Превосходная форма good. Здесь пишем the.', 'Pizza A is the best.', 'Пицца A лучше всех.'),
        word('bad', 'плохой', 'Называет признак.', 'This result is bad.', 'Это плохой результат.'),
        word('worse', 'хуже', 'Сравнительная форма bad. Сравнение можно продолжить словом than.', 'This result is worse than that one.', 'Этот результат хуже того.'),
        word('the worst', 'худший, хуже всех', 'Превосходная форма bad. Здесь пишем the.', 'That result is the worst.', 'Тот результат хуже всех.'),
      ],
      exercises: [
        choice('Pizza A is ___ than pizza B.', 'Пицца A лучше пиццы B.', ['the best', 'worse', 'better'], 'better', 'С than сравниваем две пиццы. У good для такого сравнения своя форма better.', 'A 5 из 5, B 3 из 5, C 1 из 5.'),
        choice('Pizza C is ___ than pizza B.', 'Пицца C хуже пиццы B.', ['worse', 'better', 'the worst'], 'worse', 'С than сравниваем две пиццы. Сравнительная форма bad пишется worse.', 'A 5 из 5, B 3 из 5, C 1 из 5.'),
        choice('Pizza A is ___.', 'Пицца A лучшая из всех.', ['better', 'good', 'the best'], 'the best', 'При выборе из всей группы у good особая форма the best. Артикль входит в неё.', 'A 5 из 5, B 3 из 5, C 1 из 5.'),
        choice('Pizza C is ___.', 'Пицца C худшая из всех.', ['the worst', 'bad', 'worse'], 'the worst', 'При выборе из всей группы у bad особая форма the worst. Артикль входит в неё.', 'A 5 из 5, B 3 из 5, C 1 из 5.'),
        order('Собери предложение.', 'Тот результат хуже этого.',
          ['than', 'is', 'this one', 'That result', 'worse'],
          'Перед результатом, с которым сравниваем, ставим than.',
          [['Что', 'That result'], ['Является', 'is'], ['Хуже', 'worse'], ['Чем', 'than'], ['Что', 'this one']]),
        input('This game is ___ than that one.', 'Эта игра лучше той. Впиши одно слово.', ['better'], 'У good сравнительная форма better.'),
        input('This is ___ result in the set.', 'Это худший результат из всего набора. Впиши два слова.', ['the worst'], 'У bad превосходная форма the worst.'),
        input('This puzzle is ___ than that one.', 'Эта головоломка хуже той.', ['worse'], 'Сравнительная форма bad пишется worse. После than стоит вторая головоломка.'),
      ],
    },
    {
      id: 'appearance',
      title: 'Внешность и возраст',
      intro: 'Вспомни слова для описания роста, возраста, волос и глаз. В упражнениях сравниваем измеримые признаки вымышленных персонажей.',
      notes: [
        rule('Рост и возраст с is', 'Когда описываем рост или возраст одного персонажа, можно сказать He is tall или She is young.', 'Sam is younger than Alex.', 'Сэм младше Алекса.'),
        rule('Как он выглядит?', 'Чтобы описать волосы или глаза, используй has.', 'Alex has wavy hair.', 'У Алекса волнистые волосы.'),
      ],
      words: [
        word('young', 'молодой, юный', 'Younger значит «младше», the youngest значит «самый младший».', 'Mia is the youngest in the group.', 'Мия младше всех в группе.'),
        word('old', 'старый, пожилой', 'old, older, the oldest. При сравнении возраста older значит «старше».', 'Leo is older than Mia.', 'Лео старше Мии.'),
        word('curly hair', 'кудрявые волосы', 'Curly описывает волосы, которые вьются. Формы: curlier, the curliest.', 'Mia has curly hair.', 'У Мии кудрявые волосы.'),
        word('wavy hair', 'волнистые волосы', 'Wavy описывает волосы с мягкими волнами. Формы: wavier, the waviest.', 'Alex has wavy hair.', 'У Алекса волнистые волосы.'),
        word('straight hair', 'прямые волосы', 'Straight описывает волосы без волн или кудрей.', 'Sam has straight hair.', 'У Сэма прямые волосы.'),
        word('short hair', 'короткие волосы', 'Shorter hair значит «более короткие волосы».', 'Leo has short hair.', 'У Лео короткие волосы.'),
        word('long hair', 'длинные волосы', 'Longer hair значит «более длинные волосы».', 'Mia has longer hair than Leo.', 'У Мии волосы длиннее, чем у Лео.'),
        word('dark hair', 'тёмные волосы', 'Dark, darker, the darkest.', 'Mia has dark hair.', 'У Мии тёмные волосы.'),
        word('light hair', 'светлые волосы', 'Light, lighter, the lightest. Здесь light описывает цвет.', 'Leo has light hair.', 'У Лео светлые волосы.'),
        word('light eyes', 'светлые глаза', 'Lighter eyes значит «более светлые глаза».', 'Sam has light eyes.', 'У Сэма светлые глаза.'),
        word('handsome', 'красивый, статный', 'Часто так говорят о мужчине или о персонаже сказки.', 'The prince in the story is handsome.', 'Принц в сказке красивый.'),
        word('good-looking', 'привлекательный, симпатичный', 'Можно сказать more good-looking и the most good-looking.', 'The hero in the story is good-looking.', 'Герой сказки симпатичный.'),
      ],
      exercises: [
        choice('Leo is ___ than Mia.', 'Лео старше Мии.', ['older', 'younger', 'the oldest'], 'older', 'Для сравнения двух возрастов к old добавляем -er. Слово than уже стоит в предложении.'),
        choice('Mia is ___ in the group.', 'Мия младше всех в группе.', ['younger', 'the youngest', 'the oldest'], 'the youngest', 'Слова in the group называют всю группу. Перед young с окончанием -est ставим the.'),
        choice('Как описать волосы Алекса?', 'Выбери описание по картинке.', ['Alex has long, straight hair.', 'Alex has short, curly hair.', 'Alex has long, wavy hair.'], 'Alex has long, wavy hair.', 'Long значит «длинные», wavy значит «волнистые».'),
        choice('Mia has dark, curly hair and light eyes.', 'Выбери перевод.', ['У Мии светлые волнистые волосы и тёмные глаза.', 'У Мии тёмные кудрявые волосы и светлые глаза.', 'У Мии короткие прямые волосы и светлые глаза.'], 'У Мии тёмные кудрявые волосы и светлые глаза.', 'Dark значит «тёмные», curly значит «кудрявые», light eyes значит «светлые глаза».'),
        choice('Как описать волосы Лео и Сэма?', 'Выбери описание по картинке.', ['Leo has short, light hair and Sam has straight hair.', 'Leo has short, dark hair and Sam has wavy hair.', 'Leo has long, light hair and Sam has curly hair.'], 'Leo has short, light hair and Sam has straight hair.', 'Short значит «короткие», light значит «светлые», straight значит «прямые».'),
        order('Собери предложение.', 'У Мии волосы длиннее, чем у Лео.',
          ['has', 'than', 'Mia', 'Leo', 'longer hair'],
          'Longer hair значит «более длинные волосы».',
          [['Кто', 'Mia'], ['Имеет', 'has'], ['Более длинные волосы', 'longer hair'], ['Чем', 'than'], ['Кто', 'Leo']]),
        choice('The prince in the story is handsome.', 'Что значит handsome?', ['младше', 'статный, красивый', 'невысокий'], 'статный, красивый', 'Handsome описывает приятную внешность, часто у мужчины или персонажа сказки.'),
        choice('The hero in the story is handsome.', 'Как ещё можно сказать «симпатичный»?', ['good-looking', 'straight', 'young'], 'good-looking', 'Good-looking значит «привлекательный, симпатичный».'),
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
        choice('Book A is ___ than book C.', 'Книга A короче книги C.', ['the shortest', 'longer', 'shorter'], 'shorter', 'Сравниваем две книги. К short прибавляем -er, а после than называем вторую книгу.', 'A: 20 страниц. C: 60 страниц.'),
        choice('Book C is ___ in the set.', 'Книга C самая длинная в наборе.', ['the longest', 'longer', 'the shortest'], 'the longest', 'Слова in the set называют весь набор. Перед long с окончанием -est ставим the.', 'A: 20 страниц. B: 40 страниц. C: 60 страниц.'),
        choice('Book A is ___ than book B.', 'Книга A лучше книги B.', ['worse', 'better', 'the best'], 'better', 'С than сравниваем две книги. У good для такого сравнения своя форма better.', 'A: 4 из 5. B: 2 из 5.'),
        input('Book B is ___ than book C.', 'Книга B хуже книги C.', ['worse'], 'Для сравнения с than у bad есть особая форма worse.', 'B: 2 из 5. C: 5 из 5.'),
        order('Собери предложение о лучшей книге.', 'Оценки: A 4 из 5, B 2 из 5, C 5 из 5.',
          ['in the set', 'Book C', 'the best', 'is'],
          'The best значит «лучше всех».',
          [['Что', 'Book C'], ['Является', 'is'], ['Лучшей', 'the best'], ['Где', 'in the set']]),
        input('Book B is ___ in the set.', 'Книга B худшая в наборе. Используй bad.', ['the worst'], 'Слова in the set называют весь набор. Для выбора из всей группы у bad есть особая форма the worst.', 'A 4 из 5, B 2 из 5, C 5 из 5.'),
      ],
    },
  ],
};
