import { cloudReady, teacherSignIn, teacherReports, teacherAudio } from "./cloud.js?v=21";

const login = document.querySelector("#teacher-login");
const form = login.querySelector("form");
const signIn = form.querySelector("button");
const reports = document.querySelector("#teacher-reports");
const list = reports.querySelector(".teacher-attempts");
const refresh = reports.querySelector("#teacher-refresh");
const logout = reports.querySelector("#teacher-logout");
const status = document.querySelector("#teacher-status");
const dateFormat = new Intl.DateTimeFormat("ru", { dateStyle: "medium", timeStyle: "short" });
const courseNames = { english: "Английский", chinese: "Китайский" };
const audioUrls = new Set();
let session;

function node(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children.flat().filter(child => child != null));
  return element;
}

function items(value) {
  return Array.isArray(value) ? value.filter(item => item != null) : [];
}

function submittedTopic(report) {
  const [topic, next] = items(report.scope === "topic" ? report.topics : null);
  return topic && !next && typeof topic.title === "string" && topic.title.trim() ? topic : null;
}

function durationLabel(durationMs) {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return "";
  const seconds = Math.max(1, Math.round(durationMs / 1000));
  return [Math.floor(seconds / 3600) ? `${Math.floor(seconds / 3600)} ч` : "",
    Math.floor(seconds / 60) % 60 ? `${Math.floor(seconds / 60) % 60} мин` : "",
    seconds % 60 ? `${seconds % 60} сек` : ""].filter(Boolean).join(" ");
}

function numberTopicAttempts(attempts) {
  const counts = new Map();
  const numbers = new Map();
  for (const attempt of [...attempts].reverse()) {
    const topic = submittedTopic(attempt.report ?? {});
    if (typeof topic?.id !== "string" || typeof attempt.name !== "string") continue;
    const key = JSON.stringify([attempt.course, topic.id, attempt.name.trim().replace(/\s+/gu, " ").toLocaleLowerCase("ru")]);
    const number = (counts.get(key) ?? 0) + 1;
    counts.set(key, number);
    numbers.set(attempt.id, number);
  }
  return numbers;
}

function labelledText(label, value) {
  return value ? node("p", {}, node("strong", {}, label), " ", value) : null;
}

function clearAudio() {
  for (const url of audioUrls) URL.revokeObjectURL(url);
  audioUrls.clear();
}

function recording(attempt, index, current) {
  const file = items(attempt.recordings).find(record => record.index === index);
  if (!Number.isInteger(index) || !file) {
    return node("p", { class: "secondary" }, "Запись недоступна.");
  }
  const button = node("button", { class: "btn", type: "button" }, "Открыть запись");
  const notice = node("p", { class: "secondary", role: "status" });
  const panel = node("div", { class: "teacher-audio" }, button, notice);
  button.addEventListener("click", async () => {
    button.disabled = true;
    notice.textContent = "Загружаем запись…";
    try {
      const blob = await teacherAudio(current.token, attempt.id, index);
      if (session !== current || !panel.isConnected) return;
      const url = URL.createObjectURL(blob.type || !file.type ? blob : blob.slice(0, blob.size, file.type));
      audioUrls.add(url);
      const player = node("audio", { controls: "", preload: "metadata", src: url, "aria-label": "Запись ученика" });
      panel.replaceChildren(player);
      player.focus();
    } catch {
      notice.textContent = "Не удалось открыть запись. Попробуй ещё раз.";
      button.disabled = false;
    }
  });
  return panel;
}

function entryView(entry, attempt, current) {
  const exercise = entry.exercise ?? {};
  const entryTitle = exercise.prompt || "Задание";
  const answers = items(entry.answers).map(answer => {
    const result = answer.correct === true ? "correct" : answer.correct === false ? "wrong" : "";
    const labels = [
      result === "correct" ? "Верно" : result === "wrong" ? "Ошибка" : "",
      answer.hinted ? "С подсказкой" : "",
      answer.retry ? "Отработка" : "",
    ].filter(Boolean);
    return node("li", {}, answer.text,
      labels.length ? node("span", { class: "teacher-answer-note", "data-result": result }, labels.join(" · ")) : null);
  });
  const solutions = items(entry.solutions);
  const attributes = Number.isInteger(entry.index) ? { class: "teacher-entry", value: entry.index } : { class: "teacher-entry" };
  return node("li", attributes,
    node("strong", {}, entryTitle),
    exercise.cue ? node("p", {}, exercise.cue) : null,
    answers.length ? node("ol", { class: "report-attempts", "aria-label": "Ответы ученика" }, answers) : null,
    entry.hintUsed ? node("p", { class: "secondary" }, "Подсказка открывалась.") : null,
    entry.revealed ? node("p", { class: "secondary" }, "Правильный ответ был показан.") : null,
    labelledText(solutions.length > 1 ? "Допустимые решения" : "Правильное решение", solutions.join(" / ")),
    labelledText("Дословно", exercise.readingBreakdown || exercise.breakdown),
    exercise.feedback ? node("p", { class: "secondary" }, exercise.feedback) : null,
    entry.spoken ? labelledText("Пример ответа", exercise.model) : null,
    entry.spoken ? recording(attempt, entry.audioIndex, current) : null);
}

