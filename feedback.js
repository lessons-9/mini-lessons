import { chineseGlossedText } from "./chinese-glosses.js?v=16";
import { glossedExample } from "./glosses.js?v=15";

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
