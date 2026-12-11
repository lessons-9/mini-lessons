function pronunciation(file, text) {
  return { audio: `./audio/${file}.mp3`, speech: { text, lang: "zh-CN" } };
}

function listen(file, transcript, prompt, options, answer, breakdown) {
  return {
    kind: "choice", prompt, cue: "", options, answer, transcript, breakdown,
    ...pronunciation(file, transcript),
  };
}

function repeat(file, sentence, reading) {
  return {
    kind: "speak", prompt: "Послушай и повтори", mode: "echo-text",
    cue: sentence, model: sentence, reading, ...pronunciation(file, sentence),
  };
}

export const chineseEarlyAudio = {
  basics: {
    title: "Слушаем и говорим",
    rule: "Сначала послушай фразу и выбери ответ. Затем повтори другую фразу вслух.",
    drills: [
      listen("zh-early-tea", "这是茶。", "Что это?", ["Книга", "Чай", "Школа"], "Чай",
        "это + является + чай"),
      repeat("zh-early-book", "这是书。", "Zhè shì shū."),
    ],
    hints: [
      "Прислушайся к последнему слову. Оно называет предмет.",
      "Следи за иероглифами. Можно прослушать фразу ещё раз перед записью.",
    ],
  },
  locations: {
    title: "Слушаем и говорим",
    rule: "Послушай, где собака. Затем повтори фразу про учителя.",
    drills: [
      listen("zh-early-dog-below", "狗在树下。", "Где собака?", ["На дереве", "В школе", "Под деревом"], "Под деревом",
        "собака + находится + дерево + под"),
      repeat("zh-early-teacher-school", "老师在学校。", "Lǎoshī zài xuéxiào."),
    ],
    hints: [
      "Место звучит после 在. Сравни, слышишь ли в конце shàng или xià.",
      "Сначала произнеси, о ком говоришь, затем назови место после 在.",
    ],
  },
};
