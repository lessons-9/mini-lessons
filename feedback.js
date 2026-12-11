import { chineseGlossedText } from "./chinese-glosses.js?v=20";
import { glossedExample } from "./glosses.js?v=20";

export function clozeTemplate({ prompt, cue }) {
  return [prompt, cue].find(value => /_{2,}/u.test(value ?? ""));
}

export function exerciseSolutions(exercise, language) {
  const chinese = language === "chinese";
  if (exercise.kind === "order") {
    return exercise.answer.map((parts, index) =>
      (index === 0 && exercise.solution) || parts.join(chinese ? "" : " "));
  }
  const template = clozeTemplate(exercise);
  const answers = Array.isArray(exercise.answer) ? exercise.answer : [exercise.answer];
  if (!template) return answers;
  const blank = chinese ? /\s*_{2,}\s*/u : /_{2,}/u;
  return answers.map(answer => template.replace(blank, () => answer));
}

export function solutionText(text, language) {
  if (language === "chinese" && /\p{Script=Han}/u.test(text)) return chineseGlossedText(text);
  if (language === "english" && !/[а-яё]/iu.test(text)) return glossedExample(text);
  return text;
}

export function solutionPattern({ patterns }, solution) {
  const pattern = patterns?.find(parts => parts.flatMap(([, ...tokens]) => tokens).join(" ") === solution);
  if (!pattern) return null;

  const diagram = document.createElement("div");
  diagram.className = "answer-pattern";
  for (const language of ["en", "ru"]) {
    const row = document.createElement("p");
    row.lang = language;
    for (const [label, ...tokens] of pattern) {
      if (row.childNodes.length) row.append(" ");
      const part = document.createElement("span");
      part.className = "pattern-part";
      part.append(language === "en" ? glossedExample(tokens.join(" ")) : label);
      row.append(part);
    }
    if (language === "en") row.lastElementChild.append(".");
    diagram.append(row);
  }
  return diagram;
}
