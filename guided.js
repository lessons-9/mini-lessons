import { chinese } from "./chinese.js?v=12";
import { english } from "./english.js?v=12";
import { extraPractice } from "./teaching.js?v=12";
import { chinesePlan, chineseMix } from "./chinese-plan.js?v=12";
import { englishPlan } from "./english-plan.js?v=12";
import { audioLessons } from "./audio-lessons.js?v=12";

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
const chineseTopics = chineseOrder.map(id => guidedTopic(
  chinese.topics.find(topic => topic.id === id), chinesePlan[id], extraPractice[id]
));
const finalChinese = {
  id: "review", title: "Смешанная практика", intro: "Задания на разные темы", exercises: [],
};
const audioTopic = ({ topic, group }) => guidedTopic(topic, [group]);
const englishTopics = english.topics.map(topic => guidedTopic(topic, englishPlan[topic.id], [], topic.id === "review"));

export const courses = {
  chinese: { ...chinese, topics: [...chineseTopics, audioTopic(audioLessons.chinese), guidedTopic(finalChinese, [chineseMix], [], true)] },
  english: { ...english, topics: englishTopics.flatMap(topic => topic.mixed ? [audioTopic(audioLessons.english), topic] : [topic]) },
};
