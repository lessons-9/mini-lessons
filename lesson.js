import { createReportView, createTopicSend } from "./reports.js?v=34";
import { courses } from "./guided.js?v=32";
import { createRankingView } from "./ranking.js?v=34";
import { acceptClassLink, claimClassName, classCode, ownsClassName } from "./cloud.js?v=34";
import { welcomeContent, introContent, nameContent, topicsContent } from "./welcome.js?v=34";
import { visualFor } from "./visuals.js?v=36";
import { closeGloss, glossedExample } from "./glosses.js?v=20";
import { chineseGlossedText, chineseReading } from "./chinese-glosses.js?v=20";
import { comparisonVisual } from "./comparison-visuals.js?v=32";
import { appearanceVisual } from "./appearance-visuals.js?v=8";
import { deleteRecording, recordingPanel, speakingAssignment } from "./recordings.js?v=13";
import { clozeTemplate, exerciseSolutions, solutionPattern, solutionText } from "./feedback.js?v=20";
import { celebration } from "./celebration.js";
import { flagVisual } from "./color-flags.js?v=23";
import { russianChineseGlossedText } from "./russian-chinese-glosses.js?v=20";
import { russianEnglishSpeakingCue } from "./russian-english-speaking.js?v=31";
import { migrateTopicScoring, TOPIC_SCORING } from "./topic-scoring.js?v=33";

const main = document.querySelector("main");
const storageKey = "language-review-mini-v1";
const guestKey = "guest";
const mascot = "./art/guide.webp";
const top = document.querySelector(".top");
let profiles = {};
let profileKey = guestKey;
let currentRoute;
let session;
let activeLessonAudio;
let topicClock;
const topicIdleLimit = 120000;

function emptyProfile(name = "") {
  return { name, scoring: TOPIC_SCORING, attempts: {}, recent: {}, awards: {}, reviewed: {}, guidedPositions: {}, guidedCompleted: {}, checked: {}, flowPositions: {}, combos: {}, runAwards: {}, runIds: {}, topicBests: {}, topicRunIds: {}, topicHistory: {}, topicDurations: {} };
}

