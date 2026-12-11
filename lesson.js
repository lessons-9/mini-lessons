import { createReportView } from "./reports.js";
import { reportEndpoint } from "./delivery.js";
import { courses } from "./guided.js";
import { createRankingView, scoreFor } from "./ranking.js";
import { welcomeContent, introContent, nameContent, topicsContent } from "./welcome.js";
import { visualFor } from "./visuals.js";

const main = document.querySelector("main");
const storageKey = "language-review-mini-v1";
const guestKey = "guest";
const mascot = "./art/guide.webp";
const top = document.querySelector(".top");
let profiles = {};
let profileKey = guestKey;
let currentRoute;
let session;

function emptyProfile(name = "") {
  return { name, attempts: {}, recent: {}, awards: {}, reviewed: {}, guidedPositions: {}, guidedCompleted: {}, checked: {}, flowPositions: {} };
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.profiles && Object.hasOwn(saved.profiles, saved.profileKey)) {
    profiles = saved.profiles;
    profileKey = saved.profileKey;
    for (const key of Object.keys(profiles)) profiles[key] = { ...emptyProfile(), ...profiles[key] };
  }
} catch {
  // The lesson works with in-memory progress if storage is blocked.
}

profiles[guestKey] ??= emptyProfile();
let profile = profiles[profileKey];

function saveProfiles() {
  try { localStorage.setItem(storageKey, JSON.stringify({ profiles, profileKey })); } catch {}
}

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.flat().filter(child => child != null));
  return node;
}

function htmlLanguage(value, course) {
  return /\p{Script=Han}/u.test(value) ? { lang: "zh" } : course.id === "english" && !/[а-яё]/i.test(value) ? { lang: "en" } : {};
}

function routeUrl(course, topic = course.topics[0], mode = "practice") {
  return `#${course.id}/${topic.id}/${mode}`;
}

function topicKey(course, topic) {
  return `${course.id}/${topic.id}`;
}

function guidedPosition(course, topic) {
  const key = topicKey(course, topic);
  const saved = profile.guidedPositions[key];
  if (Number.isInteger(saved) && saved >= 0 && saved <= topic.steps.length) return saved;
  if (!profile.positions?.[key] && !profile.completed?.[key]) return 0;

  // Keep the earlier answers and points. Start at the rule before the first unseen drill.
  let ruleStart = 0;
  for (const [index, step] of topic.steps.entries()) {
    if (step.kind === "rule") {
      ruleStart = index;
      continue;
    }
    const attempt = profile.attempts[exerciseKey(course, topic, step.exerciseIndex)];
    if (!attempt?.revealed && !attempt?.answers.some(answer => answer.correct)) return ruleStart;
  }
  return topic.steps.length;
}

function flowPosition(course, topic) {
  const saved = profile.flowPositions[topicKey(course, topic)];
  if (saved === "done") return topic.flow.length;
  const index = topic.flow.findIndex(step => step.id === saved);
  if (index >= 0) return index;
  const previous = guidedPosition(course, topic);
  return previous === topic.steps.length ? topic.flow.length : Math.max(0, topic.flow.findIndex(step => step.legacyIndex === previous));
}

function isDone(course, topic) {
  return profile.guidedCompleted[topicKey(course, topic)] === true || flowPosition(course, topic) === topic.flow.length;
}

function lessonComplete(course) {
  return course.topics.every(topic => isDone(course, topic));
}

function mixedLocked(course, topic) {
  return topic.mixed && course.topics.some(item => !item.mixed && !isDone(course, item));
}

function countText(value, total) {
  return `${value} из ${total}`;
}

function example(course, [phrase, pronunciation, translation]) {
  return element("div", { class: "example" },
    element("strong", htmlLanguage(phrase, course), phrase),
    pronunciation ? element("span", { class: "secondary pinyin", lang: "zh-Latn" }, pronunciation) : null,
    element("span", { class: "secondary" }, translation));
}

function normal(value) {
  return value.trim().toLowerCase().replace(/\s+/gu, " ").replace(/[.!?。！？]+$/u, "").trim();
}

function chooseName(name) {
  const key = `name:${name.toLocaleLowerCase("ru")}`;
  if (!Object.hasOwn(profiles, key)) {
    if (profileKey === guestKey) {
      profiles[key] = { ...profile, name };
      profiles[guestKey] = emptyProfile();
    } else {
      profiles[key] = emptyProfile(name);
    }
  }
  profiles[key].name = name;
  profileKey = key;
  profile = profiles[key];
  saveProfiles();
}

