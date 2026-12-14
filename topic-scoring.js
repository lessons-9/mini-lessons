export const TOPIC_SCORING = "topic-combo";

function reconstructTopic(topic, attemptFor) {
  let combo = 0;
  const awards = {};
  for (const step of topic.flow) {
    if (step.kind !== "exercise") continue;
    const index = step.exerciseIndex;
    const attempt = attemptFor(index);
    if (!attempt || Object.hasOwn(awards, index)) continue;
    const answers = (attempt.answers ?? []).filter(answer => !answer.retry);
    const correct = answers.find(answer => answer.correct);
    if (!correct) {
      if (answers.length || attempt.hintUsed || attempt.revealed) combo = 0;
      continue;
    }

    combo = correct === answers[0] && !(correct.hinted ?? attempt.hintUsed) ? combo + 1 : 0;
    awards[index] = { points: combo + 1, combo };
  }
  const points = Object.values(awards).reduce((sum, award) => sum + award.points, 0);
  return { awards, combo, points };
}

export function migrateTopicScoring(profile, courses) {
  profile.scoring = TOPIC_SCORING;
  profile.combos = {};
  profile.runAwards = {};
  profile.awards = {};
  profile.topicBests = {};

  for (const course of Object.values(courses)) {
    for (const topic of [...course.topics, ...course.archivedTopics]) {
      const key = `${course.id}/${topic.id}`;
      const current = reconstructTopic(topic, index => profile.attempts[`${key}/${index}`]);
      for (const [index, award] of Object.entries(current.awards)) {
        profile.runAwards[`${key}/${index}`] = award;
        profile.awards[`${key}/${index}`] = award.points;
      }

      const past = (profile.topicHistory[key] ?? []).map(run => reconstructTopic(topic, index => run.attempts?.[index]).points);
      const finished = profile.guidedCompleted[key] === true ||
        ["done", topic.completeStep].filter(Boolean).includes(profile.flowPositions[key]);
      const best = Math.max(0, ...past, finished ? current.points : 0);
      if (best) profile.topicBests[key] = best;
      if (current.combo && !finished) profile.combos[key] = current.combo;
    }
  }
}
