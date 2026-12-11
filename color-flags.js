const flags = {
  hungary: {
    ratio: "2 / 1",
    background: "linear-gradient(to bottom, #ce2939 0 33.333%, #fff 33.333% 66.667%, #477050 66.667% 100%)",
    description: "Горизонтальные полосы сверху вниз: красная, белая, зелёная",
  },
  france: {
    ratio: "3 / 2",
    background: "linear-gradient(to right, #0055a4 0 33.333%, #fff 33.333% 66.667%, #ef4135 66.667% 100%)",
    description: "Вертикальные полосы слева направо: синяя, белая, красная",
  },
  germany: {
    ratio: "5 / 3",
    background: "linear-gradient(to bottom, #000 0 33.333%, #dd0000 33.333% 66.667%, #ffce00 66.667% 100%)",
    description: "Горизонтальные полосы сверху вниз: чёрная, красная, золотисто-жёлтая",
  },
  japan: {
    ratio: "3 / 2",
    background: "radial-gradient(circle closest-side at center, #bc002d 0 60%, #fff 60% 100%)",
    description: "Белый флаг с красным кругом посередине",
  },
};

function colorChoice(flag, prompt, options, correctIndex, feedback) {
  const target = flag === "japan" ? "Цвета флага" : flag === "france" ? "Слева направо" : "Сверху вниз";
  return {
    kind: "choice",
    flag,
    prompt,
    cue: "",
    display: { label: flag === "japan" ? "Выбери два цвета" : "Выбери цвета по порядку", target },
    options,
    answer: options[correctIndex],
    feedback,
  };
}

export const flagExercises = [
  colorChoice("hungary", "Какие цвета на флаге сверху вниз?",
    ["红色、白色、绿色", "绿色、白色、红色", "红色、绿色、白色"], 0, "Это флаг Венгрии."),
  colorChoice("france", "Какие цвета на флаге слева направо?",
    ["红色、白色、蓝色", "蓝色、红色、白色", "蓝色、白色、红色"], 2, "Это флаг Франции."),
  colorChoice("germany", "Какие цвета на флаге сверху вниз?",
    ["黑色、黄色、红色", "黑色、红色、黄色", "红色、黑色、黄色"], 1,
    "Это флаг Германии. Нижняя полоса золотисто-жёлтая."),
  colorChoice("japan", "Какие два цвета есть на флаге? Порядок любой.",
    ["红色、黄色", "白色、蓝色", "红色、白色"], 2, "Это флаг Японии."),
];

export const flagHints = [
  "Начни с верхней полосы и двигайся вниз.",
  "Начни с левого края и двигайся вправо.",
  "Проверь, какой цвет в середине, а какой внизу.",
  "Посмотри на фон и на круг.",
];

export function flagVisual(flag) {
  if (!Object.hasOwn(flags, flag)) return null;
  const { ratio, background, description } = flags[flag];
  const image = document.createElement("div");
  image.className = "color-flag";
  image.setAttribute("role", "img");
  image.setAttribute("aria-label", description);
  image.style.aspectRatio = ratio;
  image.style.background = background;
  return image;
}