function exerciseKey(course, topic, index) {
  return `${course.id}/${topic.id}/${index}`;
}

function mistakeIndices(course, topic) {
  return topic.exercises.flatMap((_, index) => {
    const key = exerciseKey(course, topic, index);
    const attempt = profile.attempts[key];
    return attempt?.answers.some(answer => !answer.correct) && !profile.reviewed[key] ? [index] : [];
  });
}

function exerciseSession(course, topic, mode) {
  const retry = mode === "retry";
  const sequence = retry
    ? mistakeIndices(course, topic).map(exerciseIndex => ({ kind: "exercise", exerciseIndex }))
    : topic.flow;
  return { index: retry ? 0 : flowPosition(course, topic), retry, sequence };
}

function illustration(course, topic, step, exercise) {
  if (course.id === "chinese" && topic.id === "weekdays" && step.kind !== "exercise" && step.groupIndex < 3) {
    const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    const marked = step.kind === "word" ? ["一", "二", "三", "四", "五", "六", "日"].findIndex(day => step.word[0].includes(day)) : -1;
    return element("div", { class: "week-visual", "aria-label": "Дни недели" }, days.map((day, index) => {
      const current = marked >= 0 ? marked === index : Math.floor(index / 3) === step.groupIndex;
      return element(current ? "strong" : "span", {}, day);
    }));
  }
  const visual = visualFor(course, topic, step, exercise);
  if (!visual) return null;
  const image = element("img", { src: visual.src, alt: visual.alt, draggable: "false" });
  if (!visual.tile) return element("figure", { class: "flow-figure" }, image);
  const [col, row] = visual.tile;
  image.style.left = `${col * -100}%`;
  image.style.top = `${row * -100}%`;
  return element("figure", { class: "flow-figure" }, element("span", { class: "flow-tile" }, image));
}

function advanceButton() {
  return element("div", { class: "flow-action-row" },
    element("button", { class: "btn primary", type: "button", "data-command": "next" }, "Продолжить"));
}

function ruleContent(course, topic, step) {
  const { group } = step;
  return element("div", { class: "contents guided-rule" },
    illustration(course, topic, step),
    element("h1", { tabindex: "-1" }, group.title),
    element("p", { class: "flow-rule-text" }, group.rule),
    group.example ? example(course, group.example) : null,
    advanceButton());
}

function wordContent(course, topic, step, action = advanceButton(), detailed = false) {
  const [word, reading, meaning, explanation, phrase, pronunciation, translation] = step.word;
  return element("div", { class: "contents flow-word-card" },
    illustration(course, topic, step),
    element("h1", { class: "flow-term", tabindex: "-1", ...htmlLanguage(word, course) }, word),
    reading ? element("p", { class: "pinyin secondary", lang: "zh-Latn" }, reading) : null,
    element("p", { class: "flow-word-meaning" }, meaning),
    detailed ? element("p", { class: "flow-rule-text" }, explanation) : null,
    example(course, [phrase, pronunciation, translation]),
    action);
}

