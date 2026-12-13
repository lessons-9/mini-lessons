function stripes(direction, colors) {
  const stops = colors.map((color, index) =>
    `${color} ${index * 100 / colors.length}% ${(index + 1) * 100 / colors.length}%`);
  return `linear-gradient(to ${direction}, ${stops.join(", ")})`;
}

function disk(ratio, color, background, position, radius, description) {
  return { ratio, background: `radial-gradient(circle closest-side at ${position}% 50%, ${color} 0 ${radius}%, ${background} ${radius}% 100%)`, description };
}

function polygon(color, points) {
  return { background: color, clipPath: `polygon(${points})` };
}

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
  italy: {
    ratio: "3 / 2",
    background: stripes("right", ["#008c45", "#f4f9ff", "#cd212a"]),
    description: "Вертикальные полосы слева направо: зелёная, белая и красная",
  },
  sweden: {
    ratio: "16 / 10",
    background: "#006aa7",
    layers: [
      polygon("#fecc02", "31.25% 0, 43.75% 0, 43.75% 40%, 100% 40%, 100% 60%, 43.75% 60%, 43.75% 100%, 31.25% 100%, 31.25% 60%, 0 60%, 0 40%, 31.25% 40%"),
    ],
    description: "Жёлтый крест на синем фоне",
  },
  switzerland: {
    ratio: "1",
    maxWidth: "142px",
    background: "#f00",
    layers: [
      polygon("#fff", "40.625% 18.75%, 59.375% 18.75%, 59.375% 40.625%, 81.25% 40.625%, 81.25% 59.375%, 59.375% 59.375%, 59.375% 81.25%, 40.625% 81.25%, 40.625% 59.375%, 18.75% 59.375%, 18.75% 40.625%, 40.625% 40.625%"),
    ],
    description: "Красный квадрат с белым крестом в центре",
  },
  ukraine: {
    ratio: "3 / 2",
    background: stripes("bottom", ["#0057b7", "#ffd700"]),
    description: "Горизонтальные полосы: синяя сверху и жёлтая снизу",
  },
  estonia: {
    ratio: "11 / 7",
    background: stripes("bottom", ["#0072ce", "#000", "#fff"]),
    description: "Горизонтальные полосы сверху вниз: синяя, чёрная и белая",
  },
  mauritius: {
    ratio: "3 / 2",
    background: stripes("bottom", ["#ea2839", "#1a206d", "#ffd500", "#00a551"]),
    description: "Горизонтальные полосы сверху вниз: красная, синяя, жёлтая и зелёная",
  },
  bangladesh: disk("5 / 3", "#f42a41", "#006a4e", 45, 66.667, "Красный круг на зелёном фоне"),
  palau: disk("8 / 5", "#ffde00", "#0099d1", 43.75, 60, "Жёлтый круг на светло-синем фоне"),
  seychelles: {
    ratio: "2 / 1",
    background: "#d62828",
    layers: [
      polygon("#003d88", "0 0, 33.333% 0, 0 100%"),
      polygon("#fcd856", "33.333% 0, 66.667% 0, 0 100%"),
      polygon("#fff", "100% 33.333%, 100% 66.667%, 0 100%"),
      polygon("#007a3d", "100% 66.667%, 100% 100%, 0 100%"),
    ],
    description: "Пять полос расходятся лучами от нижнего левого угла. По верхнему краю идут синяя, жёлтая и красная; с правой стороны под красной идут белая и зелёная.",
  },
  nepal: {
    ratio: "71.571 / 87.246",
    maxWidth: "122px",
    borderless: true,
    layers: [
      polygon("#003893", "0 0, 100% 51.37%, 36.87% 51.37%, 96.15% 100%, 0 100%"),
      polygon("#dc143c", "3.61% 5.35%, 87.44% 48.41%, 28.17% 48.41%, 87.44% 97.04%, 3.61% 97.04%"),
    ],
    description: "Два красных треугольных вымпела с синей каймой, белым полумесяцем и белым солнцем",
  },
};

// Coordinates follow the constitutional construction, normalized to the outer flag.
function nepalShape(points) {
  return polygon("#fff", points.map(([x, y]) =>
    `${(x + 17.582) / 71.571 * 100}% ${(y + 4.664) / 87.246 * 100}%`).join(", "));
}

const moonWidth = 11.95;
const moonEdgeY = 23.483;
const crescent = Array.from({ length: 25 }, (_, index) => {
  const x = moonWidth * (index / 12 - 1);
  const outer = 12.84;
  return [x, moonEdgeY - Math.sqrt(outer ** 2 - moonWidth ** 2) + Math.sqrt(outer ** 2 - x ** 2)];
});
const moonBottom = [...crescent].reverse().map(([x]) => [x, moonEdgeY + Math.sqrt(moonWidth ** 2 - x ** 2)]);
const moonRays = Array.from({ length: 17 }, (_, index) => {
  const angle = -Math.PI + index * Math.PI / 16;
  const radius = index % 2 ? 7.73 : 5.56;
  return [Math.cos(angle) * radius, 29.045 + Math.sin(angle) * radius];
});
const sun = Array.from({ length: 24 }, (_, index) => {
  const angle = -Math.PI / 2 + index * Math.PI / 12;
  const radius = index % 2 ? 8.1434 : 12.834;
  return [Math.cos(angle) * radius, 58.787 + Math.sin(angle) * radius];
});
flags.nepal.layers.push(nepalShape([...crescent, ...moonBottom]), nepalShape([...moonRays, [0, 34.6]]), nepalShape(sun));

