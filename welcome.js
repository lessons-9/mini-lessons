function node(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children.filter(child => child != null));
  return element;
}

function screen(kind, title, art, ...children) {
  return node("section", { class: `flow-screen flow-${kind}`, "aria-labelledby": "flow-title" },
    art, node("h1", { id: "flow-title", tabindex: "-1" }, title), ...children);
}

function mascotArt(mascot) {
  return mascot ? node("img", { class: "flow-hero-art", src: mascot, alt: "", draggable: "false" }) : null;
}

function action(label, href, secondary = false) {
  return node("a", { class: secondary ? "btn flow-secondary" : "btn primary flow-action", href }, label);
}

export function welcomeContent({ course, started, startUrl, continueUrl, topicsUrl, mascot }) {
  const label = started ? "Продолжить урок" : "Начать урок";
  return screen("welcome", course.name, mascotArt(mascot),
    node("div", { class: "flow-actions" },
      action(label, started ? continueUrl : startUrl),
      started ? action("Темы урока", topicsUrl, true) : null));
}

export function introContent({ course, continueUrl, mascot }) {
  return screen("intro", "Повторим важные темы", mascotArt(mascot),
    node("div", { class: "flow-copy" },
      node("p", {}, "Можно остановиться и доделать урок позже. Прогресс сохраняется автоматически."),
      node("p", {}, "Перед уроком впиши имя."),
      node("p", {}, "В заданиях есть подсказки. За ответ без подсказки получишь больше баллов."),
      node("p", {}, course.id === "english"
        ? "Нажми на подчёркнутое слово, чтобы увидеть перевод."
        : "Нажми на подчёркнутое слово, чтобы увидеть его пиньинь и перевод.")),
    node("div", { class: "flow-actions" }, action("Продолжить", continueUrl)));
}

export function nameContent({ name, validateName, onSave, mascot }) {
  const input = node("input", {
    class: "entry", id: "flow-name-input", type: "text", required: "", maxlength: "60", autocomplete: "given-name",
  });
  input.value = name ?? "";
  const error = node("p", { class: "flow-error", role: "alert", hidden: "" }, "Впиши имя или псевдоним.");
  const submit = node("button", { class: "btn primary flow-action", type: "submit" }, "Продолжить");
  const form = node("form", { class: "flow-name-form" },
    node("label", { for: input.id }, "Имя или псевдоним"),
    input,
    error,
    node("div", { class: "flow-actions" }, submit));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const entered = input.value.normalize("NFC").trim().replace(/\s+/gu, " ");
    if (!entered) {
      error.textContent = "Впиши имя или псевдоним.";
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    error.hidden = true;
    input.removeAttribute("aria-invalid");
    input.disabled = submit.disabled = true;
    submit.textContent = "Проверяем имя…";
    try {
      await validateName?.(entered);
      if (form.isConnected) onSave(entered);
    } catch (failure) {
      const message = {
        "name-taken": "Это имя уже занято в классе. Выбери другое.",
        "invalid-name": "Впиши имя или псевдоним.",
        "class-code": "Открой урок по ссылке-приглашению для класса.",
      }[failure.message];
      error.textContent = message || "Не удалось проверить имя. Проверь интернет и попробуй ещё раз.";
      error.hidden = false;
      if (message) input.setAttribute("aria-invalid", "true");
    } finally {
      input.disabled = submit.disabled = false;
      submit.textContent = "Продолжить";
      if (form.isConnected && !error.hidden) input.focus();
    }
  });
  input.addEventListener("input", () => {
    if (input.value.trim()) {
      error.hidden = true;
      input.removeAttribute("aria-invalid");
    }
  });
  return screen("name", "Как тебя зовут?", mascotArt(mascot), form);
}

const stateLabels = {
  current: "Ты здесь",
  done: "Пройдена",
  locked: "Доступна позже",
};

export function topicsContent({ topics, onClick }) {
  const list = node("ul", { class: "flow-topic-list" });
  for (const topic of topics) {
    const stateLabel = stateLabels[topic.state];
    const state = stateLabel ? node("span", { class: "flow-topic-state" }, stateLabel) : null;
    const entry = topic.state === "locked"
      ? node("span", { class: "btn flow-topic", "aria-disabled": "true" }, node("span", {}, topic.title), state)
      : node("a", {
        class: "btn flow-topic", href: topic.href,
        ...(topic.state === "current" ? { "aria-current": "step" } : {}),
      }, node("span", {}, topic.title), state);
    if (onClick && topic.state !== "locked") entry.addEventListener("click", event => onClick(topic, event));
    list.append(node("li", {}, entry));
  }
  return screen("topics", "Темы урока", null, list);
}