function restoreProfile(saved) {
  const restored = { ...emptyProfile(), ...saved };
  if (saved.scoring !== TOPIC_SCORING) migrateTopicScoring(restored, courses);
  return restored;
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.profiles && Object.hasOwn(saved.profiles, saved.profileKey)) {
    profiles = saved.profiles;
    profileKey = saved.profileKey;
    for (const key of Object.keys(profiles)) profiles[key] = restoreProfile(profiles[key]);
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

function saveTopicTime(now = performance.now()) {
  if (!topicClock) return;
  const { learner, key, checkpoint, lastActivity, visible } = topicClock;
  topicClock.checkpoint = now;
  if (!visible) return;
  const elapsed = Math.min(now, lastActivity + topicIdleLimit) - checkpoint;
  if (elapsed <= 0) return;
  learner.topicDurations[key] = (learner.topicDurations[key] ?? 0) + elapsed;
  saveProfiles();
}

function recordTopicActivity() {
  if (!topicClock || !topicClock.visible) return;
  const now = performance.now();
  if (now - topicClock.lastActivity > topicIdleLimit) saveTopicTime(now);
  topicClock.lastActivity = now;
}

function setTopicVisibility(visible) {
  if (!topicClock || topicClock.visible === visible) return;
  const now = performance.now();
  saveTopicTime(now);
  topicClock.visible = visible;
  topicClock.lastActivity = now;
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
  if (saved === (topic.completeStep ?? "done") || topic.archivedSteps?.includes(saved)) return topic.flow.length;
  if (saved === "done" && topic.firstOralStep) return topic.flow.findIndex(step => step.id === topic.firstOralStep);
  const index = topic.flow.findIndex(step => step.id === saved);
  if (index >= 0) return index;
  const removedStep = /^(?:rule|word)-(\d+)(?:-\d+)?$/u.exec(saved);
  if (removedStep) {
    const updated = topic.flow.findIndex(step => step.groupIndex === Number(removedStep[1]));
    if (updated >= 0) return updated;
  }
  const previous = guidedPosition(course, topic);
  if (previous === topic.steps.length) return topic.flow.length;
  const indexBefore = topic.flow.findIndex(step => step.legacyIndex === previous);
  if (indexBefore > 0) {
    const target = topic.flow[indexBefore];
    if (target.kind === "rule" && target.group.beforeWords) {
      const firstWord = topic.flow.findIndex(step => step.kind === "word" && step.groupIndex === target.groupIndex);
      if (firstWord >= 0) return firstWord;
    }
  }
  return Math.max(0, indexBefore);
}

function isDone(course, topic) {
  return profile.guidedCompleted[topicKey(course, topic)] === true || flowPosition(course, topic) === topic.flow.length;
}

function lessonStarted(course) {
  return course.topics.some(topic => flowPosition(course, topic) > 0) ||
    Object.keys(profile.attempts).some(key => key.startsWith(`${course.id}/`));
}

function lessonComplete(course) {
  return course.topics.every(topic => topic.optional || isDone(course, topic));
}

function mixedLocked(course, topic) {
  return topic.mixed && course.topics.some(item => blocksMixedPractice(course, item));
}

function blocksMixedPractice(course, topic) {
  return !topic.mixed && !topic.optional && !isDone(course, topic) && !profile.topicHistory[topicKey(course, topic)]?.length;
}

function countText(value, total) {
  return `${value} из ${total}`;
}

function example(course, phrase) {
  return element("div", { class: "example" },
    element("strong", { ...htmlLanguage(phrase, course), class: "gloss-example" }, solutionText(phrase, course.id)));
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

function runScore(course, topic) {
  const prefix = topic ? `${topicKey(course, topic)}/` : `${course.id}/`;
  let points = 0;
  let bestCombo = 0;
  for (const [key, award] of Object.entries(profile.runAwards)) {
    if (!key.startsWith(prefix)) continue;
    points += award.points;
    bestCombo = Math.max(bestCombo, award.combo);
  }
  return { points, bestCombo };
}

function bestTopicScore(course, topic) {
  const saved = profile.topicBests[topicKey(course, topic)] ?? 0;
  return Math.max(saved, isDone(course, topic) ? runScore(course, topic).points : 0);
}

function rememberTopicBest(course, topic) {
  const key = topicKey(course, topic);
  profile.topicBests[key] = Math.max(profile.topicBests[key] ?? 0, runScore(course, topic).points);
}

const newRunId = () => Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");

function attemptId(course) {
  if (!profile.runIds[course.id]) {
    profile.runIds[course.id] = newRunId();
    saveProfiles();
  }
  return profile.runIds[course.id];
}

function topicRunId(course, topic) {
  return profile.topicRunIds[topicKey(course, topic)] ?? attemptId(course);
}

function recordingKey(course, topic, index) {
  return `${topicRunId(course, topic)}/${exerciseKey(course, topic, index)}`;
}

function replayTopic(course, topic) {
  const key = topicKey(course, topic);
  if (isDone(course, topic)) rememberTopicBest(course, topic);
  const attempts = {};
  topic.exercises.forEach((_, index) => {
    const id = exerciseKey(course, topic, index);
    if (profile.attempts[id]) attempts[index] = profile.attempts[id];
    delete profile.attempts[id];
    delete profile.reviewed[id];
    delete profile.runAwards[id];
  });
  if (Object.keys(attempts).length) {
    const run = profile.topicRunIds[key] ?? profile.runIds[course.id];
    (profile.topicHistory[key] ??= []).push({ run, attempts, duration: profile.topicDurations[key] });
  }
  profile.topicRunIds[key] = newRunId();
  delete profile.topicDurations[key];
  delete profile.guidedCompleted[key];
  delete profile.checked[key];
  delete profile.combos[key];
  profile.flowPositions[key] = topic.flow[0].id;
}

function mistakeIndices(course, topic) {
  return topic.exercises.flatMap((_, index) => {
    const key = exerciseKey(course, topic, index);
    const attempt = profile.attempts[key];
    return attempt?.answers.some(answer => answer.correct === false) && !profile.reviewed[key] ? [index] : [];
  });
}

function exerciseSession(course, topic, mode) {
  const retry = mode === "retry";
  const sequence = retry
    ? mistakeIndices(course, topic).map(exerciseIndex => ({ kind: "exercise", exerciseIndex }))
    : topic.flow;
  return { index: retry ? 0 : flowPosition(course, topic), retry, sequence };
}

function weekVisual(markedDays, target) {
  const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  return element("div", { class: "week-visual", "aria-label": "Дни недели" }, days.map((day, index) =>
    element(markedDays.includes(index) ? "strong" : "span", index === target ? { class: "week-target" } : {}, day)));
}

function illustration(course, topic, step, exercise) {
  if (step.kind === "exercise" && exercise?.flag) return flagVisual(exercise.flag);
  const visual = visualFor(course, topic, step, exercise);
  if (course.id === "english" && !visual) return appearanceVisual(topic, step, exercise) ?? comparisonVisual(topic, step, exercise);
  if (!visual) return null;
  if (visual.flag) return flagVisual(visual.flag);
  if (visual.days) return weekVisual(visual.days, visual.target);
  if (visual.strip) return element("div", { class: "picture-strip" }, visual.strip.map(illustratedPicture));
  if (visual.pair) return element("div", { class: "picture-pair" },
    illustratedPicture(visual.pair[0]), element("span", { class: "picture-order", "aria-label": "Затем", role: "img" }),
    illustratedPicture(visual.pair[1]));
  if (visual.count) return element("div", {
    class: "count-apples", role: "img", "aria-label": `Яблоки, количество: ${visual.count}`,
    "data-count": visual.count, style: `--apple-columns:${Math.min(5, visual.count)}`,
  }, Array.from({ length: visual.count }, () => element("img", { src: "./art/chinese-count-apple.webp", alt: "", draggable: "false" })));
  return illustratedPicture(visual);
}

function illustratedPicture(visual) {
  const image = element("img", { src: visual.src, alt: visual.alt, draggable: "false" });
  if (visual.familyFocus) return element("figure", { class: "family-scene" }, image,
    visual.familyFocus.map(([x, y]) => element("span", { class: "family-arrow", "aria-hidden": "true", style: `left:${x}%;top:${y}%` })));
  const className = visual.mnemonic ? "flow-figure glyph-mnemonic" : "flow-figure";
  const caption = visual.caption ? element("figcaption", { class: "scene-caption" }, visual.caption) : null;
  if (!visual.tile) return element("figure", { class: className }, image, caption);
  const [col, row] = visual.tile;
  image.style.left = `${col * -100}%`;
  image.style.top = `${row * -100}%`;
  const tile = element("span", { class: "flow-tile", style: `--tile-count:${visual.tiles ?? 2}` }, image);
  if (visual.pointer) tile.append(element("span", { class: "scene-pointer", "data-target": visual.pointer, "aria-hidden": "true" }));
  return element("figure", { class: className }, tile, caption);
}

function advanceButton() {
  return controlShelf([element("button", { class: "btn primary", type: "button", "data-command": "next" }, "Продолжить")]);
}

function controlShelf(primary, secondary) {
  return element("div", { class: "flow-controls" },
    element("div", { class: "flow-controls-inner" },
      element("div", { class: "flow-hint-slot" }, secondary),
      element("div", { class: "flow-action-row" }, primary)));
}

function audioControl(exercise, label = "Прослушать") {
  const audio = element("audio", { src: exercise.audio, preload: "none" });
  const button = element("button", { class: "btn audio-button", type: "button" }, label);
  const status = element("span", { class: "secondary", role: "status", hidden: "" });
  let playing = false;
  const reset = () => {
    playing = false;
    button.textContent = label;
  };
  audio.addEventListener("ended", reset);
  button.addEventListener("click", async () => {
    if (playing) {
      audio.pause();
      reset();
      return;
    }
    status.hidden = true;
    if (activeLessonAudio !== audio) activeLessonAudio?.pause();
    activeLessonAudio = audio;
    playing = true;
    button.textContent = "Пауза";
    try {
      await audio.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      reset();
      status.textContent = "Аудио не загрузилось. Нажми ещё раз.";
      status.hidden = false;
    }
  });
  audio.addEventListener("pause", reset);
  return element("div", { class: "audio-control" }, audio, button, status);
}

function exerciseGlosses(text, course) {
  if (/[а-яё]/iu.test(text)) return course.id === "chinese" ? russianChineseGlossedText(text) : text;
  return course.id === "chinese" ? chineseGlossedText(text) : glossedExample(text);
}

function chineseTask(exercise, prompt, cue, cloze) {
  if (exercise.display) return exercise.display;
  if (exercise.kind === "order") return { label: prompt, target: cue };
  if (cloze) return { label: "Дополни фразу", target: prompt, cue };
  if (cue && /\p{Script=Han}/u.test(cue)) return { label: prompt, target: cue, question: true };
  const quoted = /«([^»]+)»/u.exec(prompt);
  if (quoted) return { label: prompt.startsWith("Спроси") ? "Подбери вопрос" : "Подбери перевод", target: quoted[1] };
  if (exercise.audio) return { label: "Послушай", target: prompt };
  return { target: prompt, cue };
}

function taskHeading(course, task, id) {
  const heading = element("h1", { id, tabindex: "-1", class: "question-target", ...htmlLanguage(task.target, course) },
    exerciseGlosses(task.target, course));
  const label = task.label ? element("p", { class: "exercise-direction" },
    task.question ? exerciseGlosses(task.label, course) : task.label) : null;
  return element("div", { class: "exercise-task" }, label, heading);
}

function speakingContent(course, topic, step) {
  const { exerciseIndex } = step;
  const exercise = topic.exercises[exerciseIndex];
  const key = exerciseKey(course, topic, exerciseIndex);
  const learner = profile;
  const attempt = learner.attempts[key] ??= { answers: [] };
  const assignment = speakingAssignment(exercise, attempt);
  const hasListening = assignment.mode === "echo-text" || assignment.mode === "echo-audio";
  const showsOriginal = assignment.mode === "echo-text" || assignment.mode === "read";
  const next = advanceButton();
  const continueButton = next.querySelector("button");
  continueButton.disabled = true;
  const audioExample = hasListening && assignment.audio ? audioControl(assignment) : null;
  const model = !hasListening && assignment.mode !== "read" && assignment.audio
    ? element("div", { class: "speaking-model", hidden: "" }, audioControl(assignment, "Послушать пример"))
    : null;
  const hintText = assignment === exercise ? topic.hints[exerciseIndex] : "";
  const hint = hintText ? element("div", { class: "hint-text", id: "speaking-hint", hidden: "" },
    element("p", {}, hintText),
    assignment.reading ? element("p", { class: "pinyin", lang: "zh-Latn-pinyin" }, assignment.reading) : null,
  ) : null;
  function useSpeakingHint() {
    if (attempt.recorded || attempt.hintUsed) return;
    attempt.hintUsed = true;
    delete learner.combos[topicKey(course, topic)];
    saveProfiles();
  }
  if (hint) {
    const hintButton = element("button", { class: "btn", type: "button", "aria-expanded": "false", "aria-controls": hint.id }, "Подсказка");
    next.querySelector(".flow-hint-slot").append(hintButton);
    hintButton.addEventListener("click", () => {
      hint.hidden = !hint.hidden;
      hintButton.setAttribute("aria-expanded", String(!hint.hidden));
      if (!hint.hidden) useSpeakingHint();
    });
  }
  const card = element("div", { class: "contents question speaking" },
    element("div", { class: "quiz-head" }, `Задание ${countText(step.index + 1, step.group.drills.length)}`),
    course.id === "chinese" && assignment.mode !== "echo-audio" ? illustration(course, topic, step, exercise) : null,
    course.id === "chinese" && assignment.cue
      ? taskHeading(course, { label: assignment.prompt, target: assignment.cue }, "speaking-heading")
      : element("h1", { tabindex: "-1" }, assignment.prompt),
    course.id !== "chinese" && assignment.cue ? element("p", { class: "speaking-cue", ...htmlLanguage(assignment.cue, course) },
      /[а-яё]/iu.test(assignment.cue) ? russianEnglishSpeakingCue(assignment.cue)
        : showsOriginal ? solutionText(assignment.cue, course.id) : assignment.cue) : null,
    audioExample,
    recordingPanel({
      key: recordingKey(course, topic, exerciseIndex),
      onMicChange(active) {
        if (active) activeLessonAudio?.pause();
        const listen = audioExample?.querySelector("button");
        if (listen) listen.disabled = active;
        const replay = model?.querySelector("button");
        if (replay) replay.disabled = active;
      },
      onSaved() {
        if (profile !== learner) return;
        attempt.recorded = true;
        if (assignment === exercise) attempt.speechVersion = 2;
        if (model) model.hidden = false;
        continueButton.disabled = false;
        saveProfiles();
      },
    }),
    element("p", { class: "secondary speaking-review-note" }, "После отправки учитель послушает запись и добавит баллы за правильное произношение."),
    model, hint, next);
  card.addEventListener("lesson-gloss-opened", useSpeakingHint);
  return card;
}

function ruleContent(course, topic, step) {
  const { group } = step;
  if (topic.mixed) {
    return element("div", { class: "contents guided-rule flow-challenge" },
      element("figure", { class: "flow-figure" }, element("img", { src: mascot, alt: "" })),
      element("h1", { tabindex: "-1" }, "А теперь самое сложное!"),
      element("p", { class: "flow-rule-text" }, "У тебя уже многое получилось. Дойдём до конца?"),
      advanceButton());
  }
  return element("div", { class: "contents guided-rule" },
    illustration(course, topic, step),
    element("h1", { tabindex: "-1" }, group.title),
    group.rule ? element("p", { class: "flow-rule-text" }, group.rule) : null,
    group.example ? example(course, group.example[0]) : null,
    advanceButton());
}

function wordContent(course, topic, step, action = advanceButton(), detailed = false) {
  const [word, reading, meaning, explanation, phrase] = step.word;
  return element("div", { class: "contents flow-word-card" },
    illustration(course, topic, step),
    element("h1", { class: "flow-term", tabindex: "-1", ...htmlLanguage(word, course) }, word),
    reading ? element("p", { class: "pinyin secondary", lang: "zh-Latn" }, reading) : null,
    element("p", { class: "flow-word-meaning" }, meaning),
    detailed && explanation ? element("p", { class: "flow-rule-text" }, explanation) : null,
    phrase ? example(course, phrase) : null,
    action);
}

function practiceContent(course, topic) {
  const content = element("div", { class: "contents" });
  const length = session.sequence.length;
  if (session.index === length) {
    if (session.preview) {
      content.append(element("div", { class: "completion" },
        element("h1", { tabindex: "-1" }, "Практика завершена"),
        controlShelf([element("a", { class: "btn primary", href: `#${course.id}/topics` }, "К темам")])));
      return content;
    }
    if (session.retry) {
      content.append(element("div", { class: "completion" },
        element("h1", { tabindex: "-1" }, "Повторение завершено"),
        controlShelf([element("a", { class: "btn primary", href: routeUrl(course, topic) }, "Продолжить")])));
      return content;
    }
    const available = item => !item.optional && !isDone(course, item) && !mixedLocked(course, item);
    const nextTopic = course.topics.slice(course.topics.indexOf(topic) + 1).find(available) ?? course.topics.find(available);
    const fireworks = session.celebrateCompletion ? celebration() : null;
    const pendingSpeaking = topic.flow.some(step => step.kind === "exercise" &&
      topic.exercises[step.exerciseIndex].kind === "speak" &&
      !profile.attempts[exerciseKey(course, topic, step.exerciseIndex)]?.recorded);
    session.celebrateCompletion = false;
    const topicPoints = runScore(course, topic).points;
    const bestPoints = bestTopicScore(course, topic);
    content.append(element("div", { class: "completion topic-victory" },
      element("figure", { class: "flow-figure topic-celebration-stage" }, element("img", { src: mascot, alt: "" }), fireworks),
      element("h1", { tabindex: "-1" }, "Ура! Тема пройдена"),
      element("p", { class: "topic-victory-points" }, element("strong", {}, String(topicPoints)), "Баллы за тему"),
      bestPoints > topicPoints ? element("p", { class: "secondary" }, `Лучший результат за тему: ${bestPoints}`) : null,
      createTopicSend(reportOptions(course), topic),
      controlShelf([element("a", { class: "btn primary", href: nextTopic ? routeUrl(course, nextTopic) : `#${course.id}/results` }, nextTopic ? "Продолжить" : "К итогам")]),
      element("div", { class: "flow-secondary-actions" },
        pendingSpeaking ? element("a", { class: "btn flow-secondary", href: `${routeUrl(course, topic)}/speaking` }, "К говорению") : null,
        element("button", { class: "btn flow-secondary", type: "button", "data-command": "restart" }, "Повторить тему"),
        mistakeIndices(course, topic).length ? element("a", { class: "btn flow-secondary", href: routeUrl(course, topic, "retry") }, "Повторить ошибки") : null)));
    return content;
  }

  const step = session.sequence[session.index];
  if (step.kind === "rule") return ruleContent(course, topic, step);
  if (step.kind === "word") return wordContent(course, topic, step);
  const { exerciseIndex } = step;
  const exercise = topic.exercises[exerciseIndex];
  if (exercise.kind === "speak") return speakingContent(course, topic, step);
  const key = exerciseKey(course, topic, exerciseIndex);
  const questionNumber = session.retry ? session.index + 1 : step.index + 1;
  const questionCount = session.retry ? length : step.group.drills.length;
  const form = element("form", { class: "question" });
  const feedback = element("div", { class: "feedback", "aria-live": "polite", hidden: "" });
  const next = element("button", { class: "btn primary", type: "button", "data-command": "next", hidden: "" }, "Продолжить");
  const check = element("button", { class: "btn primary", type: "submit", disabled: "" }, "Проверить");
  const topicProgress = topicKey(course, topic);
  const answer = exercise.answer;
  const history = !session.retry && !session.preview && session.index < flowPosition(course, topic);
  const previous = profile.attempts[key];
  const checkpoint = profile.checked[topicProgress];
  const state = !history && !session.retry && !session.preview && checkpoint?.exerciseIndex === exerciseIndex ? checkpoint : { exerciseIndex };
  if (history) {
    const last = previous?.answers?.at(-1);
    state.outcome = previous?.revealed ? "revealed" : last?.correct ? "correct" : "history";
    state.response = last?.text;
  }
  let value = exercise.kind === "order" ? (Array.isArray(state.selection) ? [...state.selection] : []) : state.selection ?? state.response ?? "";
  const art = illustration(course, topic, step, exercise);
  const cloze = Boolean(clozeTemplate(exercise));
  const prompt = cloze ? exercise.prompt : art?.dataset?.prompt ?? exercise.prompt;
  const hideTranslation = course.id === "english" && topic.mixed && cloze && art && /[а-яё]/iu.test(exercise.cue);
  const cue = hideTranslation || (!cloze && art?.dataset?.hideCue === "true") ? ""
    : cloze ? exercise.cue : art?.dataset?.cue ?? exercise.cue;
  const questionId = "question-heading";
  const task = course.id === "chinese" ? chineseTask(exercise, prompt, cue, cloze) : { target: prompt, cue };
  if (art) form.append(art);
  if (course.id === "chinese") form.append(taskHeading(course, task, questionId));
  else form.append(element("h1", { id: questionId, tabindex: "-1", ...htmlLanguage(prompt, course) }, exerciseGlosses(prompt, course)));
  if (task.cue) form.append(element("p", { class: cloze ? "exercise-cloze-cue" : "secondary", ...htmlLanguage(task.cue, course) }, exerciseGlosses(task.cue, course)));
  if (exercise.audio) form.append(audioControl(exercise));

  function clearFeedback() {
    if (!feedback.hidden) {
      feedback.hidden = true;
      feedback.replaceChildren();
    }
    form.querySelectorAll(".answer-wrong").forEach(option => option.classList.remove("answer-wrong"));
  }

  function makeChoice() {
    const options = element("div", { class: "options", role: "group", "aria-labelledby": questionId });
    for (const option of exercise.options) {
      const button = element("button", { type: "button", "aria-pressed": String(option === value), ...htmlLanguage(option, course) }, option);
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
    const bank = element("div", { class: "options order-bank", role: "group", "aria-label": "Доступные слова" });
    const lengths = new Set(answer.map(parts => parts.length));
    const maxLength = Math.max(...lengths);
    const buttons = exercise.options.map((fragment, index) => {
      const button = element("button", { type: "button", ...htmlLanguage(fragment, course) }, fragment);
      button.addEventListener("click", () => {
        clearFeedback();
        value.push(index);
        updateOrder();
        (buttons.find(item => !item.disabled) || check).focus({ preventScroll: true });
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
          buttons[index].focus({ preventScroll: true });
        });
        return button;
      }));
      if (!value.length) assembly.append(element("span", { class: "secondary" }, "Нажимай на слова по порядку"));
      buttons.forEach((button, index) => {
        button.hidden = value.includes(index);
        button.disabled = button.hidden || value.length >= maxLength;
      });
      check.disabled = !lengths.has(value.length);
    }
    bank.append(...buttons);
    updateOrder();
    return element("div", { class: "order-controls" }, assembly, bank);
  }

  function makeInput() {
    const input = element("input", { class: "entry", "aria-label": "Ответ", placeholder: "Ответ", maxlength: "160", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
    input.value = value;
    input.addEventListener("input", () => {
      clearFeedback();
      value = input.value;
      check.disabled = !normal(value);
    });
    return input;
  }

  const control = exercise.kind === "order" ? makeOrder() : exercise.kind === "choice" ? makeChoice() : makeInput();
  const points = element("strong", { class: "quiz-points", "aria-label": "Баллы за тему" }, String(runScore(course, topic).points));
  const hint = element("p", { class: "hint-text", id: "hint-text", hidden: "" }, topic.hints[exerciseIndex]);
  const toggleHint = element("button", { class: "btn", type: "button", "aria-expanded": "false", "aria-controls": hint.id }, "Подсказка");
  toggleHint.addEventListener("click", () => {
    hint.hidden = !hint.hidden;
    toggleHint.setAttribute("aria-expanded", String(!hint.hidden));
    if (!hint.hidden) useHint();
  });
  form.addEventListener("lesson-gloss-opened", useHint);
  form.append(control, hint, feedback, controlShelf([check, next], toggleHint));

  function remember() {
    if (!session.retry && !session.preview) profile.checked[topicProgress] = state;
    saveProfiles();
  }

  function useHint() {
    if (history || state.outcome || state.hinted) return;
    const attempt = profile.attempts[key] ??= { answers: [], revealed: false };
    if (!session.retry) {
      attempt.hintUsed = true;
      delete profile.combos[topicProgress];
    }
    state.hinted = true;
    remember();
  }

  function paintChoice(correct) {
    if (exercise.kind !== "choice") return null;
    let target = null;
    for (const option of control.querySelectorAll("button")) {
      if (correct && normal(option.textContent) === normal(answer)) {
        option.classList.add("correct");
        target = option;
      } else if (option.getAttribute("aria-pressed") === "true") {
        option.classList.add("answer-wrong");
      }
    }
    return target;
  }

  function showAward(earned, combo, target) {
    if (!earned) return;
    const bubble = element("span", { class: "answer-award", role: "status" }, `+${earned}`,
      combo > 1 ? element("span", { class: "answer-combo" }, `Комбо ×${combo}`) : null);
    const position = target.getBoundingClientRect();
    const anchor = form.getBoundingClientRect();
    bubble.style.top = `${position.top - anchor.top + 2}px`;
    bubble.style.right = `${Math.max(3, anchor.right - position.right + 4)}px`;
    form.append(bubble);
    window.setTimeout(() => bubble.remove(), 2350);
    points.textContent = String(runScore(course, topic).points);
  }

  function showWrong() {
    if (exercise.kind === "choice") paintChoice(false);
    else control.classList.add("answer-wrong");
    feedback.hidden = false;
    feedback.className = "feedback retry";
    check.disabled = true;
    feedback.replaceChildren(element("strong", {}, "Попробуй ещё раз"));
  }

  function finishAnswer({ earned = 0, combo = 0, focus = false } = {}) {
    control.querySelectorAll("button").forEach(button => { button.disabled = true; });
    if (exercise.kind === "input") control.readOnly = true;
    hint.hidden = true;
    toggleHint.hidden = true;
    check.disabled = true;
    check.hidden = true;
    next.hidden = false;
    if (state.outcome !== "history") {
      const won = state.outcome === "correct";
      const target = paintChoice(true) || control;
      if (exercise.kind !== "choice") control.classList.add(won ? "answer-right" : "answer-wrong");
      const solutions = exerciseSolutions(exercise, course.id);
      const readback = exercise.readingBreakdown ? exercise.cue : exercise.breakdown ? exercise.transcript : "";
      const solution = readback || (won && exercise.kind === "order"
        ? solutions.find(text => text.replace(/[^\p{L}\p{N}]/gu, "") === state.response?.replace(/[^\p{L}\p{N}]/gu, "")) ?? solutions[0]
        : exercise.transcript ?? solutions[0]);
      const reading = course.id === "chinese" ? chineseReading(solution) || chineseReading(exercise.cue) : "";
      const showExplanation = !won || state.wrongCount > 0 || exercise.flag || exercise.transcript || readback;
      if (showExplanation || reading) {
        feedback.hidden = false;
        feedback.className = won ? "feedback positive" : "feedback explanation";
        const showSolution = showExplanation && (readback || exercise.kind === "order" || exercise.kind === "input" || cloze || exercise.transcript);
        const pattern = showSolution ? solutionPattern(exercise, solution) : null;
        const breakdown = exercise.readingBreakdown || exercise.breakdown;
        feedback.replaceChildren(
          ...[
            pattern ?? (showSolution ? element("strong", { class: "answer-solution", ...htmlLanguage(solution, course) }, solutionText(solution, course.id)) : null),
            reading ? element("p", { class: "answer-reading", lang: "zh-Latn-pinyin" }, reading) : null,
            showExplanation && breakdown ? element("p", { class: "answer-breakdown" }, element("b", {}, "Дословно"), " ", breakdown) : null,
            exercise.wordParts ? element("p", { class: "answer-word-parts" }, "Разбор слова ",
              exercise.wordParts.map(word => solutionText(word, course.id))) : null,
            showExplanation && !pattern && exercise.feedback ? element("p", {}, exercise.feedback) : null,
          ].filter(Boolean),
        );
      }
      showAward(earned, combo, target);
    }
    if (focus) next.focus({ preventScroll: true });
  }

  if (state.outcome) finishAnswer();
  else if (state.wrongCount && state.selection !== undefined) showWrong();

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (check.disabled || state.outcome) return;
    const correct = exercise.kind === "order"
      ? answer.some(sequence => sequence.length === value.length &&
          sequence.every((fragment, index) => fragment === exercise.options[value[index]]))
      : (Array.isArray(answer) ? answer : [answer]).some(option => normal(option) === normal(value));
    const attempt = profile.attempts[key] ??= { answers: [], revealed: false };
    const response = exercise.kind === "order" ? value.map(index => exercise.options[index]).join(" ") : value.trim();
    attempt.answers.push({ text: response, correct, hinted: Boolean(state.hinted), retry: session.retry });
    state.selection = Array.isArray(value) ? [...value] : value;
    state.response = response;

    if (correct) {
      let combo = 0;
      let earned = 0;
      if (!session.retry && !profile.runAwards[key] && !attempt.revealed) {
        const independent = !session.retry && !state.wrongCount && !state.hinted && !attempt.hintUsed && attempt.answers.length === 1;
        if (independent) {
          combo = (profile.combos[topicProgress] || 0) + 1;
          profile.combos[topicProgress] = combo;
        } else if (!session.retry) delete profile.combos[topicProgress];
        earned = independent ? combo + 1 : 1;
        profile.runAwards[key] = { points: earned, combo };
        profile.awards[key] = Math.max(profile.awards[key] || 0, earned);
      }
      if (session.retry) profile.reviewed[key] = true;
      state.outcome = "correct";
      remember();
      finishAnswer({ earned, combo, focus: true });
      return;
    }

    if (!session.retry) {
      delete profile.combos[topicProgress];
      delete profile.reviewed[key];
    }
    state.wrongCount = (state.wrongCount || 0) + 1;
    if (state.wrongCount >= 2) {
      if (!session.retry) attempt.revealed = true;
      state.outcome = "revealed";
      remember();
      finishAnswer({ focus: true });
    } else {
      remember();
      showWrong();
    }
  });
  content.append(element("div", { class: "quiz-head" },
    element("span", {}, `Задание ${countText(questionNumber, questionCount)}`),
    points),
  form);
  return content;
}

function reportOptions(course) {
  const archived = course.archivedTopics.filter(topic => topic.exercises.some((_, index) =>
    profile.attempts[exerciseKey(course, topic, index)]));
  return {
    course: { ...course, topics: [...course.topics, ...archived] },
    profile, ...runScore(course),
    topicPoints: topic => bestTopicScore(course, topic),
    topicComplete: topic => isDone(course, topic),
    topicScore: topic => runScore(course, topic),
    topicRun: topic => topicRunId(course, topic),
    topicDuration: topic => Math.round(profile.topicDurations[topicKey(course, topic)] ?? 0),
    recordingKey: (topic, index) => recordingKey(course, topic, index),
  };
}

function reportContent(course) {
  const restart = lessonStarted(course)
    ? element("button", { class: "btn", type: "button", "data-command": "restart-lesson" }, "Пройти заново")
    : null;
  const corrections = course.topics.filter(topic => mistakeIndices(course, topic).length)
    .map(topic => ({ title: topic.title, href: routeUrl(course, topic, "retry") }));
  return createReportView({ ...reportOptions(course), restart, corrections, mascot });
}

function resumeTopic(course) {
  const recent = course.topics.find(item => item.id === profile.recent[course.id]);
  return (recent && !isDone(course, recent) && recent) || course.topics.find(item => !item.optional && !isDone(course, item)) || course.topics[0];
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
  const words = (topic.words ?? []).map(word => ({ kind: "word", word }));
  if (!words.length) {
    return element("div", { class: "contents guided-rule" },
      element("h1", { tabindex: "-1" }, topic.title),
      controlShelf([element("a", { class: "btn primary", href: routeUrl(course, topic) }, "К уроку")]));
  }
  const requested = Number(page ?? 0);
  const index = Number.isInteger(requested) ? Math.min(words.length - 1, Math.max(0, requested)) : 0;
  const more = index + 1 < words.length;
  const next = more ? `${routeUrl(course, topic, "reference")}/${index + 1}` : routeUrl(course, topic);
  return wordContent(course, topic, words[index], controlShelf([
    element("a", { class: "btn primary", href: next }, "Продолжить")]), true);
}

function lockedMixedContent(course) {
  const first = course.topics.find(topic => blocksMixedPractice(course, topic));
  return element("div", { class: "contents guided-rule" },
    element("h1", { tabindex: "-1" }, "Смешанная практика"),
    element("p", {}, "Откроется после остальных тем."),
    controlShelf([element("a", { class: "btn primary", href: routeUrl(course, first) }, "Продолжить")]));
}

function backControl(href) {
  const attributes = { class: "btn flow-back step-back", "aria-label": "Назад" };
  return href ? element("a", { ...attributes, href }, "Назад")
    : element("button", { ...attributes, type: "button", "data-command": "back" }, "Назад");
}

function render(focusHeading = false) {
  saveTopicTime();
  topicClock = undefined;
  closeGloss();
  activeLessonAudio?.pause();
  activeLessonAudio = undefined;
  const [language, topicId, requestedMode, referenceIndex] = location.hash.slice(1).split("/");
  const course = Object.hasOwn(courses, language) ? courses[language]
    : Object.hasOwn(courses, profile.lastCourse) ? courses[profile.lastCourse] : courses.chinese;
  if (topicId === "audio" && course.archivedTopics.some(item => item.id === topicId)) {
    window.history.replaceState(window.history.state, "", routeUrl(course));
    return render(focusHeading);
  }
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
  const needsNameCheck = classCode() && profile.name && !ownsClassName(profile.name);
  const continueUrl = needsNameCheck ? `${homeUrl}/name`
    : lessonComplete(course) ? `${homeUrl}/results` : routeUrl(course, resumeTopic(course));
  let view;
  if (focused) {
    const route = `${routeUrl(course, topic, mode)}${referenceIndex !== undefined ? `/${referenceIndex}` : ""}`;
    if (currentRoute !== route) {
      session = exerciseSession(course, topic, mode);
      if (mode === "practice" && referenceIndex === "last") session.index = Math.min(session.index, Math.max(0, session.sequence.length - 1));
      if (mode === "practice" && referenceIndex === "speaking") {
        const speech = session.sequence.find(step => step.kind === "exercise" && topic.exercises[step.exerciseIndex].kind === "speak");
        if (speech) {
          const first = session.sequence.findIndex(step => step.group === speech.group);
          session.sequence = session.sequence.slice(first);
          session.index = 0;
          session.preview = true;
        }
      }
    }
    currentRoute = route;
    const locked = mixedLocked(course, topic);
    if (mode === "practice" && !session.preview && !locked && session.index < session.sequence.length &&
        session.index >= flowPosition(course, topic)) {
      const now = performance.now();
      topicClock = { learner: profile, key: topicKey(course, topic), checkpoint: now,
        lastActivity: now, visible: document.visibilityState === "visible" };
    }
    if (mode === "practice" && !session.preview && !locked && (profile.recent[course.id] !== topic.id || profile.lastCourse !== course.id)) {
      profile.recent[course.id] = topic.id;
      profile.lastCourse = course.id;
      saveProfiles();
    }
    const previousTopic = course.topics[course.topics.indexOf(topic) - 1];
    const previousWord = Number(referenceIndex || 0) - 1;
    const back = mode === "reference"
      ? backControl(previousWord >= 0 ? `${routeUrl(course, topic, mode)}/${previousWord}` : topicsUrl)
      : session.index > 0 && !locked ? backControl()
        : backControl(mode === "retry" ? `${homeUrl}/results` : session.preview ? topicsUrl : previousTopic && isDone(course, previousTopic)
          ? `${routeUrl(course, previousTopic)}/last` : homeUrl);
    const toolbar = element("div", { class: "flow-toolbar" },
      element("span", { class: "flow-count" }, mode === "reference" ? "Справочник" : topic.title),
      element("a", { class: "btn flow-back flow-to-topics", href: mode === "retry" ? `${homeUrl}/results` : topicsUrl },
        mode === "retry" ? "К результатам" : "К темам"));
    const card = locked ? lockedMixedContent(course) : mode === "reference" ? referencePage(course, topic, referenceIndex) : practiceContent(course, topic);
    card.querySelector(".flow-hint-slot")?.prepend(back);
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
        view = nameContent({ course, name: profile.name, mascot, validateName: claimClassName, onSave(name) {
          chooseName(name);
          location.hash = lessonComplete(course) ? `${homeUrl}/results` : routeUrl(course, resumeTopic(course));
        } });
        break;
      case "topics":
        view = topicsPage(course);
        break;
      case "results":
        view = element("section", { class: "flow-screen flow-report" },
          element("h1", { tabindex: "-1" }, lessonComplete(course) ? "Поздравляем!" : "Твой результат"),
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
        view = welcomeContent({ course, started: Boolean(profile.name && lessonStarted(course)),
          startUrl: `${homeUrl}/intro`, continueUrl, topicsUrl, mascot });
    }
    if (mode === "intro" || mode === "name") {
      const back = mode === "name" && !profile.recent[course.id] ? `${homeUrl}/intro` : homeUrl;
      view.querySelector(".flow-actions")?.prepend(element("div", { class: "flow-hint-slot" }, backControl(back)));
      view = element("div", { class: "flow-entry-frame" }, view);
    } else if (mode === "topics" || mode === "results") {
      view = element("div", { class: "flow-entry-frame" }, element("div", { class: "flow-toolbar" }, backControl(homeUrl)), view);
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
  if (command === "back") {
    session.index = Math.max(0, session.index - 1);
    window.scrollTo(0, 0);
    render(true);
    return;
  }
  if (command === "restart-lesson") {
    if (!window.confirm("Пройти урок заново? Ответы и записи этой попытки удалятся. Баллы в рейтинге сохранятся.")) return;
    for (const topic of [...course.topics, ...course.archivedTopics]) {
      if (isDone(course, topic)) rememberTopicBest(course, topic);
      const key = topicKey(course, topic);
      const runs = new Set([profile.runIds[course.id], profile.topicRunIds[key],
        ...(profile.topicHistory[key] ?? []).map(attempt => attempt.run)].filter(Boolean));
      topic.exercises.forEach((exercise, index) => {
        if (exercise.kind !== "speak") return;
        for (const run of runs) deleteRecording(`${run}/${exerciseKey(course, topic, index)}`).catch(() => {});
      });
    }
    delete profile.runIds[course.id];
    const prefix = `${course.id}/`;
    const records = [profile.attempts, profile.completed, profile.positions, profile.reviewed, profile.guidedPositions, profile.guidedCompleted, profile.checked, profile.flowPositions, profile.runAwards, profile.topicRunIds, profile.topicHistory, profile.topicDurations, profile.combos];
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
  if (command === "restart") {
    replayTopic(course, topic);
    session = exerciseSession(course, topic, "practice");
    profile.recent[course.id] = topic.id;
    saveProfiles();
    window.scrollTo(0, 0);
    render(true);
    return;
  }
  const browsingEarlier = !session.retry && session.index < flowPosition(course, topic);
  session.index += 1;
  if (session.retry || session.preview || browsingEarlier) {
    window.scrollTo(0, 0);
    render(true);
    return;
  }
  const key = topicKey(course, topic);
  delete profile.checked[key];
  const topicFinished = session.index === session.sequence.length;
  session.celebrateCompletion = topicFinished && !isDone(course, topic);
  profile.flowPositions[key] = session.sequence[session.index]?.id || topic.completeStep || "done";
  if (topicFinished) {
    profile.guidedCompleted[key] = true;
    rememberTopicBest(course, topic);
  }
  saveProfiles();
  window.scrollTo(0, 0);
  render(true);
});
window.addEventListener("hashchange", () => {
  acceptClassLink();
  if (location.hash === "#content") {
    main.querySelector("h1[tabindex]")?.focus();
    return;
  }
  window.scrollTo(0, 0);
  render(true);
});
acceptClassLink();
main.addEventListener("pointerdown", recordTopicActivity);
main.addEventListener("keydown", recordTopicActivity);
document.addEventListener("visibilitychange", () => setTopicVisibility(document.visibilityState === "visible"));
window.addEventListener("pagehide", () => setTopicVisibility(false));
window.addEventListener("pageshow", () => setTopicVisibility(document.visibilityState === "visible"));
window.setInterval(saveTopicTime, 15000);
render();

if (["http:", "https:"].includes(location.protocol) && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./offline.js").catch(() => {});
}
