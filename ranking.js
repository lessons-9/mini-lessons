import { classCode, classCodeInput, cloudReady, onlineRanking, ownsClassName, saveClassCode } from "./cloud.js?v=34";

const rankingCourses = [
  ["english", "English", "en"],
  ["chinese", "中文", "zh"],
];
const rankingCourseIds = new Set(rankingCourses.map(([id]) => id));
const rankingNames = new Intl.Collator("ru", { sensitivity: "base", numeric: true });

function rankElement(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

export function scoreFor(profile, courseId) {
  let score = 0;
  for (const [key, award] of Object.entries(profile?.awards ?? {})) {
    const [course, topic, exercise, extra] = key.split("/");
    if (extra !== undefined || !rankingCourseIds.has(course) || !topic || !/^\d+$/.test(exercise ?? "")) continue;
    if (courseId !== undefined && courseId !== course) continue;
    if (Number.isSafeInteger(award) && award > 0) score += award;
  }
  return score;
}

function collectRanking(profiles) {
  return Object.values(profiles).flatMap(candidate => {
    if (typeof candidate?.name !== "string" || !candidate.name.trim()) return [];
    const scores = Object.fromEntries(rankingCourses.map(([id]) => [id, scoreFor(candidate, id)]));
    const total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    return [{ candidate, name: candidate.name.trim(), scores, total }];
  }).sort((left, right) => (
    right.total - left.total
    || rankingNames.compare(left.name, right.name)
    || left.name.localeCompare(right.name, "ru")
  ));
}

function pointsText(score) {
  const last = score % 10;
  const tens = score % 100;
  const word = tens >= 11 && tens <= 14 ? "баллов" : last === 1 ? "балл" : last >= 2 && last <= 4 ? "балла" : "баллов";
  return `${score} ${word}`;
}

export function createRankingView({ profiles, profile }) {
  if (cloudReady) return createClassRanking(profile);
  const rankings = collectRanking(profiles);
  const view = rankElement("div", { class: "contents ranking" },
    rankElement("p", { class: "secondary ranking-scope" }, "Рейтинг на этом устройстве."),
    rankElement("p", { class: "ranking-rules" }, "Правильные ответы с первой попытки без подсказки дают 2, 3, 4 балла и дальше по одному дополнительному баллу за каждый ответ подряд."));

  if (!rankings.length) {
    view.append(rankElement("p", { class: "ranking-empty" }, "Впиши имя вверху, чтобы появиться в рейтинге."));
    return view;
  }

  view.append(rankingList(rankings, profile));
  return view;
}

function rankingList(rankings, profile) {
  let position = 0;
  let previousScore = null;
  const list = rankElement("ol", { class: "ranking-list", role: "list", "aria-label": "Участники по общему количеству баллов" });
  for (const [index, row] of rankings.entries()) {
    if (row.total !== previousScore) position = index + 1;
    previousScore = row.total;
    const isCurrent = row.candidate ? row.candidate === profile
      : ownsClassName(profile.name) && row.name.trim().toLocaleLowerCase("ru") === profile.name.trim().toLocaleLowerCase("ru");
    const place = rankElement("span", { class: "ranking-place", "aria-label": `Место ${position}` }, String(position));
    const name = rankElement("strong", { class: "ranking-name" }, row.name);
    if (isCurrent) name.append(rankElement("span", { class: "secondary ranking-self" }, " (ты)"));
    const breakdown = rankElement("div", { class: "ranking-breakdown secondary" },
      ...rankingCourses.map(([id, label, lang]) => rankElement("span", { lang }, `${label}: ${row.scores[id]}`)));
    const rowNode = rankElement("li", {
      class: "ranking-row",
      ...(isCurrent ? { "data-current": "true" } : {}),
    }, place, rankElement("div", { class: "ranking-person" }, name, breakdown),
    rankElement("strong", { class: "ranking-score" }, pointsText(row.total)));
    list.append(rowNode);
  }
  return list;
}

function createClassRanking(profile) {
  const field = classCodeInput();
  const button = rankElement("button", { class: "btn primary", type: "submit" }, "Открыть рейтинг");
  const form = rankElement("form", { class: "ranking-code-form" },
    rankElement("label", { class: "report-class-code" }, "Код класса", field), button);
  form.hidden = Boolean(classCode());
  const status = rankElement("p", { class: "secondary", role: "status" });
  const results = rankElement("div", {});
  const view = rankElement("div", { class: "contents ranking" },
    rankElement("p", { class: "secondary ranking-scope" }, "Лучшие баллы за каждую тему складываются."),
    form, status, results);

  async function load(code) {
    button.disabled = true;
    field.disabled = true;
    status.textContent = "Загружаем рейтинг…";
    results.replaceChildren();
    try {
      const entries = await onlineRanking(code);
      saveClassCode(code);
      form.hidden = true;
      const rows = entries.map(({ name, english, chinese, total }) => ({ name, scores: { english, chinese }, total }));
      if (rows.length) results.append(rankingList(rows, profile));
      status.textContent = rows.length ? "" : "Пока никто не отправил результат.";
    } catch (error) {
      form.hidden = false;
      status.textContent = error.message === "class-code"
        ? "Код класса не подошёл."
        : "Рейтинг сейчас недоступен. Попробуй ещё раз.";
    } finally {
      button.disabled = false;
      field.disabled = false;
    }
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!button.disabled) void load(field.value.trim());
  });
  if (classCode()) void load(classCode());
  return view;
}