function colorChoice(flag, prompt, options, correctIndex, feedback, display) {
  const target = flag === "japan" ? "Цвета флага" : flag === "france" ? "Слева направо" : "Сверху вниз";
  return {
    kind: "choice",
    flag,
    prompt,
    cue: "",
    display: display ?? { label: flag === "japan" ? "Выбери два цвета" : "Выбери цвета по порядку", target },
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
  colorChoice("italy", "Какие цвета на флаге слева направо?",
    ["绿色、白色、红色", "红色、白色、绿色", "绿色、红色、白色"], 0, "Это флаг Италии.",
    { label: "Выбери цвета по порядку", target: "Слева направо" }),
  colorChoice("sweden", "Какого цвета крест на флаге?",
    ["白色", "黄色", "红色"], 1, "Это флаг Швеции.",
    { label: "Выбери цвет", target: "Какого цвета крест?" }),
  colorChoice("switzerland", "Какого цвета фон флага?",
    ["蓝色", "白色", "红色"], 2, "Это флаг Швейцарии. Он квадратный.",
    { label: "Выбери цвет", target: "Какого цвета фон?" }),
  colorChoice("ukraine", "Какие цвета на флаге сверху вниз?",
    ["黄色、蓝色", "蓝色、黄色", "白色、黄色"], 1, "Это флаг Украины."),
  colorChoice("estonia", "Какие цвета на флаге сверху вниз?",
    ["蓝色、白色、黑色", "黑色、蓝色、白色", "蓝色、黑色、白色"], 2, "Это флаг Эстонии."),
  colorChoice("mauritius", "Какие четыре цвета на флаге сверху вниз?",
    ["红色、蓝色、黄色、绿色", "红色、黄色、蓝色、绿色", "绿色、黄色、蓝色、红色"], 0, "Это флаг Маврикия."),
  colorChoice("bangladesh", "Какого цвета круг на флаге?",
    ["绿色", "红色", "黄色"], 1, "Это флаг Бангладеш.",
    { label: "Выбери цвет", target: "Какого цвета круг?" }),
  colorChoice("palau", "Какие два цвета есть на флаге? Порядок любой.",
    ["蓝色、白色", "红色、黄色", "蓝色、黄色"], 2, "Это флаг Палау. Жёлтый круг изображает полную луну.",
    { label: "Выбери два цвета", target: "Какие цвета есть на флаге?" }),
  colorChoice("seychelles", "Какие цвета у полос по верхнему краю слева направо?",
    ["蓝色、黄色、红色", "蓝色、红色、黄色", "绿色、白色、红色"], 0,
    "Это флаг Сейшельских Островов. Пять цветных полос расходятся лучами из одного угла.",
    { label: "Выбери цвета по порядку", target: "По верхнему краю слева направо" }),
  colorChoice("nepal", "Какого цвета солнце и луна на флаге?",
    ["黄色", "白色", "蓝色"], 1,
    "Это флаг Непала. Он состоит из двух треугольных вымпелов.",
    { label: "Выбери цвет", target: "Какого цвета солнце и луна?" }),
];

export const flagHints = [
  "Начни с верхней полосы и двигайся вниз.",
  "Начни с левого края и двигайся вправо.",
  "Проверь, какой цвет в середине, а какой внизу.",
  "Посмотри на фон и на круг.",
  "Начни с полосы у левого края.",
  "Посмотри на две полосы, которые пересекаются.",
  "Оставь крест в стороне и посмотри на цвет вокруг него.",
  "Назови сначала верхнюю полосу, потом нижнюю.",
  "Сначала верхняя полоса, затем средняя, потом нижняя.",
  "Проверь порядок двух средних полос.",
  "Найди круг и посмотри только на его цвет.",
  "Назови цвет круга и цвет фона.",
  "Проведи взглядом только по самому верхнему краю.",
  "Посмотри на фигуры внутри вымпелов. У них одинаковый цвет.",
];

export function flagVisual(flag) {
  if (!Object.hasOwn(flags, flag)) return null;
  const { ratio, background, description, layers, maxWidth, borderless } = flags[flag];
  const image = document.createElement("div");
  image.className = "color-flag";
  image.setAttribute("role", "img");
  image.setAttribute("aria-label", description);
  image.style.aspectRatio = ratio;
  if (background) image.style.background = background;
  if (maxWidth) image.style.maxWidth = maxWidth;
  if (borderless) image.style.border = "0";
  if (layers) {
    image.style.position = "relative";
    for (const layer of layers) {
      const shape = document.createElement("span");
      Object.assign(shape.style, { position: "absolute", inset: "0", ...layer });
      image.append(shape);
    }
  }
  return image;
}