function practiceContent(course, topic) {
  const content = element("div", { class: "contents" });
  const length = session.sequence.length;
  if (session.index === length) {
    if (session.retry) {
      content.append(element("div", { class: "completion" },
        element("h1", { tabindex: "-1" }, "Повторение завершено"),
        element("div", { class: "flow-action-row" }, element("a", { class: "btn primary", href: routeUrl(course, topic) }, "Продолжить"))));
      return content;
    }
    const finished = lessonComplete(course);
    const available = item => !isDone(course, item) && !mixedLocked(course, item);
    const nextTopic = course.topics.slice(course.topics.indexOf(topic) + 1).find(available) ?? course.topics.find(available);
    content.append(element("div", { class: "completion" },
      element("figure", { class: "flow-figure" }, element("img", { src: mascot, alt: "" })),
      element("h1", { tabindex: "-1" }, finished ? "Урок пройден" : "Тема пройдена"),
      element("div", { class: "flow-action-row" },
        element("a", { class: "btn primary", href: nextTopic ? routeUrl(course, nextTopic) : `#${course.id}/results` }, "Продолжить")),
      element("div", { class: "flow-secondary-actions" },
        !finished ? element("button", { class: "btn flow-secondary", type: "button", "data-command": "restart" }, "Повторить тему") : null,
        mistakeIndices(course, topic).length ? element("a", { class: "btn flow-secondary", href: routeUrl(course, topic, "retry") }, "Повторить ошибки") : null)));
    return content;
  }

  const step = session.sequence[session.index];
  if (step.kind === "rule") return ruleContent(course, topic, step);
  if (step.kind === "word") return wordContent(course, topic, step);
  const { exerciseIndex } = step;
  const exercise = topic.exercises[exerciseIndex];
  const key = exerciseKey(course, topic, exerciseIndex);
  const questionNumber = session.retry ? session.index + 1 : step.index + 1;
  const questionCount = session.retry ? length : step.group.drills.length;
  const form = element("form", { class: "question" });
  const feedback = element("div", { class: "feedback", "aria-live": "polite", hidden: "" });
  const next = element("button", { class: "btn primary", type: "button", "data-command": "next", hidden: "" }, "Продолжить");
  const check = element("button", { class: "btn primary", type: "submit", disabled: "" }, "Проверить");
  let value = exercise.kind === "order" ? [] : "";
  const topicProgress = topicKey(course, topic);
  const answer = exercise.answer;
  const heading = element("h1", { id: "question-heading", tabindex: "-1" }, exercise.prompt);
  const art = illustration(course, topic, step, exercise);
  if (art) form.append(art);
  form.append(heading);
  if (exercise.cue) form.append(element("p", { class: "secondary", ...htmlLanguage(exercise.cue, course) }, exercise.cue));

  function clearFeedback() {
    if (!feedback.hidden) {
      feedback.hidden = true;
      feedback.replaceChildren();
    }
  }

  function makeChoice() {
    const options = element("div", { class: "options", role: "group", "aria-labelledby": heading.id });
    for (const option of exercise.options) {
      const button = element("button", { type: "button", "aria-pressed": "false", ...htmlLanguage(option, course) }, option);
      button.addEventListener("click", () => {
        if (value === option) return;
        clearFeedback();
        options.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        value = option;
        check.disabled = false;
      });
      options.append(button);
    }
    return options;
  }

  function makeOrder() {
    const assembly = element("div", { class: "options assembly", role: "group", "aria-label": "Ваше предложение" });
    const bank = element("div", { class: "options", role: "group", "aria-label": "Доступные слова" });
    const buttons = exercise.options.map((fragment, index) => {
      const button = element("button", { type: "button", ...htmlLanguage(fragment, course) }, fragment);
      button.addEventListener("click", () => {
        clearFeedback();
        value.push(index);
        updateOrder();
        (buttons.find(item => !item.disabled) || check).focus();
      });
      return button;
    });
    function updateOrder() {
      assembly.replaceChildren(...value.map(index => {
        const fragment = exercise.options[index];
        const button = element("button", { type: "button", ...htmlLanguage(fragment, course) }, fragment);
        button.addEventListener("click", () => {
          clearFeedback();
          value = value.filter(item => item !== index);
          updateOrder();
          buttons[index].focus();
        });
        return button;
      }));
      if (!value.length) assembly.append(element("span", { class: "secondary" }, "Нажимай на слова по порядку"));
      buttons.forEach((button, index) => { button.disabled = value.includes(index); });
      check.disabled = value.length !== exercise.options.length;
    }
    bank.append(...buttons);
    updateOrder();
    return element("div", { class: "question" }, assembly, bank);
  }

  function makeInput() {
    const input = element("input", { class: "entry", "aria-label": "Ответ", placeholder: "Ответ", maxlength: "160", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
    input.addEventListener("input", () => {
      clearFeedback();
      value = input.value;
      check.disabled = !normal(value);
    });
    return input;
  }

  const control = exercise.kind === "order" ? makeOrder() : exercise.kind === "choice" ? makeChoice() : makeInput();
  const points = element("strong", { class: "quiz-points", "aria-label": "Баллы" }, String(scoreFor(profile, course.id)));
  const hint = element("p", { class: "hint-text", id: "hint-text", hidden: "" }, topic.hints[exerciseIndex]);
  const toggleHint = element("button", { class: "btn", type: "button", "aria-expanded": "false", "aria-controls": hint.id }, "Подсказка");
  toggleHint.addEventListener("click", () => {
    hint.hidden = !hint.hidden;
    toggleHint.setAttribute("aria-expanded", String(!hint.hidden));
    if (!hint.hidden) {
      const attempt = profile.attempts[key] ??= { answers: [], revealed: false };
      attempt.hintUsed = true;
      saveProfiles();
    }
  });
  form.append(control, hint, feedback,
    element("div", { class: "flow-action-row" }, check, next),
    element("div", { class: "flow-secondary-actions" }, toggleHint));

  function remember(outcome) {
    if (!session.retry) profile.checked[topicProgress] = { exerciseIndex, outcome };
  }

  function finishAnswer(outcome, earned = 0, focus = false) {
    control.querySelectorAll("button").forEach(button => { button.disabled = true; });
    if (exercise.kind === "input") control.readOnly = true;
    hint.hidden = true;
    toggleHint.hidden = true;
    check.disabled = true;
    check.hidden = true;
    feedback.hidden = false;
    next.hidden = false;

    if (outcome === "revealed") {
      const solution = exercise.kind === "order" ? answer[0].join(" ") : Array.isArray(answer) ? answer[0] : answer;
      feedback.className = "feedback";
      feedback.replaceChildren(element("strong", {}, "Правильный ответ"),
        element("p", htmlLanguage(solution, course), solution),
        element("p", {}, exercise.feedback),
        element("p", { class: "secondary" }, "За это задание балл не начисляется."));
    } else {
      feedback.className = "feedback positive";
      feedback.replaceChildren(element("strong", {}, "Верно"), element("p", {}, exercise.feedback));
      if (earned) feedback.append(element("p", { class: "points-notice" }, "+ 1 за верный ответ"));
      if (earned === 2) feedback.append(element("p", { class: "points-notice" }, "+ 1 без подсказки!"));
      if (exercise.kind === "choice") control.querySelector('[aria-pressed="true"]')?.classList.add("correct");
      points.textContent = String(scoreFor(profile, course.id));
    }
    if (focus) next.focus();
  }

  const checked = profile.checked[topicProgress];
  if (!session.retry && checked?.exerciseIndex === exerciseIndex) finishAnswer(checked.outcome);

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (check.disabled) return;
    const correct = exercise.kind === "order"
      ? answer.some(sequence => sequence.every((fragment, index) => fragment === exercise.options[value[index]]))
      : (Array.isArray(answer) ? answer : [answer]).some(option => normal(option) === normal(value));
    const attempt = profile.attempts[key] ??= { answers: [], revealed: false };
    const independent = !attempt.answers.length && !attempt.revealed && !attempt.hintUsed;
    const response = exercise.kind === "order" ? value.map(index => exercise.options[index]).join(" ") : value.trim();
    attempt.answers.push({ text: response, correct });
    const earned = correct && !attempt.revealed && !profile.awards[key] ? (independent && !session.retry ? 2 : 1) : 0;
    if (earned) profile.awards[key] = earned;
    if (!session.retry && !correct) delete profile.reviewed[key];
    if (session.retry && correct) profile.reviewed[key] = true;
    if (correct) remember("correct");
    saveProfiles();

    if (correct) {
      finishAnswer("correct", earned, true);
      return;
    }

    feedback.hidden = false;
    feedback.className = "feedback retry";
    check.disabled = true;
    feedback.replaceChildren(element("strong", {}, "Попробуй ещё раз"));
    if (attempt.answers.filter(item => !item.correct).length >= 2) {
      const revealButton = element("button", { class: "btn", type: "button" }, "Показать решение");
      revealButton.addEventListener("click", () => {
        attempt.revealed = true;
        remember("revealed");
        saveProfiles();
        finishAnswer("revealed", 0, true);
      });
      feedback.append(revealButton);
    }
  });
  content.append(element("div", { class: "quiz-head" },
    element("span", {}, `Задание ${countText(questionNumber, questionCount)}`),
    points),
  form);
  return content;
}

