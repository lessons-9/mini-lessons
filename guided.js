import { chinese } from "./chinese.js";
import { english } from "./english.js";
import { extraPractice } from "./teaching.js";
import { chinesePlan, chineseMix } from "./chinese-plan.js";
import { englishPlan } from "./english-plan.js";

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
  return { ...topic, exercises, hints, steps, groupCount: groups.length, mixed };
}

const chineseOrder = ["basics", "locations", "everyday", "actions", "weekdays", "time", "cafe"];
const chineseTopics = chineseOrder.map(id => guidedTopic(
  chinese.topics.find(topic => topic.id === id), chinesePlan[id], extraPractice[id]
));
const finalChinese = {
  id: "review", title: "Смешанная практика", intro: "Задания на разные темы", exercises: [],
};

export const courses = {
  chinese: { ...chinese, topics: [...chineseTopics, guidedTopic(finalChinese, [chineseMix], [], true)] },
  english: { ...english, topics: english.topics.map(topic => guidedTopic(topic, englishPlan[topic.id], [], topic.id === "review")) },
};
