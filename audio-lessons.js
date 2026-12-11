function listening(file, lang, transcript, prompt, options, answer, feedback) {
  return {
    kind: "choice", prompt, cue: "", options, answer, feedback,
    transcript, audio: `./audio/${file}.mp3`, speech: { text: transcript, lang },
  };
}

function speaking(file, lang, cue, model) {
  return {
    kind: "speak", prompt: "Скажи вслух", cue, model,
    audio: `./audio/${file}.mp3`, speech: { text: model, lang },
  };
}

export const audioLessons = {
  english: {
    topic: { id: "audio", title: "Слушаем и говорим", exercises: [] },
    group: {
      title: "Слушаем и говорим",
      rule: "Прослушай фразу и выбери ответ. Затем скажи две фразы вслух и запиши их.",
      drills: [
        listening("en-green-pencil", "en-GB", "The green pencil is shorter than the blue pencil.",
          "Какой карандаш короче?", ["Синий", "Зелёный", "Они одной длины"], "Зелёный",
          "Shorter описывает первый карандаш. После than назван карандаш, с которым его сравнивают."),
        listening("en-curly-hair", "en-GB", "She has curly hair.",
          "Какие у неё волосы?", ["Кудрявые", "Прямые", "Волнистые"], "Кудрявые",
          "Слово перед hair описывает волосы. Curly значит «кудрявые»."),
        speaking("en-tallest-tree", "en-GB", "Это дерево самое высокое в парке.",
          "This tree is the tallest in the park."),
        speaking("en-better-game", "en-GB", "Игра B лучше игры A.",
          "Game B is better than game A."),
      ],
      hints: [
        "Послушай, карандаш какого цвета называют перед shorter.",
        "Прислушайся к слову перед hair.",
        "Назови дерево, затем вспомни форму для «самое высокое». Место можно назвать в конце.",
        "Назови игру B. Вспомни сравнительную форму good и слово, которое ставится перед второй игрой.",
      ],
    },
  },
  chinese: {
    topic: { id: "audio", title: "Слушаем и говорим", exercises: [] },
    group: {
      title: "Слушаем и говорим",
      rule: "Послушай фразу и обрати внимание, где и когда что-то происходит. Затем запиши свои фразы.",
      drills: [
        listening("zh-mum-tea", "zh-CN", "妈妈在家喝茶。",
          "Где мама пьёт чай?", ["В школе", "На улице", "Дома"], "Дома",
          "Место названо перед действием 喝. 在家 значит «дома»."),
        listening("zh-dad-saturday", "zh-CN", "爸爸星期六在家工作。",
          "В какой день папа работает дома?", ["В субботу", "В пятницу", "В воскресенье"], "В субботу",
          "Число после 星期 указывает день недели. 六 значит «шесть»."),
        speaking("zh-friday-school", "zh-CN", "В пятницу я учусь в школе.",
          "星期五，我在学校学习。"),
        speaking("zh-tea-after-food", "zh-CN", "После еды я пью чай.",
          "吃饭以后，我喝茶。"),
      ],
      hints: [
        "Послушай, какое слово стоит сразу после 在.",
        "Послушай, какое число произносят сразу после 星期.",
        "Назови день. Место ставь перед действием «учусь».",
        "Назови первое действие и добавь «после». Затем скажи, что делаешь потом.",
      ],
    },
  },
};