function reportContent(course) {
  const restart = lessonComplete(course)
    ? element("button", { class: "btn", type: "button", "data-command": "restart-lesson" }, "Пройти заново")
    : null;
  const content = createReportView({ course, profile, endpoint: reportEndpoint, restart });
  const corrections = course.topics.filter(topic => mistakeIndices(course, topic).length);
  if (corrections.length) {
    content.append(element("section", { class: "corrections" },
      element("h3", {}, "Повторить ошибки"),
      element("div", { class: "options" }, corrections.map(topic =>
        element("a", { class: "btn", href: routeUrl(course, topic, "retry") }, topic.title)))));
  }
  return content;
}

function resumeTopic(course) {
  const recent = course.topics.find(item => item.id === profile.recent[course.id]);
  return (recent && !isDone(course, recent) && recent) || course.topics.find(item => !isDone(course, item)) || course.topics[0];
}

function topicsPage(course) {
  const current = resumeTopic(course);
  const topics = course.topics.map(item => ({
    title: item.title,
    href: routeUrl(course, item),
    state: mixedLocked(course, item) ? "locked" : isDone(course, item) ? "done" : item === current ? "current" : "available",
  }));
  const page = topicsContent({ course, topics });
  const links = element("div", { class: "flow-secondary-actions" },
    element("a", { class: "btn flow-secondary", href: `#${course.id}/results` }, "Результаты"),
    current.words?.length ? element("a", { class: "btn flow-secondary", href: routeUrl(course, current, "reference") }, "Справочник по текущей теме") : null,
    element("a", { class: "btn flow-secondary", href: `#${course.id}/name` }, profile.name ? "Сменить имя" : "Вписать имя"));
  page.append(links);
  return page;
}

