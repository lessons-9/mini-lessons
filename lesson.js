import { createReportView } from "./reports.js";
import { reportEndpoint } from "./delivery.js";
import { courses } from "./guided.js";
import { createRankingView, scoreFor } from "./ranking.js";

const main = document.querySelector("main");
const storageKey = "language-review-mini-v1";
const guestKey = "guest";
let profiles = {};
let profileKey = guestKey;
let currentRoute;
let session;

function emptyProfile(name = "") {
  return { name, attempts: {}, recent: {}, awards: {}, reviewed: {}, guidedPositions: {}, guidedCompleted: {}, checked: {} };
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

function isDone(course, topic) {
  return profile.guidedCompleted[topicKey(course, topic)] === true || guidedPosition(course, topic) === topic.steps.length;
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

function referenceContent(course, topic) {
  const content = element("div", { class: "contents" });
  if (topic.notes?.length) {
    content.append(element("div", { class: "notes" }, topic.notes.map(note =>
      element("section", { class: "note" },
        element("h3", {}, note.title), element("p", {}, note.text),
        note.example ? example(course, note.example) : null))));
  }
  if (topic.words?.length) {
    content.append(element("dl", { class: "words" }, topic.words.map(([word, reading, meaning, explanation, phrase, pronunciation, translation]) =>
      element("div", { class: "word" },
        element("dt", {}, element("span", htmlLanguage(word, course), word),
          reading ? element("span", { class: "secondary pinyin", lang: "zh-Latn" }, reading) : null),
        element("dd", {}, element("strong", {}, meaning), element("p", {}, explanation),
          example(course, [phrase, pronunciation, translation]))))));
  }
  content.append(element("div", { class: "action-row" },
    element("a", { class: "btn primary", href: routeUrl(course, topic) }, "Вернуться к уроку")));
  return content;
}

function normal(value) {
  return value.trim().toLowerCase().replace(/\s+/gu, " ").replace(/[.!?。！？]+$/u, "").trim();
}

function learnerForm() {
  const form = element("form", { class: "learner-form" });
  const input = element("input", { class: "entry", id: "learner-name", maxlength: "60", required: "", placeholder: "Твоё имя" });
  input.value = profile.name;
  const status = element("span", { class: "secondary", "aria-live": "polite" });
  form.append(
    element("label", { for: input.id }, "Имя ученика"),
    element("div", { class: "learner-controls" }, input, element("button", { class: "btn", type: "submit" }, "Сохранить")),
    status);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = input.value.trim().replace(/\s+/gu, " ");
    if (!name) {
      status.textContent = "Впиши имя.";
      input.focus();
      return;
    }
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
    currentRoute = null;
    render();
    const savedInput = document.getElementById(input.id);
    savedInput.closest(".learner-panel").querySelector("summary").focus();
  });
  return element("details", { class: "learner-panel" }, element("summary", {}, profile.name || "Имя ученика"), form);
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
    : topic.steps;
  return { index: retry ? 0 : guidedPosition(course, topic), retry, sequence };
}

function ruleContent(course, topic, step) {
  const { group, groupIndex } = step;
  const content = element("div", { class: "contents guided-rule" });
  const wordCards = group.words?.map(label => topic.words?.find(word => word[0] === label)).filter(Boolean);
  if (topic.groupCount > 1) {
    content.append(element("p", { class: "secondary block-label" }, `Шаг ${countText(groupIndex + 1, topic.groupCount)}`));
  }
  content.append(element("div", { class: "note mini-model" },
    element("h3", { tabindex: "-1" }, group.title),
    element("p", {}, group.rule),
    group.example ? example(course, group.example) : null,
    wordCards?.length ? element("dl", { class: "mini-words" }, wordCards.map(([word, reading, meaning]) =>
      element("div", {}, element("dt", {}, element("strong", htmlLanguage(word, course), word),
        reading ? element("span", { class: "secondary pinyin", lang: "zh-Latn" }, reading) : null),
        element("dd", {}, meaning)))) : null),
  element("div", { class: "action-row" },
    element("button", { class: "btn primary", type: "button", "data-command": "next" }, "К заданиям")));
  return content;
}

