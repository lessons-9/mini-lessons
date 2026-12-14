import { loadRecording, speakingAssignment } from "./recordings.js?v=13";
import { exerciseSolutions } from "./feedback.js?v=20";
import { classCode, classCodeInput, cloudReady, saveClassCode, uploadReport } from "./cloud.js?v=34";
import { TOPIC_SCORING } from "./topic-scoring.js?v=33";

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

export function prepareReport(course, profile, { points = 0, bestCombo = 0, recordingKey, topicPoints, topicDuration } = {}) {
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
    const durationMs = topicDuration?.(topic);
    return { id: topic.id, title: topic.title, points: topicPoints?.(topic) ?? 0,
      ...(Number.isSafeInteger(durationMs) && durationMs > 0 ? { durationMs } : {}), entries };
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
      const sourceType = blob.type.split(";")[0].toLowerCase();
      const type = {
        "audio/x-m4a": "audio/mp4", "audio/m4a": "audio/mp4", "audio/mp3": "audio/mpeg",
        "audio/x-flac": "audio/flac", "audio/opus": "audio/ogg", "audio/wave": "audio/wav",
      }[sourceType] || sourceType || "audio/webm";
      const extension = {
        "audio/webm": "webm", "video/webm": "webm", "audio/mp4": "m4a", "video/mp4": "m4a",
        "audio/ogg": "ogg", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/aac": "aac", "audio/flac": "flac",
      }[type] || "webm";
      files.set(entry.audio, new File([blob], `voice-${index + 1}.${extension}`, { type }));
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

const maxReportAudioBytes = 10 * 1024 * 1024;

function encodeRecording(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result.split(",", 2)[1]));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

async function submission(report, course, runId, files) {
  const sources = [...files.entries()].sort(([, left], [, right]) => left.name.localeCompare(right.name));
  if (sources.length > 20 || sources.reduce((sum, [, file]) => sum + file.size, 0) > maxReportAudioBytes) {
    throw new Error("recording-limit");
  }
  const recordings = await Promise.all(sources.map(async ([, file], index) => ({
    index, name: file.name, type: file.type.split(";")[0] || "audio/webm", data: await encodeRecording(file),
  })));
  const audioIndices = new Map(sources.map(([key], index) => [key, index]));
  const topics = report.topics.map(topic => ({
    ...topic,
    entries: topic.entries.map(({ audio, exercise, ...entry }) => ({
      ...entry,
      audioIndex: audioIndices.get(audio),
      exercise: { prompt: exercise.prompt, cue: exercise.cue, model: exercise.model,
        feedback: exercise.feedback, breakdown: exercise.readingBreakdown || exercise.breakdown },
      solutions: entry.spoken ? [] : exerciseSolutions(exercise, course),
    })),
  }));
  const payload = { course, name: report.name, points: report.points, report: { ...report, topics }, recordings };
  const fingerprint = new TextEncoder().encode(JSON.stringify([runId, course, topics[0].id]));
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", fingerprint)).slice(0, 16);
  hash[6] = (hash[6] & 15) | 64;
  hash[8] = (hash[8] & 63) | 128;
  const hex = [...hash].map(byte => byte.toString(16).padStart(2, "0")).join("");
  return { ...payload, id: [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-") };
}

function topicSubmissions(options, topics) {
  const { course, profile, topicScore, topicRun } = options;
  return topics.flatMap(topic => {
    const report = prepareReport({ ...course, topics: [topic] }, profile, { ...options, ...topicScore(topic) });
    if (!report.name || !report.topics[0].entries.length) return [];
    return [{ report: { ...report, scope: "topic", scoring: TOPIC_SCORING }, getRunId: () => topicRun(topic) }];
  });
}

function sendButton(submissions, course, status, { label = "Отправить результат", style = "primary" } = {}) {
  const button = reportElement("button", { class: `btn ${style}`, type: "button", disabled: "" }, label);
  if (!submissions.length) return button;
  if (!cloudReady) {
    status.textContent = "Отправка преподавателю пока не подключена.";
    return button;
  }

  const field = classCodeInput();
  const codeEntry = reportElement("label", { class: "report-class-code" }, "Код класса", field);
  codeEntry.hidden = Boolean(classCode());
  const form = reportElement("form", { class: "report-send" }, codeEntry, button);
  button.type = "submit";
  button.disabled = false;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    field.disabled = true;
    status.textContent = "Отправляем результат…";
    try {
      const code = field.value.trim();
      const attempts = submissions.map(({ report, getRunId }) => ({ report, runId: getRunId() }));
      let missingAudio = false;
      for (const { report, runId } of attempts) {
        const files = await reportRecordings(report);
        const payload = await submission(report, course, runId, files);
        await uploadReport({ code, ...payload });
        missingAudio ||= report.topics[0].entries.some(entry => entry.spoken && !files.has(entry.audio));
      }
      saveClassCode(code);
      codeEntry.hidden = true;
      status.textContent = missingAudio
        ? "Результат отправлен. Некоторые записи на этом устройстве недоступны."
        : "Результат отправлен преподавателю.";
      return;
    } catch (error) {
      if (error.message === "class-code") {
        codeEntry.hidden = false;
        field.disabled = false;
        field.focus();
        status.textContent = "Код класса не подошёл. Проверь его и попробуй снова.";
      } else if (error.message === "name-taken") {
        status.replaceChildren("Это имя уже занято на другом устройстве. ",
          reportElement("a", { href: `#${course}/name` }, "Выбрать другое имя"));
      } else {
        status.textContent = error.message === "recording-limit"
          ? "Аудиозаписи этой попытки превышают лимит 10 МБ. Ответы сохранены на этом устройстве."
          : "Не удалось подтвердить отправку. Попробуй ещё раз.";
      }
      button.disabled = false;
    } finally {
      field.disabled = false;
    }
  });
  return form;
}

export function createTopicSend(options, topic) {
  const { course, profile } = options;
  const status = reportElement("p", { class: "secondary report-status", role: "status" });
  const action = profile.name
    ? sendButton(topicSubmissions(options, [topic]), course.id, status,
      { label: "Отправить результаты", style: "flow-secondary" })
    : reportElement("a", { class: "btn flow-secondary", href: `#${course.id}/name` }, "Впиши имя, чтобы отправить результаты");
  return reportElement("div", { class: "topic-report-send" }, action, status);
}

export function createReportView(options) {
  const { course, profile, restart, corrections = [], mascot, topicComplete } = options;
  const report = prepareReport(course, profile, options);
  const recordings = reportRecordings(report);
  const submissions = topicSubmissions(options, course.topics.filter(topicComplete));
  const hasAnswers = report.topics.some(topic => topic.entries.length);
  const section = reportElement("section", { class: "contents report" });
  const status = reportElement("p", { class: "secondary report-status", role: "status" },
    hasAnswers && !report.name ? "Впиши имя, чтобы отправить результат."
      : hasAnswers && !submissions.length ? "Заверши тему, чтобы отправить результат." : "");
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
    reportElement("div", { class: "action-row report-actions" }, sendButton(submissions, course.id, status), restart),
    status,
    reportElement("div", { class: "report-groups" },
      answersGroup,
      reportElement("details", { class: "report-group" }, reportElement("summary", {}, "Отработать ошибки"),
        corrections.length ? reportElement("ul", { class: "report-corrections" }, corrections.map(({ title, href }) =>
          reportElement("li", {}, reportElement("a", { href }, title)))) : reportElement("p", { class: "secondary" }, "Пока нет ошибок для отработки."))));
  return section;
}