function referencePage(course, topic, page) {
  const words = topic.flow.filter(step => step.kind === "word");
  if (!words.length) {
    return element("div", { class: "contents guided-rule" },
      element("h1", { tabindex: "-1" }, topic.title),
      element("div", { class: "flow-action-row" }, element("a", { class: "btn primary", href: routeUrl(course, topic) }, "К уроку")));
  }
  const requested = Number(page ?? 0);
  const index = Number.isInteger(requested) ? Math.min(words.length - 1, Math.max(0, requested)) : 0;
  const more = index + 1 < words.length;
  const next = more ? `${routeUrl(course, topic, "reference")}/${index + 1}` : routeUrl(course, topic);
  return wordContent(course, topic, words[index], element("div", { class: "flow-action-row" },
    element("a", { class: "btn primary", href: next }, "Продолжить")), true);
}

function lockedMixedContent(course) {
  const first = course.topics.find(topic => !topic.mixed && !isDone(course, topic));
  return element("div", { class: "contents guided-rule" },
    element("h1", { tabindex: "-1" }, "Смешанная практика"),
    element("p", {}, "Откроется после остальных тем."),
    element("div", { class: "flow-action-row" }, element("a", { class: "btn primary", href: routeUrl(course, first) }, "Продолжить")));
}

function render(focusHeading = false) {
  const [language, topicId, requestedMode, referenceIndex] = location.hash.slice(1).split("/");
  const course = Object.hasOwn(courses, language) ? courses[language]
    : Object.hasOwn(courses, profile.lastCourse) ? courses[profile.lastCourse] : courses.chinese;
  const topic = course.topics.find(item => item.id === topicId);
  const mode = language === "ranking" ? "ranking"
    : ["intro", "name", "topics", "results"].includes(topicId) ? topicId
    : topic ? (["retry", "reference"].includes(requestedMode) ? requestedMode : "practice") : "welcome";
  const focused = ["practice", "retry", "reference"].includes(mode);
  top.hidden = focused;
  main.className = focused ? "shell focused-flow flow-active" : "shell focused-flow";
  selectLanguage(mode === "ranking" ? "ranking" : course.id);
  document.title = `${mode === "ranking" ? "Рейтинг" : topic?.title || course.name} | Короткие уроки`;
  const homeUrl = `#${course.id}`;
  const topicsUrl = `${homeUrl}/topics`;
  const continueUrl = lessonComplete(course) ? `${homeUrl}/results` : routeUrl(course, resumeTopic(course));
  let view;
  if (focused) {
    const route = routeUrl(course, topic, mode);
    if (currentRoute !== route) session = exerciseSession(course, topic, mode);
    currentRoute = route;
    const locked = mixedLocked(course, topic);
    if (mode === "practice" && !locked && (profile.recent[course.id] !== topic.id || profile.lastCourse !== course.id)) {
      profile.recent[course.id] = topic.id;
      profile.lastCourse = course.id;
      saveProfiles();
    }
    const toolbar = element("div", { class: "flow-toolbar" },
      element("a", { class: "btn flow-back", href: mode === "retry" ? `${homeUrl}/results` : topicsUrl }, mode === "retry" ? "К результатам" : "К темам"),
      element("span", { class: "flow-count" }, mode === "reference" ? "Справочник" : topic.title));
    const card = locked ? lockedMixedContent(course) : mode === "reference" ? referencePage(course, topic, referenceIndex) : practiceContent(course, topic);
    const meter = !locked && mode !== "reference" && session.sequence.length
      ? element("progress", { class: "flow-meter", value: session.index, max: session.sequence.length, "aria-label": "Прогресс темы" }) : null;
    view = element("div", {}, toolbar, meter, element("article", { class: "lesson-card flow-card" }, card));
  } else {
    currentRoute = `${homeUrl}/${mode}`;
    switch (mode) {
      case "intro":
        view = introContent({ course, continueUrl: `${homeUrl}/name`, mascot });
        break;
      case "name":
        view = nameContent({ course, name: profile.name, mascot, onSave(name) {
          chooseName(name);
          location.hash = lessonComplete(course) ? `${homeUrl}/results` : routeUrl(course, resumeTopic(course));
        } });
        break;
      case "topics":
        view = topicsPage(course);
        break;
      case "results":
        view = element("section", { class: "flow-screen flow-report" },
          element("h1", { tabindex: "-1" }, lessonComplete(course) ? "Урок пройден" : "Результаты"),
          reportContent(course),
          element("a", { class: "btn flow-secondary", href: topicsUrl }, "К темам"));
        break;
      case "ranking":
        view = element("section", { class: "flow-screen flow-ranking" },
          element("h1", { tabindex: "-1" }, "Рейтинг"),
          createRankingView({ profiles: Object.values(profiles), profile }),
          element("a", { class: "btn flow-secondary", href: `${homeUrl}/name` }, profile.name ? "Сменить имя" : "Вписать имя"));
        break;
      default:
        view = welcomeContent({ course, started: Boolean(profile.name && profile.recent[course.id]),
          startUrl: `${homeUrl}/intro`, continueUrl, topicsUrl, mascot });
    }
  }

  main.replaceChildren(element("div", { class: "flow-frame" }, view));
  if (focusHeading) main.querySelector("h1[tabindex]")?.focus({ preventScroll: true });
}

