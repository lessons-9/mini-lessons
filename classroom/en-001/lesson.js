import { sections, extras, captions } from "./content.js";
import { glossary } from "./glossary.js";

const $ = selector => document.querySelector(selector);
const dialog = $("dialog");
const slide = $("#slide");
const popup = $("#popup");
const key = "classroom.en-001.step";
const artUrl = name => "./art/" + name + ".webp?v=2";
const all = [...sections, ...extras];
const index = new Map();
for (const section of all) {
  section.steps.forEach((card, i) => {
    const id = section.id + (i ? "-" + (i + 1) : "");
    index.set(id, { section, card, i, id });
  });
}
const mainRoute = [...index.values()].filter(s => !extras.includes(s.section));
const scripts = [...index.values()].filter(s => s.card.script && mainRoute.includes(s));
let current;
let saved;
try { saved = index.get(localStorage.getItem(key)); } catch {}
let returnStep = mainRoute[0];
let token;

function el(tag, className = "", ...parts) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...parts.filter(part => part != null));
  return node;
}

function icon(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "#" + id);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}

function button(text, fn, className = "") {
  const b = el("button", className, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function hideWord() {
  $("#translation").hidden = true;
  token?.setAttribute("aria-expanded", "false");
  token = null;
}

function translate(target, meaning) {
  const same = target === token;
  hideWord();
  if (same) return;
  token = target;
  target.setAttribute("aria-expanded", "true");
  const box = $("#translation");
  (dialog.open ? dialog : document.body).append(box);
  box.hidden = false;
  box.textContent = meaning;
  const r = target.getBoundingClientRect();
  const x = Math.min(innerWidth - box.offsetWidth - 10, Math.max(10, r.left + (r.width - box.offsetWidth) / 2));
  box.style.left = x + "px";
  box.style.top = (r.top >= box.offsetHeight + 14 ? r.top - box.offsetHeight - 8 : r.bottom + 8) + "px";
}

function rich(tag, value, cls = "") {
  const node = el(tag, cls);
  if (!/[а-яё]/i.test(value)) node.lang = "en";
  for (const word of value.split(/([A-Za-z]+(?:[’'][A-Za-z]+)*)/g)) {
    const translation = glossary[word.toLowerCase().replaceAll("’", "'")];
    if (!translation || typeof translation !== "string") {
      node.append(word);
      continue;
    }
    const b = button(word, () => translate(b, translation), "word");
    b.setAttribute("aria-expanded", "false");
    b.lang = "en";
    node.append(b);
  }
  return node;
}

function openPanel(heading, cls = "") {
  hideWord();
  dialog.className = cls;
  $("#popup-title").textContent = heading;
  popup.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#dismiss").focus({preventScroll: true});
}

function disclosure(title, content) {
  return el("details", "", el("summary", "", title), rich("p", content, "detail"));
}

function scriptsPanel() {
  openPanel("EN-L01 · Тексты для чтения", "scripts");
  popup.append(el("p", "muted", "Откройте на своём телефоне. Прочитайте каждый текст дважды. В игре шепните его только третьему участнику по списку ролей."));
  for (const { card, section } of scripts) {
    popup.append(disclosure("Часть " + section.part + " · " + card.label, card.script));
  }
  popup.append(el("p", "muted", "Для запасных билетов читайте те же тексты по номерам раундов."));
}

function tipsPanel() {
  const { card, section, i } = current;
  openPanel("Учителю");
  popup.append(el("p", "time", section.name + " · около " + section.minutes + " мин на этап"),
    el("p", "", "Задание " + (i + 1) + " из " + section.steps.length + ". " + card.tip));
  if (card.script) popup.append(disclosure("Текст для чтения · скройте экран", card.script));
  popup.append(disclosure("Ответ или пример", card.answer));
  popup.append(el("h3", "", "Перед занятием"),
    el("p", "muted", "Три тетради. Дайте детям номера 1, 2, 3. Сравниваем только вымышленных героев. Нажмите на подчёркнутое слово для перевода, на рисунок для увеличения."),
    el("p", "muted", "Часть 1 — около 37 минут. Часть 2 — около 45. В «Этапах» есть дополнительные раунды. Стрелки клавиатуры переключают задания."));
  const link = el("a", "script-link", "Тексты для чтения с телефона ↗");
  link.href = "#scripts";
  link.target = "_blank";
  link.rel = "noopener";
  popup.append(link);
}

function showPlan() {
  openPanel("Этапы", "plan");
  popup.append(el("p", "time", "EN-L01 · Характер и степени сравнения"));
  for (const [label, group] of [
    ["Часть 1 · -er и -est", sections.filter(s => s.part === 1)],
    ["Часть 2 · more и the most", sections.filter(s => s.part === 2)],
    ["Запасные раунды", extras],
  ]) {
    popup.append(el("h3", "", label));
    group.forEach(section => {
      const row = button(section.name, () => go(index.get(section.id)), "jump");
      row.append(el("small", "", extras.includes(section) ? "Часть " + section.part : section.steps.length + " " + (section.steps.length === 1 ? "шаг" : section.steps.length < 5 ? "шага" : "шагов")));
      if (current.section === section) row.setAttribute("aria-current", "step");
      popup.append(row);
    });
  }
}

function showArt(art) {
  openPanel("Лесная ярмарка", "zoom");
  const img = el("img");
  img.alt = captions[art];
  img.src = artUrl(art);
  popup.append(img);
}

function picture(card) {
  const img = el("img");
  img.src = artUrl(card.art);
  img.alt = captions[card.art];
  img.fetchPriority = "high";
  const expand = button(img, () => showArt(card.art), "expand");
  if (["hero", "generous"].includes(card.art)) expand.classList.add("zoom-left");
  expand.setAttribute("aria-label", "Увеличить. " + img.alt);
  expand.append(el("span", "", icon("zoom")));
  const figure = el("figure", "", expand);
  if (card.names) figure.append(el("figcaption", "", ...["Pip", "Kit", "Bo"].map(name => el("span", name, name))));
  return figure;
}

function checkAnswer(box, text, success) {
  box.className = "feedback " + (success ? "ok" : "retry");
  box.replaceChildren(success ? icon("check") : icon("repeat"), rich("span", text));
  box.scrollIntoView({ block: "nearest" });
}

function feedback() {
  const node = el("div", "feedback");
  node.setAttribute("role", "status");
  return node;
}

function choose(card, panel) {
  const row = el("div", card.pictures ? "pictures" : "options");
  const status = feedback();
  const buttons = (card.pictures || card.options).map(option => {
    let label = option;
    if (card.pictures) {
      label = el("img");
      label.src = artUrl(option);
      label.alt = captions[option];
    }
    const b = button(label, () => {
      const ok = option === card.correct;
      buttons.forEach(other => other.classList.remove("wrong", "right"));
      b.classList.add(ok ? "right" : "wrong");
      if (ok) buttons.forEach(other => { other.disabled = true; });
      const prompt = card.script ? "Послушайте ещё раз." : card.secrets ? "Сверьте обе подсказки." :
        card.title.includes("than") ? "Сравниваем двоих. Попробуй ещё." :
        card.title.includes("of the three") ? "Выбираем из троих. Что значит «самый»?" : "Посмотри ещё раз.";
      checkAnswer(status, ok ? card.answer : prompt, ok);
    }, "option");
    if (!card.pictures) b.lang = "en";
    return b;
  });
  row.append(...buttons);
  panel.append(row, status);
}

function assemble(card, panel) {
  const result = el("div", "result");
  const bank = el("div", "options");
  const status = feedback();
  const shuffled = card.order.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const n = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[n]] = [shuffled[n], shuffled[i]];
  }
  if (shuffled.join() === card.order.join()) shuffled.reverse();
  for (const word of shuffled) {
    const item = button(word, () => {
      item.disabled = true;
      const used = button(word, () => {
        used.remove();
        item.disabled = false;
        status.replaceChildren();
        item.focus({preventScroll: true});
      }, "piece");
      used.lang = "en";
      result.append(used);
      if (result.childElementCount === shuffled.length) {
        const ok = [...result.children].every((b, i) => b.textContent === card.order[i]);
        checkAnswer(status, ok ? card.answer : "Проверь порядок. Нажми на слово, чтобы вернуть его.", ok);
      }
    }, "piece");
    item.lang = "en";
    bank.append(item);
  }
  panel.append(result, bank, status);
}

function roleList(card) {
  const list = el("div", "roles");
  card.roles.forEach((n, i) => {
    const badge = el("b", "", "№ " + n);
    if (card.secrets?.[i]) {
      const btn = button(badge, () => {
        openPanel("Смотрит только № " + n);
        popup.append(rich("p", card.secrets[i], "clue"),
          button("Скрыть", () => dialog.close(), "primary"));
      }, "secret");
      btn.append(card.jobs[i], el("small", "", "Открыть"));
      list.append(btn);
    } else list.append(el("div", "role", badge, card.jobs[i]));
  });
  return list;
}

function draw({ card, section, i, id }) {
  hideWord();
  const bonus = extras.includes(section);
  const lastBonus = bonus && i === section.steps.length - 1;
  $("#part").textContent = (bonus ? "Запас · " : "") + "Часть " + section.part;
  $("#chapter").textContent = section.name;
  $("#count").textContent = (i + 1) + " из " + section.steps.length;
  $("#progress").replaceChildren(...section.steps.map((_, n) =>
    el("span", n <= i ? "active" : "")));
  const panel = el("div", "task");
  const heading = rich("h1", card.title);
  heading.id = "title";
  heading.tabIndex = -1;
  panel.append(el("div", "mode", icon(card.mode), card.label), heading);
  if (card.text) panel.append(rich("p", card.text, "sample"));
  if (card.instruction) panel.append(rich("p", card.instruction, "instructions"));
  if (card.roles) panel.append(roleList(card));
  if (card.support) panel.append(disclosure("Начало фразы", card.support));
  if (card.options || card.pictures) choose(card, panel);
  if (card.order) assemble(card, panel);
  if (card.reveal) {
    const reveal = button(card.reveal, () => {
      const shown = rich("p", card.answer, "uncovered");
      shown.setAttribute("role", "status");
      reveal.replaceWith(shown);
      shown.scrollIntoView({ block: "nearest" });
    }, "reveal");
    panel.append(reveal);
  }
  if (card.pause || card.end) {
    const extra = extras.find(s => s.part === section.part);
    panel.append(button("Запасной раунд", () => go(index.get(extra.id)), "reveal"));
  }
  if (id === "start") {
    panel.append(el("p", "hint", "Нажми на слово с подчёркиванием для перевода."));
    if (saved && saved !== current && !saved.card.end) {
      const resume = saved.card.pause ? index.get("restart") : saved;
      panel.append(button("Продолжить · " + resume.section.name, () => go(resume), "resume"));
    }
  }
  slide.classList.toggle("paired", Boolean(card.pictures));
  if (card.pictures) slide.replaceChildren(panel);
  else slide.replaceChildren(picture(card), panel);
  $("#prev").disabled = current === mainRoute[0];
  const nextText = lastBonus ? "Вернуться" : card.pause ? "Часть 2" : card.end ? "Сначала" : "Дальше";
  $("#next").replaceChildren(nextText, icon(card.end ? "repeat" : "right"));
  window.scrollTo(0, 0);
  heading.focus({preventScroll: true});
  if (!bonus && !card.end && !card.pause) {
    const soon = mainRoute[mainRoute.indexOf(current) + 1].card.art;
    if (soon && soon !== card.art) {
      const img = new Image();
      img.fetchPriority = "low";
      img.src = artUrl(soon);
    }
  }
}

function go(step, updateUrl = true) {
  if (!step) return;
  if (dialog.open) dialog.close();
  if (extras.includes(step.section) && current && !extras.includes(current.section)) returnStep = current;
  current = step;
  if (updateUrl) history.replaceState(null, "", "#" + step.id);
  if (!extras.includes(step.section) && (step.id !== "start" || updateUrl)) {
    saved = step;
    try { localStorage.setItem(key, step.id); } catch {}
  }
  draw(step);
}

function move(delta) {
  const { section, i } = current;
  if (extras.includes(section)) {
    const next = i + delta;
    go(section.steps[next] ? index.get(section.id + (next ? "-" + (next + 1) : "")) : returnStep);
  } else {
    go(mainRoute[mainRoute.indexOf(current) + delta] || mainRoute[0]);
  }
}

function route() {
  const id = location.hash.slice(1);
  go(index.get(id) || mainRoute[0], false);
  if (id === "scripts") scriptsPanel();
}

$("#plan").onclick = showPlan;
$("#tips").onclick = tipsPanel;
$("#dismiss").onclick = () => dialog.close();
$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
$("#again").onclick = () => draw(current);
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  hideWord();
  document.body.append($("#translation"));
  if (location.hash === "#scripts") history.replaceState(null, "", "#" + current.id);
  popup.replaceChildren();
});
dialog.addEventListener("click", e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
document.addEventListener("click", e => { if (!e.target.closest(".word")) hideWord(); });
document.addEventListener("scroll", hideWord, true);
window.addEventListener("resize", hideWord);
window.addEventListener("hashchange", route);
document.addEventListener("keydown", e => {
  if (e.key === "Escape") hideWord();
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  }
});
route();
