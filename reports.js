import { loadRecording, speakingAssignment } from "./recordings.js?v=13";
import { resultArchive } from "./result-archive.js";
import { exerciseSolutions } from "./feedback.js?v=17";

function reportElement(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.flat().filter(child => child != null));
  return node;
}

function statusFor(answer) {
  return [
    answer.correct ? "верно" : "ошибка",
    answer.hinted ? "с подсказкой" : "",
    answer.retry ? "отработка" : "",
  ].filter(Boolean).join(", ");
}

export function prepareReport(course, profile, { points = 0, bestCombo = 0, recordingKey } = {}) {
  const counts = { correct: 0, withoutHint: 0, firstTry: 0 };
  const topics = course.topics.map(topic => {
    const entries = topic.exercises.flatMap((exercise, index) => {
      const attempt = profile.attempts?.[`${course.id}/${topic.id}/${index}`];
      const answers = Array.isArray(attempt?.answers) ? attempt.answers.filter(answer => typeof answer?.text === "string" && answer.text.trim()) : [];
      const revealed = attempt?.revealed === true;
      const hintUsed = attempt?.hintUsed === true;
      const spoken = exercise.kind === "speak";
      if (!answers.length && !revealed && !(spoken && attempt?.recorded)) return [];

      const runAnswers = answers.filter(answer => !answer.retry);
      const correct = spoken ? undefined : runAnswers.find(answer => answer.correct === true);
      if (correct) {
        counts.correct += 1;
        if (!(correct.hinted ?? hintUsed)) counts.withoutHint += 1;
        if (runAnswers[0] === correct) counts.firstTry += 1;
      }

      return [{
        index: index + 1,
        exercise: spoken ? speakingAssignment(exercise, attempt) : exercise,
        answers,
        revealed,
        hintUsed,
        spoken,
        audio: spoken ? recordingKey?.(topic, index) : undefined,
        solutions: !spoken && (revealed || answers.some(answer => answer.correct === true)) ? exerciseSolutions(exercise, course.id) : [],
      }];
    });
    return { title: topic.title, entries };
  });

  const name = (profile.name ?? "").trim().replace(/\s+/gu, " ").slice(0, 80);
  const summary = [
    ["Правильных ответов", counts.correct],
    ["Без подсказки", counts.withoutHint],
    ["С первой попытки", counts.firstTry],
    ["Максимальное комбо", bestCombo],
  ];
  return { name, course: course.name, points, counts, summary, topics };
}

function reportEntryText(entry, audioFiles) {
  const instruction = [entry.exercise.prompt, entry.exercise.cue].filter(Boolean).join(" ");
  const title = `${entry.index}. ${instruction}`;
  if (entry.spoken) {
    const audio = audioFiles.get(entry.audio);
    const model = entry.exercise.model;
    return [title, audio ? `Запись голоса: ${audio.name}` : "Запись голоса недоступна.", model ? `Пример ответа: ${model}` : ""]
      .filter(Boolean).join("\n");
  }
  const answers = entry.answers.map((answer, index) => `Попытка ${index + 1}: ${answer.text} (${statusFor(answer)})`);
  return [
    title,
    ...answers,
    entry.revealed ? "Правильный ответ был показан." : "",
    entry.hintUsed ? "Подсказка открывалась." : "",
    entry.solutions.length ? `Принимается: ${entry.solutions.join(" / ")}` : "Задание ещё не закончено.",
    entry.solutions.length && (entry.exercise.readingBreakdown || entry.exercise.breakdown)
      ? `Дословно: ${entry.exercise.readingBreakdown || entry.exercise.breakdown}` : "",
    entry.solutions.length ? entry.exercise.feedback : "",
  ].filter(Boolean).join("\n");
}

export function reportText(report, audioFiles = new Map()) {
  const heading = [
    report.course,
    `Имя: ${report.name || "не указано"}`,
    `Баллы за попытку: ${report.points}`,
    ...report.summary.map(([label, count]) => `${label}: ${count}`),
  ].join("\n");
  const sections = report.topics.filter(topic => topic.entries.length)
    .map(topic => [topic.title, ...topic.entries.map(entry => reportEntryText(entry, audioFiles))].join("\n\n"));
  return [heading, ...sections].join("\n\n");
}

