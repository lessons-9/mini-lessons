function pronunciation(file, lang, text) {
  return { audio: `./audio/${file}.mp3`, speech: { text, lang } };
}

function listening(file, lang, transcript, prompt, options, answer, feedback) {
  return {
    kind: "choice", prompt, cue: "", options, answer, feedback,
    transcript, ...pronunciation(file, lang, transcript),
  };
}

function previousSpeaking(file, lang, cue, model) {
  return { prompt: "Скажи вслух", cue, model, ...pronunciation(file, lang, model) };
}

const speakingPrompts = {
  "echo-text": "Послушай и повтори",
  "echo-audio": "Повтори на слух",
  read: "Прочитай вслух",
  translate: "Переведи и скажи вслух",
};

function speaking({ file, lang, mode, cue, model, previous, reading }) {
  return {
    kind: "speak", prompt: speakingPrompts[mode],
    mode, cue, model, previous, reading, ...(file ? pronunciation(file, lang, model) : {}),
  };
}

function audioLesson(exercises, hints) {
  const title = "Слушаем и говорим";
  return {
    topic: { id: "audio", title, exercises },
    group: {
      title,
      rule: "Послушай фразы и выбери ответы. Затем повтори две фразы, прочитай одну и переведи ещё одну.",
      drills: [0, 1, 4, 5, 2, 3],
      hints,
    },
  };
}

export const audioLessons = {
  english: audioLesson([
    listening("en-us-green-pencil", "en-US", "The green pencil is shorter than the blue pencil.",
      "Какой карандаш короче?", ["Синий", "Зелёный", "Они одной длины"], "Зелёный",
      "Shorter описывает первый карандаш. После than назван карандаш, с которым его сравнивают."),
    listening("en-us-curly-hair", "en-US", "She has curly hair.",
      "Какие у неё волосы?", ["Кудрявые", "Прямые", "Волнистые"], "Кудрявые",
      "Слово перед hair описывает волосы. Curly значит «кудрявые»."),
    speaking({
      lang: "en-US", mode: "read",
      cue: "This tree is the tallest in the park.", model: "This tree is the tallest in the park.",
      previous: previousSpeaking("en-tallest-tree", "en-GB", "Это дерево самое высокое в парке.",
        "This tree is the tallest in the park."),
    }),
    speaking({
      file: "en-us-longest-pencil", lang: "en-US", mode: "translate",
      cue: "Этот карандаш самый длинный в наборе.", model: "This pencil is the longest in the set.",
      previous: previousSpeaking("en-better-game", "en-GB", "Игра B лучше игры A.",
        "Game B is better than game A."),
    }),
    speaking({
      file: "en-us-echo-ruler", lang: "en-US", mode: "echo-text",
      cue: "This ruler is the shortest in the set.", model: "This ruler is the shortest in the set.",
    }),
    speaking({
      file: "en-us-echo-book", lang: "en-US", mode: "echo-audio",
      cue: "", model: "This book is the best in the set.",
    }),
  ], [
    "Послушай, карандаш какого цвета называют перед shorter.",
    "Прислушайся к слову перед hair.",
    "Веди взгляд по фразе, пока слушаешь. Затем повтори её целиком.",
    "Прислушайся к ритму и ударению. Можно прослушать фразу ещё раз.",
    "Читай небольшими группами. Сделай лёгкое ударение на tallest и park.",
    "Используй ту же схему, что в предыдущей фразе. Вспомни форму long для «самый длинный».",
  ]),
  chinese: audioLesson([
    listening("zh-mum-tea", "zh-CN", "妈妈在家喝茶。",
      "Где мама пьёт чай?", ["В школе", "На улице", "Дома"], "Дома",
      "Место названо перед действием 喝. 在家 значит «дома»."),
    listening("zh-dad-saturday", "zh-CN", "爸爸星期六在家工作。",
      "В какой день папа работает дома?", ["В субботу", "В пятницу", "В воскресенье"], "В субботу",
      "Число после 星期 указывает день недели. 六 значит «шесть»."),
    speaking({
      lang: "zh-CN", mode: "read",
      cue: "星期五，我在学校学习。", model: "星期五，我在学校学习。",
      reading: "Xīngqīwǔ, wǒ zài xuéxiào xuéxí.",
      previous: previousSpeaking("zh-friday-school", "zh-CN", "В пятницу я учусь в школе.",
        "星期五，我在学校学习。"),
    }),
    speaking({
      file: "zh-saturday-home-study", lang: "zh-CN", mode: "translate",
      cue: "В субботу я учусь дома.", model: "星期六，我在家学习。",
      previous: previousSpeaking("zh-tea-after-food", "zh-CN", "После еды я пью чай.",
        "吃饭以后，我喝茶。"),
    }),
    speaking({
      file: "zh-echo-monday-school", lang: "zh-CN", mode: "echo-text",
      cue: "星期一，我在学校学习。", model: "星期一，我在学校学习。",
      reading: "Xīngqīyī, wǒ zài xuéxiào xuéxí.",
    }),
    speaking({
      file: "zh-echo-wednesday-home", lang: "zh-CN", mode: "echo-audio",
      cue: "", model: "星期三，我在家学习。",
    }),
  ], [
    "Послушай, какое слово стоит сразу после 在.",
    "Послушай, какое число произносят сразу после 星期.",
    "Следи за иероглифами. Повтори за голосом, сохраняя интонацию.",
    "Послушай ещё раз и повтори двумя частями. Пауза подскажет, где их разделить.",
    "Сделай короткую паузу после дня недели. Затем прочитай фразу до конца.",
    "Сохрани порядок из предыдущего задания. Поменяй день недели и место.",
  ]),
};