function selectLanguage(language) {
  for (const link of document.querySelectorAll(".languages a")) {
    if (link.hash === `#${language}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

main.addEventListener("click", event => {
  const command = event.target.closest("[data-command]")?.dataset.command;
  if (!command) return;
  const [, language, topicId] = currentRoute.split(/[#/]/u);
  const course = courses[language];
  if (command === "restart-lesson") {
    if (!window.confirm("Пройти урок заново? Ответы по этому языку сбросятся, баллы сохранятся.")) return;
    const prefix = `${course.id}/`;
    const records = [profile.attempts, profile.completed, profile.positions, profile.reviewed, profile.guidedPositions, profile.guidedCompleted, profile.checked, profile.flowPositions];
    for (const record of records) {
      for (const key of Object.keys(record ?? {})) {
        if (key.startsWith(prefix)) delete record[key];
      }
    }
    if (profile.recent) delete profile.recent[course.id];
    saveProfiles();
    location.hash = routeUrl(course, course.topics[0], "practice");
    return;
  }
  const topic = course.topics.find(item => item.id === topicId);
  session.index = command === "restart" ? 0 : session.index + 1;
  if (session.retry) {
    render(true);
    return;
  }
  const key = topicKey(course, topic);
  delete profile.checked[key];
  const topicFinished = session.index === session.sequence.length;
  profile.flowPositions[key] = session.sequence[session.index]?.id || "done";
  if (topicFinished) profile.guidedCompleted[key] = true;
  saveProfiles();
  if (topicFinished && lessonComplete(course)) {
    location.hash = `#${course.id}/results`;
    return;
  }
  window.scrollTo(0, 0);
  render(true);
});
window.addEventListener("hashchange", () => {
  if (location.hash === "#content") {
    main.querySelector("h1[tabindex]")?.focus();
    return;
  }
  window.scrollTo(0, 0);
  render(true);
});
render();

if (["http:", "https:"].includes(location.protocol) && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./offline.js").catch(() => {});
}
