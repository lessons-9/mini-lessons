import { audioLessons } from "./audio-lessons.js?v=13";

const [pencils, hair] = audioLessons.english.topic.exercises;

function listening(file, transcript, prompt, options, answer, feedback, hint) {
  return {
    kind: "choice", prompt, cue: "", options, answer, feedback, hint,
    transcript, audioText: transcript, speech: { text: transcript, lang: "en-US" },
    audio: `./audio/en-integrated-${file}.mp3`,
  };
}

function speaking(mode, cue, model, hint) {
  const prompt = mode === "read" ? "Прочитай вслух" : "Переведи и скажи вслух";
  return { kind: "speak", prompt, mode, cue, model, hint };
}

export const englishIntegratedAudio = {
  basics: [
    { ...pencils, hint: "Прислушайся к цвету перед словом pencil в начале фразы." },
  ],
  spelling: [
    listening("spelling", "The blue bag is bigger than the yellow bag.",
      "Какая сумка больше?", ["Жёлтая", "Синяя", "Они одинаковые"], "Синяя",
      "Bigger описывает синюю сумку, которая названа первой.", "Послушай, какая сумка названа перед bigger."),
    speaking("read", "This is the hottest tea.", "This is the hottest tea.",
      "Прочитай the hottest вместе, затем назови напиток."),
  ],
  "long-words": [
    listening("long-words", "Task C is the most difficult.",
      "Какое задание самое трудное?", ["Задание B", "Задание C", "Задание A"], "Задание C",
      "The most difficult значит «самое трудное». Буква задания звучит в начале.",
      "Послушай букву сразу после task."),
    speaking("read", "This book is more interesting than that one.", "This book is more interesting than that one.",
      "После more interesting сделай короткую паузу и дочитай сравнение."),
  ],
  "good-bad": [
    listening("good-bad", "Game C is worse than game A.",
      "Какая игра хуже?", ["Игра B", "Игра A", "Игра C"], "Игра C",
      "Игра C названа первой. После than звучит название игры, с которой её сравнивают.",
      "Послушай букву игры перед worse."),
    speaking("translate", "Та игра хуже всех.", "That game is the worst.",
      "Начни с That game. Для «хуже всех» вспомни форму bad с артиклем."),
  ],
  appearance: [
    { ...hair, hint: "Прислушайся к слову перед hair." },
  ],
  review: [
    listening("review", "Mia is younger than Alex. She is taller than Alex.",
      "Что мы узнали о Мии?", ["Она старше и выше Алекса.", "Она младше и ниже Алекса.", "Она младше и выше Алекса."],
      "Она младше и выше Алекса.",
      "Younger описывает возраст, а taller описывает рост.", "Первая фраза о возрасте Мии, вторая о её росте."),
    speaking("translate", "Эта головоломка проще той.", "This puzzle is easier than that one.",
      "Возьми слово easy и вспомни его форму для сравнения. Перед второй головоломкой поставь than."),
  ],
};