export const topicSpeaking = {
  english: {
    appearance: {
      title: "Опиши внешность вслух",
      rule: "Послушай и повтори, прочитай, а затем сам составь фразу о волосах.",
      drills: [
        speaking({
          file: "en-us-appearance-echo-text", lang: "en-US", mode: "echo-text",
          cue: "She has long, dark hair.", model: "She has long, dark hair.",
        }),
        speaking({
          file: "en-us-appearance-echo-audio", lang: "en-US", mode: "echo-audio",
          cue: "", model: "He has short, straight hair.",
        }),
        speaking({
          lang: "en-US", mode: "read",
          cue: "She has curly hair and light eyes.", model: "She has curly hair and light eyes.",
        }),
        speaking({
          file: "en-us-appearance-translate", lang: "en-US", mode: "translate",
          cue: "У неё светлые волнистые волосы.", model: "She has light, wavy hair.",
        }),
      ],
      hints: [
        "Послушай, как вместе звучат слова long и dark. Повтори фразу целиком.",
        "Сначала улови начало, затем прислушайся к двум словам, которые описывают волосы.",
        "Прочитай описание волос и глаз двумя короткими группами. Тут помогает and.",
        "Начни с того, о ком говоришь, поставь has, а описание произнеси перед hair.",
      ],
    },
  },
  chinese: {
    actions: {
      title: "Скажи, где и что делают",
      rule: "Послушай и повтори, прочитай, а затем сам скажи, кто дома и что делает.",
      drills: [
        speaking({
          file: "zh-actions-echo-text", lang: "zh-CN", mode: "echo-text",
          cue: "我在家喝茶。", model: "我在家喝茶。", reading: "Wǒ zài jiā hē chá.",
        }),
        speaking({
          file: "zh-actions-echo-audio", lang: "zh-CN", mode: "echo-audio",
          cue: "", model: "妈妈在家喝水。",
        }),
        speaking({
          lang: "zh-CN", mode: "read",
          cue: "我在学校学习。", model: "我在学校学习。", reading: "Wǒ zài xuéxiào xuéxí.",
        }),
        speaking({
          file: "zh-actions-translate", lang: "zh-CN", mode: "translate",
          cue: "Папа ест дома.", model: "爸爸在家吃饭。",
        }),
      ],
      hints: [
        "Послушай фразу, следя за иероглифами. Повтори за голосом.",
        "Прислушайся, кого называют в начале. Потом повтори фразу целиком.",
        "Прочитай сначала, кто и где, затем скажи, что делает этот человек.",
        "Сначала назови человека, затем место с 在, потом действие.",
      ],
    },
  },
};
