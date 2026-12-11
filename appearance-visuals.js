const portraits = {
  alex: { name: "Alex", description: "Алекс с длинными волнистыми волосами." },
  mia: { name: "Mia", description: "Мия с тёмными кудрявыми волосами и светлыми глазами." },
  leo: { name: "Leo", description: "Лео с короткими светлыми волосами." },
  sam: { name: "Sam", description: "Сэм с прямыми тёмными волосами и светлыми глазами." },
  prince: { description: "Принц из сказки." },
};

const details = {
  "wavy hair": ["hair-wavy", "Мягкие волны в волосах."],
  "straight hair": ["hair-straight", "Прямые волосы без волн."],
  "curly hair": ["hair-curly", "Хорошо заметные плотные кудри."],
  "dark hair": ["hair-dark", "Тёмные волосы."],
  "light hair": ["hair-light", "Светлые волосы."],
  "short hair": ["hair-short", "Короткие волосы."],
  "long hair": ["hair-long", "Длинные волосы."],
  "light eyes": ["eyes-light", "Светлые глаза."],
};

function portrait(id, options = {}) {
  const { name, description } = portraits[id];
  return { asset: `appearance-${id}`, name, alt: description, ...options };
}

function figure(items, kind) {
  const visual = document.createElement("figure");
  visual.className = "appearance-visual";
  visual.dataset.kind = kind;
  visual.dataset.count = String(items.length);
  for (const { asset, name, alt, age } of items) {
    const card = document.createElement("div");
    card.className = "appearance-card";
    const image = document.createElement("img");
    image.className = `appearance-image appearance-${kind}`;
    image.src = `./art/${asset}.webp`;
    image.alt = alt;
    image.draggable = false;
    card.append(image);
    if (name) {
      const label = document.createElement("span");
      label.className = "appearance-label";
      const character = document.createElement("span");
      character.className = "appearance-name";
      character.lang = "en";
      character.textContent = name;
      label.append(character);
      if (age !== undefined) {
        const years = document.createElement("span");
        years.className = "appearance-age";
        years.textContent = `${age} лет`;
        label.append(years);
      }
      card.append(label);
    }
    visual.append(card);
  }
  return visual;
}

const ages = { mia: 11, sam: 12, leo: 13, alex: 13 };
const agePortrait = id => portrait(id, { age: ages[id], alt: "" });

const drills = [
  [agePortrait("leo"), agePortrait("mia")],
  [agePortrait("mia"), agePortrait("sam"), agePortrait("leo")],
  [portrait("alex")],
  [portrait("mia", { alt: "Портрет Мии." })],
  [portrait("leo"), portrait("sam")],
  [portrait("mia"), portrait("leo")],
  [portrait("prince")],
  [portrait("prince")],
  [portrait("mia", { alt: "Мия с кудрявыми волосами." })],
  [portrait("sam", { alt: "Портрет Сэма." })],
  [portrait("leo", { alt: "Лео со светлыми волосами." })],
];

const rulePictures = [
  [agePortrait("sam"), agePortrait("mia")],
  [portrait("alex")],
  [portrait("sam")],
  [portrait("mia"), portrait("leo")],
  [portrait("prince")],
];

const wordPortraits = {
  young: [agePortrait("mia"), agePortrait("leo")],
  old: [agePortrait("leo"), agePortrait("mia")],
  handsome: [portrait("prince")],
  "good-looking": [portrait("prince")],
};

export function appearanceVisual(topic, step) {
  if (topic.id === "review" && step.kind === "exercise" && step.exerciseIndex === 8) {
    const visual = figure([agePortrait("sam"), agePortrait("alex")], "portrait");
    visual.dataset.hideCue = "true";
    return visual;
  }
  if (topic.id !== "appearance") return null;
  if (step.kind === "exercise") {
    const items = drills[step.exerciseIndex];
    if (!items) return null;
    const visual = figure(items, "portrait");
    if (step.exerciseIndex < 2) visual.dataset.hideCue = "true";
    if (step.exerciseIndex === 3) visual.classList.add("appearance-focus-eyes");
    return visual;
  }
  if (step.kind === "rule") {
    const items = rulePictures[step.groupIndex];
    if (!items) return null;
    const visual = figure(items, "portrait");
    if (step.groupIndex === 2) visual.classList.add("appearance-focus-eyes");
    return visual;
  }
  if (step.kind !== "word") return null;
  const word = step.word[0];
  const detail = details[word];
  if (detail) return figure([{ asset: detail[0], alt: detail[1] }], "detail");
  const items = wordPortraits[word];
  return items ? figure(items, "portrait") : null;
}
