import { chinese } from "./chinese.js?v=17";
import { english } from "./english.js?v=30";
import { extraPractice } from "./teaching.js?v=12";
import { chinesePlan, chineseMix, flagPractice } from "./chinese-plan.js?v=23";
import { englishPlan } from "./english-plan.js?v=20";
import { audioLessons, topicSpeaking } from "./audio-lessons.js?v=13";
import { chineseEarlyAudio } from "./chinese-early-audio.js";
import { chineseIntegratedAudio } from "./chinese-integrated-audio.js?v=25";
import { englishIntegratedAudio } from "./english-integrated-audio.js?v=25";

function guidedTopic(topic, groups, extras = [], mixed = false) {
  const exercises = [...topic.exercises, ...extras];
  const hints = {};
  const steps = groups.flatMap((group, groupIndex) => {
    const drills = group.drills.map((drill, index) => {
      const exerciseIndex = typeof drill === "number" ? drill : exercises.push(drill) - 1;
      hints[exerciseIndex] = group.hints[index];
      return { kind: "exercise", exerciseIndex, group, groupIndex, index };
    });
    return [{ kind: "rule", group, groupIndex }, ...drills];
  });
  const flow = steps.flatMap((step, legacyIndex) => {
    if (step.kind === "exercise") return { ...step, legacyIndex, id: `exercise-${step.exerciseIndex}` };
    const words = (step.group.words || []).map((label, index) => {
      const word = topic.words?.find(entry => entry[0] === label);
      return word && !step.group.hideWordCards?.includes(label)
        ? { ...step, kind: "word", word, legacyIndex, id: `word-${step.groupIndex}-${index}` } : null;
    }).filter(Boolean);
    const rule = { ...step, legacyIndex, id: `rule-${step.groupIndex}` };
    if (step.group.skipRule && words.length) return words;
    return step.group.beforeWords ? [...words, rule] : [rule, ...words];
  });
  return { ...topic, exercises, hints, steps, flow, mixed };
}

const chineseOrder = ["basics", "locations", "everyday", "actions", "weekdays", "time", "cafe"];
function speakingSeries({ topic, group }) {
  return {
    title: "Говорим",
    rule: "Сначала повтори с текстом и на слух. Затем прочитай новую фразу и переведи ещё одну самостоятельно.",
    drills: group.drills.slice(2).map(index => topic.exercises[index]),
    hints: group.hints.slice(2),
  };
}

function listeningTopic({ topic, group }) {
  return guidedTopic(
    { ...topic, title: "Аудирование", exercises: topic.exercises.slice(0, 4), archivedSteps: ["exercise-2", "exercise-3"] },
    [{ title: "Аудирование", rule: "Послушай каждую фразу и выбери ответ.", drills: [0, 1], hints: group.hints.slice(0, 2) }],
  );
}

function addOralExercises(topic, exercises = []) {
  if (!exercises.length) return topic;
  const firstIndex = topic.exercises.length;
  const group = { drills: exercises };
  const oral = exercises.map((exercise, index) => {
    const exerciseIndex = firstIndex + index;
    return {
      kind: "exercise", exerciseIndex, index, group, groupIndex: topic.steps.at(-1).groupIndex + 1,
      legacyIndex: topic.steps.length + index, id: `exercise-${exerciseIndex}`,
    };
  });
  return {
    ...topic,
    exercises: [...topic.exercises, ...exercises],
    steps: [...topic.steps, ...oral],
    flow: [...topic.flow, ...oral],
    hints: { ...topic.hints, ...Object.fromEntries(oral.map((step, index) => [step.exerciseIndex, exercises[index].hint])) },
    firstOralStep: oral[0].id,
    completeStep: "done-with-oral",
  };
}

const chineseMedia = { ...chineseEarlyAudio, ...topicSpeaking.chinese, weekdays: speakingSeries(audioLessons.chinese) };
const englishSpeaking = { ...topicSpeaking.english, basics: speakingSeries(audioLessons.english) };
const chineseTopics = chineseOrder.map(id => addOralExercises(guidedTopic(
  chinese.topics.find(topic => topic.id === id),
  chineseMedia[id] ? [...chinesePlan[id], chineseMedia[id]] : chinesePlan[id],
  extraPractice[id],
), chineseIntegratedAudio[id]));
const finalChinese = {
  id: "review", title: "Смешанная практика", intro: "Задания на разные темы", exercises: [],
};
const chineseFlags = addOralExercises(guidedTopic(
  { id: "flags", title: flagPractice.title, exercises: [], optional: true },
  [flagPractice],
), chineseIntegratedAudio.flags);
const chineseReview = addOralExercises(guidedTopic(finalChinese, [chineseMix], [], true), chineseIntegratedAudio.review);
const englishTopics = english.topics.map(topic => {
  const plan = englishPlan[topic.id];
  const speech = englishSpeaking[topic.id];
  return addOralExercises(guidedTopic(topic, speech ? [...plan, speech] : plan, [], topic.id === "review"), englishIntegratedAudio[topic.id]);
});

export const courses = {
  chinese: { ...chinese, topics: [...chineseTopics, chineseFlags, chineseReview], archivedTopics: [listeningTopic(audioLessons.chinese)] },
  english: { ...english, topics: englishTopics, archivedTopics: [listeningTopic(audioLessons.english)] },
};