async function reportRecordings(report) {
  const files = new Map();
  const recordings = report.topics.flatMap(topic => topic.entries).filter(entry => entry.audio);
  await Promise.all(recordings.map(async (entry, index) => {
    try {
      const blob = await loadRecording(entry.audio);
      if (!blob?.size) return;
      const extension = {
        "audio/webm": "webm", "video/webm": "webm", "audio/mp4": "m4a", "video/mp4": "m4a",
        "audio/ogg": "ogg", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/aac": "aac", "audio/flac": "flac",
      }[blob.type.split(";")[0]] || "webm";
      files.set(entry.audio, new File([blob], `voice-${index + 1}.${extension}`, { type: blob.type }));
    } catch {
      // Other recordings and the written answers can still be sent.
    }
  }));
  return files;
}

function reportTopic(topic, recordings, answersGroup) {
  const detail = reportElement("details", { class: "report-topic" }, reportElement("summary", {}, topic.title));
  if (!topic.entries.length) {
    detail.append(reportElement("p", { class: "secondary" }, "Здесь пока нет ответов."));
    return detail;
  }

  const players = new Map();
  const entries = topic.entries.map(entry => {
    const prompt = reportElement("strong", {}, entry.exercise.prompt);
    const cue = entry.exercise.cue ? reportElement("p", { class: "secondary" }, entry.exercise.cue) : null;
    if (entry.spoken) {
      const player = reportElement("div", { class: "report-audio" });
      players.set(player, entry.audio);
      return reportElement("li", { value: entry.index }, prompt, cue, player,
        entry.exercise.model ? reportElement("p", { class: "secondary" }, "Пример ответа: ", entry.exercise.model) : null);
    }
    return reportElement("li", { value: entry.index }, prompt, cue,
      entry.answers.length ? reportElement("ul", { class: "report-attempts" }, entry.answers.map(answer =>
        reportElement("li", {}, answer.text, reportElement("span", { class: "secondary" }, ` (${statusFor(answer)})`)))) : null,
      entry.revealed ? reportElement("p", { class: "secondary" }, "Правильный ответ был показан.") : null,
      entry.hintUsed ? reportElement("p", { class: "secondary" }, "Подсказка открывалась.") : null,
      entry.solutions.length ? reportElement("p", {}, "Принимается: ", entry.solutions.join(" / ")) : reportElement("p", { class: "secondary" }, "Задание ещё не закончено."),
      entry.solutions.length && (entry.exercise.readingBreakdown || entry.exercise.breakdown)
        ? reportElement("p", { class: "secondary" }, "Дословно: ", entry.exercise.readingBreakdown || entry.exercise.breakdown) : null,
      entry.solutions.length ? reportElement("p", { class: "secondary" }, entry.exercise.feedback) : null);
  });
  detail.append(reportElement("ol", { class: "report-entries" }, entries));
  if (players.size) {
    let playingUrls = [];
    let observer;
    function clearPlayers() {
      observer?.disconnect();
      for (const url of playingUrls) URL.revokeObjectURL(url);
      for (const player of players.keys()) {
        player.querySelector("audio")?.pause();
        player.replaceChildren();
      }
      playingUrls = [];
    }
    async function updatePlayers() {
      clearPlayers();
      if (!detail.open || !answersGroup.open) return;
      const files = await recordings;
      if (!detail.open || !answersGroup.open || !detail.isConnected) return;
      clearPlayers();
      for (const [player, key] of players) {
        const file = files.get(key);
        if (!file) {
          player.textContent = "Запись недоступна на этом устройстве.";
          continue;
        }
        const src = URL.createObjectURL(file);
        playingUrls.push(src);
        player.replaceChildren(reportElement("audio", { controls: "", preload: "none", src, "aria-label": "Запись голоса" }));
      }
      observer = new MutationObserver(() => {
        if (!detail.isConnected) clearPlayers();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
    detail.addEventListener("toggle", updatePlayers);
    answersGroup.addEventListener("toggle", updatePlayers);
  }
  return detail;
}

function downloadReport(file) {
  const url = URL.createObjectURL(file);
  const link = reportElement("a", { href: url, download: file.name, hidden: "" });
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function destination(endpoint) {
  if (typeof endpoint !== "string") return null;
  try {
    const url = new URL(endpoint);
    if (url.origin === "https://formspree.io" && /^\/f\/[a-z\d]+$/i.test(url.pathname) && !url.search && !url.hash && !url.username && !url.password) return url.href;
  } catch {
    return null;
  }
  return null;
}

function sendButton(url, report, courseId, status, recordings) {
  const button = reportElement("button", { class: "btn primary", type: "button", disabled: "" }, "Отправить результат");
  const hasAnswers = report.topics.some(topic => topic.entries.length);
  if (!report.name || !hasAnswers) return button;

  const audioCount = report.topics.flatMap(topic => topic.entries).filter(entry => entry.spoken).length;
  let file;
  let shareOptions;
  let directText;
  let missingRecordings = false;
  recordings.then(async files => {
    missingRecordings = files.size < audioCount;
    const text = reportText(report, files);
    const reportFile = new File(["\uFEFF", text], `uroki-${courseId}.txt`, { type: "text/plain" });
    if (files.size) {
      const withRecordings = [reportFile, ...files.values()];
      file = await resultArchive(withRecordings, `uroki-${courseId}.zip`);
      shareOptions = [{ files: [file] }, { files: withRecordings }];
    } else {
      file = reportFile;
      shareOptions = [{ files: [file] }, { title: report.course, text }];
      directText = !audioCount && text;
    }
    if (missingRecordings) status.textContent = "Некоторые записи голоса недоступны на этом устройстве.";
    button.disabled = false;
  }).catch(() => {
    status.textContent = "Не удалось подготовить результат. Открой результаты ещё раз.";
  });

  button.addEventListener("click", async () => {
    if (button.disabled || !file) return;
    button.disabled = true;
    try {
      if (url && directText) {
        status.textContent = "Отправляем результат...";
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 15000);
        try {
          const response = await fetch(url, {
            method: "POST",
            headers: { Accept: "application/json", "Content-Type": "application/json" },
            credentials: "omit",
            redirect: "error",
            signal: controller.signal,
            body: JSON.stringify({ name: report.name, subject: `Уроки: ${report.course}`, message: directText }),
          });
          if (!response.ok) throw new Error(`Formspree HTTP ${response.status}`);
          status.textContent = "Результат отправлен.";
          return;
        } finally {
          window.clearTimeout(timeout);
        }
      }

      const shareData = navigator.share && shareOptions.find(option =>
        navigator.canShare ? navigator.canShare(option) : !option.files);
      if (shareData) {
        try {
          await navigator.share(shareData);
          status.textContent = "Проверь, что результат отправлен преподавателю в выбранном приложении.";
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }
      downloadReport(file);
      status.textContent = "Файл готов. Прикрепи его в сообщении преподавателю.";
    } catch {
      status.textContent = "Не удалось отправить результат. Попробуй ещё раз.";
    } finally {
      button.disabled = false;
    }
  });
  return button;
}

export function createReportView({ course, profile, endpoint, restart, corrections = [], points, bestCombo, mascot, recordingKey }) {
  const report = prepareReport(course, profile, { points, bestCombo, recordingKey });
  const recordings = reportRecordings(report);
  const hasAnswers = report.topics.some(topic => topic.entries.length);
  const section = reportElement("section", { class: "contents report" });
  const status = reportElement("p", { class: "secondary report-status", role: "status" },
    hasAnswers && !report.name ? "Впиши имя, чтобы отправить результат." : "");
  const answersGroup = reportElement("details", { class: "report-group" }, reportElement("summary", {}, "Посмотреть ответы"));
  answersGroup.append(reportElement("div", { class: "report-topic-list" }, report.topics.map(topic => reportTopic(topic, recordings, answersGroup))));

  section.append(
    reportElement("div", { class: "report-hero" },
      mascot ? reportElement("img", { class: "report-mascot", src: mascot, alt: "" }) : null,
      reportElement("div", { class: "report-hero-copy" },
        reportElement("p", { class: "report-points" }, reportElement("strong", {}, String(report.points)), reportElement("span", {}, "Баллы за попытку")),
        reportElement("p", {}, hasAnswers ? "Ура! Отличная работа!" : "Здесь появится твой результат после первого задания."))),
    reportElement("dl", { class: "report-stats" }, report.summary.map(([label, count]) =>
      reportElement("div", {}, reportElement("dt", {}, label), reportElement("dd", {}, String(count))))),
    reportElement("div", { class: "action-row report-actions" }, sendButton(destination(endpoint), report, course.id, status, recordings), restart),
    status,
    reportElement("div", { class: "report-groups" },
      answersGroup,
      reportElement("details", { class: "report-group" }, reportElement("summary", {}, "Отработать ошибки"),
        corrections.length ? reportElement("ul", { class: "report-corrections" }, corrections.map(({ title, href }) =>
          reportElement("li", {}, reportElement("a", { href }, title)))) : reportElement("p", { class: "secondary" }, "Пока нет ошибок для отработки."))));
  return section;
}