function topicEntries(topic, attempt, current) {
  const entries = items(topic.entries);
  return entries.length
    ? node("ol", { class: "report-entries" }, entries.map(entry => entryView(entry, attempt, current)))
    : null;
}

function attemptView(attempt, current, number) {
  const { report = {}, course, name, points, submitted_at: dateValue } = attempt;
  const topic = submittedTopic(report);
  const duration = durationLabel(topic?.durationMs);
  const date = new Date(dateValue);
  const timestamp = dateValue && Number.isFinite(date.getTime())
    ? node("time", { datetime: date.toISOString() }, dateFormat.format(date))
    : null;
  const stats = items(report.summary)
    .filter(stat => Array.isArray(stat) && stat.length === 2)
    .map(([label, count]) => node("div", {}, node("dt", {}, label), node("dd", {}, String(count))));
  const topics = topic ? [topicEntries(topic, attempt, current)].filter(Boolean)
    : items(report.topics).filter(item => items(item.entries).length)
      .map(item => node("details", { class: "teacher-topic" },
        node("summary", {}, item.title), topicEntries(item, attempt, current)));
  const meta = [topic ? name : "Отчёт по курсу", courseNames[course] || report.course || course,
    number ? `Попытка ${number}` : ""].filter(Boolean).join(" · ");
  return node("details", { class: "teacher-attempt" },
    node("summary", {},
      node("strong", {}, topic ? topic.title : name), " · ", String(points), " б.",
      node("small", { class: "secondary" }, meta),
      timestamp || duration ? node("small", { class: "secondary" }, timestamp,
        timestamp && duration ? " · " : null, duration ? `Время прохождения ${duration}` : null) : null),
    node("div", { class: "teacher-attempt-content" },
      stats.length ? node("dl", { class: "report-stats" }, stats) : null,
      topics.length ? topics : node("p", { class: "secondary" }, "В этой попытке нет ответов.")));
}

async function updateReports(current) {
  refresh.disabled = true;
  list.setAttribute("aria-busy", "true");
  status.textContent = "Загружаем результаты…";
  try {
    const attempts = items(await teacherReports(current.token));
    if (session !== current) return;
    const numbers = numberTopicAttempts(attempts);
    const views = attempts.map(attempt => attemptView(attempt, current, numbers.get(attempt.id)));
    clearAudio();
    list.replaceChildren(...views);
    status.textContent = views.length ? "" : "Пока нет отправленных результатов.";
  } catch {
    if (session === current) status.textContent = "Не удалось загрузить результаты. Обнови список или войди заново.";
  } finally {
    if (session === current) {
      refresh.disabled = false;
      list.removeAttribute("aria-busy");
    }
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  signIn.disabled = true;
  status.textContent = "Входим…";
  try {
    const { email, password } = form.elements;
    const token = await teacherSignIn(email.value.trim(), password.value);
    session = { token };
    password.value = "";
    login.hidden = true;
    reports.hidden = false;
    logout.focus();
    await updateReports(session);
  } catch {
    status.textContent = "Не удалось войти. Проверь почту и пароль.";
  } finally {
    signIn.disabled = false;
  }
});

refresh.addEventListener("click", () => {
  if (session) updateReports(session);
});

logout.addEventListener("click", () => {
  session = undefined;
  clearAudio();
  list.replaceChildren();
  list.removeAttribute("aria-busy");
  reports.hidden = true;
  login.hidden = false;
  status.textContent = "";
  form.elements.email.focus();
});

window.addEventListener("pagehide", event => {
  if (!event.persisted) clearAudio();
});

signIn.disabled = !cloudReady;
if (!cloudReady) status.textContent = "Кабинет ещё не подключён.";