function practiceContent(course, topic) {
  const content = element("div", { class: "contents" });
  const length = session.sequence.length;
  if (session.index === length) {
    if (session.retry) {
      content.append(element("div", { class: "completion" },
        element("h3", { tabindex: "-1" }, "Повторение завершено"),
        element("div", { class: "action-row" }, element("a", { class: "btn primary", href: routeUrl(course, topic) }, "К уроку"))));
      return content;
    }
    const finished = lessonComplete(course);
    const available = item => !isDone(course, item) && !mixedLocked(course, item);
    const nextTopic = course.topics.slice(course.topics.indexOf(topic) + 1).find(available) ?? course.topics.find(available);
    content.append(element("div", { class: "completion" },
      element("h3", { tabindex: "-1" }, finished ? "Урок пройден" : "Тема пройдена"),
      finished ? null : element("p", {}, `Выполнено заданий: ${topic.exercises.length}.`),
      element("div", { class: "action-row" },
        finished
          ? element("button", { class: "btn", type: "button", "data-command": "restart-lesson" }, "Пройти заново")
          : element("button", { class: "btn", type: "button", "data-command": "restart" }, "Повторить тему"),
        element("a", { class: finished ? "btn primary" : "btn", href: `#${course.id}/results` }, finished ? "Отправить результат" : "Посмотреть результаты"),
        mistakeIndices(course, topic).length ? element("a", { class: "btn", href: routeUrl(course, topic, "retry") }, "Повторить ошибки") : null,
        nextTopic ? element("a", { class: "btn primary", href: routeUrl(course, nextTopic) }, "Следующая тема") : null)));
    return content;
  }

  const step = session.sequence[session.index];
  if (step.kind === "rule") return ruleContent(course, topic, step);
  const { exerciseIndex } = step;
  const exercise = topic.exercises[exerciseIndex];
  const key = exerciseKey(course, topic, exerciseIndex);
  const questionNumber = session.retry ? session.index + 1 : step.index + 1;
  const questionCount = session.retry ? length : step.group.drills.length;
  const form = element("form", { class: "question" });
  const feedback = element("div", { class: "feedback", "aria-live": "polite", hidden: "" });
  const upcoming = session.sequence[session.index + 1];
  const nextLabel = !upcoming ? (session.retry ? "Завершить повторение" : "Завершить тему")
    : upcoming.kind === "rule" ? "Следующий шаг" : "Следующее задание";
  const next = element("button", { class: "btn primary", type: "button", "data-command": "next", hidden: "" }, nextLabel);
  const check = element("button", { class: "btn primary", type: "submit", disabled: "" }, "Проверить");
  let value = exercise.kind === "order" ? [] : "";
  const topicProgress = topicKey(course, topic);
  const answer = exercise.answer;
  const heading = element("h3", { id: "question-heading", tabindex: "-1" }, exercise.prompt);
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
  form.append(control, hint, feedback, element("div", { class: "action-row" }, toggleHint, check, next));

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
    element("progress", { value: questionNumber, max: questionCount, "aria-label": "Номер задания" }),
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

function sidebar(course, topic, mode) {
  const completed = course.topics.filter(item => isDone(course, item)).length;
  const navigation = element("nav", { class: "topics", "aria-label": "Темы урока" });
  const select = element("select", { id: "topic-picker" });
  for (const item of course.topics) {
    const locked = mixedLocked(course, item);
    const link = element(locked ? "span" : "a", {
      class: "topic-link", ...(locked ? { "aria-disabled": "true" } : { href: routeUrl(course, item) }),
    }, element("span", {}, item.title), isDone(course, item) ? element("span", { class: "done" }, "Пройдено") : null);
    if (item === topic && mode !== "results") link.setAttribute("aria-current", "page");
    navigation.append(link);
    select.append(element("option", { value: item.id, ...(locked ? { disabled: "" } : {}) }, item.title));
  }
  if (mode === "results") select.prepend(element("option", { value: "", disabled: "" }, "Выбрать тему"));
  select.value = mode === "results" ? "" : topic.id;
  select.addEventListener("change", () => { location.hash = routeUrl(course, course.topics.find(item => item.id === select.value)); });
  const results = element("a", { class: "btn results-link", href: `#${course.id}/results` }, "Результаты");
  if (mode === "results") results.setAttribute("aria-current", "page");
  const recent = course.topics.find(item => item.id === profile.recent?.[course.id]);
  const nextUnfinished = recent && !isDone(course, recent) ? recent : course.topics.find(item => !isDone(course, item));
  const resume = recent && nextUnfinished && !["practice", "retry"].includes(mode)
    ? element("a", { class: "btn primary resume-link", href: routeUrl(course, nextUnfinished, "practice") }, "Продолжить")
    : null;
  return element("aside", { class: "sidebar" },
    learnerForm(),
    element("div", { class: "progress-wrap" },
      element("div", { class: "progress-text" }, element("strong", {}, "Пройдено тем"), element("span", {}, countText(completed, course.topics.length))),
      element("progress", { value: completed, max: course.topics.length, "aria-label": "Пройдено тем" })),
    navigation, element("label", { class: "topic-picker", for: select.id }, "Тема", select), results, resume);
}

function lockedMixedContent(course) {
  const first = course.topics.find(topic => !topic.mixed && !isDone(course, topic));
  return element("div", { class: "contents" },
    element("p", {}, "Смешанная практика откроется после остальных тем."),
    element("div", { class: "action-row" }, element("a", { class: "btn primary", href: routeUrl(course, first) }, "Продолжить урок")));
}

function render(focusQuestion = false) {
  const [language, topicId, requestedMode] = location.hash.slice(1).split("/");
  if (language === "ranking") {
    currentRoute = "#ranking";
    document.title = "Рейтинг | Короткие уроки";
    main.classList.remove("is-practice", "is-report", "is-guided");
    selectLanguage("ranking");
    main.replaceChildren(
      element("div", { class: "hero" }, element("h1", { tabindex: "-1" }, "Рейтинг")),
      element("div", { class: "lesson-layout" },
        element("aside", { class: "sidebar" }, learnerForm()),
        element("article", { class: "lesson-card" }, createRankingView({ profiles: Object.values(profiles), profile }))));
    return;
  }
  const course = Object.hasOwn(courses, language) ? courses[language]
    : Object.hasOwn(courses, profile.lastCourse) ? courses[profile.lastCourse] : courses.chinese;
  const recent = course.topics.find(item => item.id === profile.recent?.[course.id]);
  const topic = course.topics.find(item => item.id === topicId)
    || (recent && !isDone(course, recent) ? recent : course.topics.find(item => !isDone(course, item)))
    || course.topics[0];
  const hasReference = Boolean(topic.notes?.length || topic.words?.length);
  const mode = topicId === "results" ? "results" : requestedMode === "retry" ? "retry"
    : requestedMode === "reference" && hasReference ? "reference" : "practice";
  const route = mode === "results" ? `#${course.id}/results` : routeUrl(course, topic, mode);
  if (currentRoute !== route) session = exerciseSession(course, topic, mode);
  currentRoute = route;
  const locked = mixedLocked(course, topic);
  const isQuiz = mode === "retry" || (mode === "practice" && session.sequence[session.index]?.kind === "exercise");
  main.classList.toggle("is-practice", isQuiz);
  main.classList.toggle("is-guided", mode === "practice");
  main.classList.toggle("is-report", mode === "results");
  if (mode === "practice" && !locked && (profile.recent?.[course.id] !== topic.id || profile.lastCourse !== course.id)) {
    profile.recent ??= {};
    profile.recent[course.id] = topic.id;
    profile.lastCourse = course.id;
    saveProfiles();
  }

  document.title = `${course.name}, ${mode === "results" ? "Результаты" : topic.title} | Короткие уроки`;
  selectLanguage(course.id);
  const view = mode === "results" ? reportContent(course) : locked ? lockedMixedContent(course)
    : mode === "reference" ? referenceContent(course, topic) : practiceContent(course, topic);
  main.replaceChildren(
    element("div", { class: "hero" }, element("h1", {}, course.title), element("p", {}, course.description)),
    element("div", { class: "lesson-layout" },
      sidebar(course, topic, mode),
      element("article", { class: "lesson-card" },
        element("header", { class: "topic-header" }, element("h2", { tabindex: "-1" },
          mode === "results" ? (lessonComplete(course) ? "Урок пройден" : "Результаты") : mode === "retry" ? "Работа над ошибками" : topic.title),
          mode === "retry" ? element("p", {}, topic.title) : null,
          ["results", "retry"].includes(mode) || isQuiz || !hasReference ? null : element("nav", { class: "mode", "aria-label": "Режим урока" }, [["practice", "Урок"], ["reference", "Справочник"]].map(([key, label]) =>
            element("a", { href: routeUrl(course, topic, key), ...(key === mode ? { "aria-current": "page" } : {}) }, label)))),
        view)));

  if (focusQuestion) (main.querySelector("h3[tabindex]") || main.querySelector("h2")).focus();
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
    const records = [profile.attempts, profile.completed, profile.positions, profile.reviewed, profile.guidedPositions, profile.guidedCompleted, profile.checked];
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
  profile.guidedPositions[key] = session.index;
  const topicFinished = session.index === session.sequence.length;
  if (topicFinished) profile.guidedCompleted[key] = true;
  saveProfiles();
  if (topicFinished && lessonComplete(course)) {
    location.hash = `#${course.id}/results`;
    return;
  }
  render(true);
});
window.addEventListener("hashchange", () => {
  if (location.hash === "#content") {
    (main.querySelector("h2") || main.querySelector("h1[tabindex]"))?.focus();
    return;
  }
  window.scrollTo(0, 0);
  render();
});
render();

if (["http:", "https:"].includes(location.protocol) && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./offline.js").catch(() => {});
}
