function reportElement(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.flat().filter(child => child != null));
  return node;
}

function solutionsFor(exercise) {
  if (exercise.kind === "order") return exercise.answer.map(parts => parts.join(" "));
  return Array.isArray(exercise.answer) ? exercise.answer : [exercise.answer];
}

function statusFor(answer) {
  return answer.correct ? "верно" : "ошибка";
}

export function prepareReport(course, profile) {
  const counts = { total: 0, answered: 0, firstTry: 0, correct: 0, revealed: 0 };
  const topics = course.topics.map(topic => {
    counts.total += topic.exercises.length;
    const entries = topic.exercises.flatMap((exercise, index) => {
      const attempt = profile.attempts?.[`${course.id}/${topic.id}/${index}`];
      const answers = Array.isArray(attempt?.answers) ? attempt.answers.filter(answer => typeof answer?.text === "string" && answer.text.trim()) : [];
      const revealed = attempt?.revealed === true;
      const hintUsed = attempt?.hintUsed === true;
      const solved = answers.some(answer => answer.correct === true);
      if (!answers.length && !revealed) return [];
      if (answers.length) counts.answered += 1;
      if (answers[0]?.correct === true) counts.firstTry += 1;
      if (solved) counts.correct += 1;
      if (revealed) counts.revealed += 1;
      return [{ index: index + 1, exercise, answers, revealed, hintUsed, solutions: solved || revealed ? solutionsFor(exercise) : [] }];
    });
    return { title: topic.title, entries };
  }).filter(topic => topic.entries.length);

  const name = (profile.name ?? "").trim().replace(/\s+/gu, " ").slice(0, 80);
  const summary = [
    ["Заданий с ответом", `${counts.answered} из ${counts.total}`],
    ["Верно с первой попытки", String(counts.firstTry)],
    ["В итоге верно", String(counts.correct)],
    ["Ответ показан", String(counts.revealed)],
  ];
  return { name, course: course.name, counts, summary, topics };
}

function reportEntryText(entry) {
  const instruction = [entry.exercise.prompt, entry.exercise.cue].filter(Boolean).join(" ");
  const answers = entry.answers.map((answer, index) => `Попытка ${index + 1}: ${answer.text} (${statusFor(answer)})`);
  const response = answers.length ? answers.join("\n") : "Ответ не введён.";
  const hint = entry.revealed ? "\nПравильный ответ был показан." : "";
  return [
    `${entry.index}. ${instruction}`,
    response + hint,
    entry.hintUsed ? "Подсказка открывалась." : "",
    entry.solutions.length ? `Принимается: ${entry.solutions.join(" / ")}` : "Задание ещё не закончено.",
    entry.solutions.length ? entry.exercise.feedback : "",
  ].filter(Boolean).join("\n");
}

export function reportText(report) {
  const heading = [report.course, `Имя: ${report.name || "не указано"}`, ...report.summary.map(([label, count]) => `${label}: ${count}`)].join("\n");
  const sections = report.topics.map(topic => [topic.title, ...topic.entries.map(reportEntryText)].join("\n\n"));
  return [heading, ...sections].join("\n\n");
}

function reportTopic(topic) {
  return reportElement("details", { class: "report-topic" },
    reportElement("summary", {}, topic.title),
    reportElement("ol", { class: "report-entries" }, topic.entries.map(entry =>
      reportElement("li", { value: entry.index },
        reportElement("strong", {}, entry.exercise.prompt),
        entry.exercise.cue ? reportElement("p", { class: "secondary" }, entry.exercise.cue) : null,
        entry.answers.length ? reportElement("ul", { class: "report-attempts" }, entry.answers.map(answer =>
          reportElement("li", {}, answer.text, reportElement("span", { class: "secondary" }, ` (${statusFor(answer)})`)))) : null,
        entry.revealed ? reportElement("p", { class: "secondary" }, "Правильный ответ был показан.") : null,
        entry.hintUsed ? reportElement("p", { class: "secondary" }, "Подсказка открывалась.") : null,
        entry.solutions.length ? reportElement("p", {}, "Принимается: ", entry.solutions.join(" / ")) : reportElement("p", { class: "secondary" }, "Задание ещё не закончено."),
        entry.solutions.length ? reportElement("p", { class: "secondary" }, entry.exercise.feedback) : null))));
}

function downloadReport(report, courseId) {
  const file = reportFile(report, courseId);
  const url = URL.createObjectURL(file);
  const link = reportElement("a", { href: url, download: file.name, hidden: "" });
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function reportFile(report, courseId) {
  return new File(["\uFEFF", reportText(report)], `uroki-${courseId}.txt`, { type: "text/plain" });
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

function sendButton(url, report, courseId, status) {
  const button = reportElement("button", { class: "btn primary", type: "button", ...(!report.name ? { disabled: "" } : {}) }, "Отправить результат");
  if (!url) {
    button.addEventListener("click", async () => {
      const data = { files: [reportFile(report, courseId)] };
      if (navigator.share && navigator.canShare?.(data)) {
        try {
          await navigator.share(data);
          status.textContent = "Проверь, что отчёт отправлен в выбранном приложении.";
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }
      downloadReport(report, courseId);
      status.textContent = "Отчёт скачан. Прикрепи его в сообщении преподавателю.";
    });
    return button;
  }
  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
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
        body: JSON.stringify({ name: report.name, subject: `Уроки: ${report.course}`, message: reportText(report) }),
      });
      if (!response.ok) throw new Error(`Formspree HTTP ${response.status}`);
      status.textContent = "Результат отправлен.";
    } catch {
      status.textContent = "Не удалось подтвердить отправку. Попробуй ещё раз или скачай отчёт.";
      button.disabled = false;
    } finally {
      window.clearTimeout(timeout);
    }
  });
  return button;
}

export function createReportView({ course, profile, endpoint, restart }) {
  const report = prepareReport(course, profile);
  const section = reportElement("section", { class: "contents report" });
  if (!report.topics.length) {
    section.append(reportElement("p", {}, "Здесь появятся результаты после проверки первого ответа."));
    if (restart) section.append(restart);
    return section;
  }

  const url = destination(endpoint);
  const status = reportElement("p", { class: "secondary report-status", role: "status" },
    !report.name ? "Впиши имя, чтобы отправить результат." : url ? "Преподаватель получит имя и результаты этого урока." : "");
  const download = reportElement("button", { class: "btn", type: "button" }, "Скачать отчёт");
  download.addEventListener("click", () => downloadReport(report, course.id));
  section.append(
    reportElement("dl", { class: "report-stats" }, report.summary.map(([label, count]) =>
      reportElement("div", {}, reportElement("dt", {}, label), reportElement("dd", {}, count)))),
    reportElement("div", { class: "action-row report-actions" }, restart, download, sendButton(url, report, course.id, status)),
    status,
    reportElement("div", { class: "report-topics" }, report.topics.map(reportTopic)));
  return section;
}
