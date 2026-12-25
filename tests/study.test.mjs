import test from 'node:test';
import assert from 'node:assert/strict';
import { LISTENING_STORIES } from '../src/data.js';
import { suggestStory, isQuizComplete, computeNextSchedule, getCurrentPhase, retriesFor, formatScheduleLabel } from '../src/study.js';

test('SRS: labels match deadlines, mastery requires two recalls, intervals are capped', () => {
  for (const [grade, days] of [[2, 1], [3, 1], [4, 3]]) {
    const first = computeNextSchedule(null, grade, 0);
    assert.equal(first.dueTs, days * 86400000);
    assert.equal(first.mastered, false);
    assert.equal(formatScheduleLabel(first, grade), days === 1 ? '1 jour' : '3 jours');
    const second = computeNextSchedule(Object.freeze(first), 3, first.dueTs);
    assert.equal(second.mastered, true);
    assert.equal(second.interval, 3);
    const mature = { ...second, interval: 90 };
    assert.equal(computeNextSchedule(mature, grade).interval, [0, 0, 45, 60, 90][grade]);
  }
  assert.throws(() => computeNextSchedule(null, 0), RangeError);
});

test('SRS: a lapse waits two minutes even after cloud sync without a lapse counter', () => {
  const cards = [{ id: 'c1', cat: 'oral' }, { id: 'c2', cat: 'oral' }];
  const retry = computeNextSchedule({ mastered: true, reps: 4, ease: 1.3 }, 1, 100);
  assert.equal(retry.mastered, false);
  assert.equal(retry.ease, 1.3);
  assert.equal(retry.lapses, 1);
  assert.equal(formatScheduleLabel(retry, 1), '2 min');
  for (const c1 of [retry, { reps: 0, dueTs: retry.dueTs }]) {
    const srs = { c1, c2: { reps: 0, dueTs: 0 } };
    assert.deepEqual(retriesFor(cards, srs, 'all', 120099), { ready: [], next: 120100 });
    assert.deepEqual(retriesFor(cards, srs, 'oral', 120100).ready, [cards[0]]);
    assert.deepEqual(retriesFor(cards, srs, 'verbos', 120100).ready, []);
    srs.c1 = computeNextSchedule(c1, 3, 120100);
    assert.deepEqual(retriesFor(cards, srs, 'all', 120101).ready, []);
  }
});

test('course: all 180 days, invalid dates and shortened horizons', () => {
  for (let day = 1; day <= 180; day++) assert.equal(getCurrentPhase(day).month, Math.ceil(day / 30));
  assert.equal(getCurrentPhase(NaN, 180).month, 1);
  for (const total of [3, 4, 5, 6, 90, 365]) {
    assert.equal(getCurrentPhase(1, total).month, 1);
    assert.equal(getCurrentPhase(total, total).month, 6);
  }
});

test('listening: a blank, partial or invalid quiz cannot complete the daily task', () => {
  const story = LISTENING_STORIES[0];
  for (const answers of [undefined, {}, [0, 1], [1, 0, 3], [0, -1, 1]]) {
    assert.equal(isQuizComplete(story, answers), false);
  }
  assert.equal(isQuizComplete(story, [0, 0, 0]), true);
});

test('months 4–6: balanced quizzes, replay evidence', () => {
  for (const month of [4, 5, 6]) {
    const story = LISTENING_STORIES.find(s => s.month === month);
    assert.ok(story.challenge);
    assert.deepEqual(story.questions.map(q => q.ans).sort(), [0, 1, 2]);
    for (const q of story.questions) assert.ok(story.lines[q.line]?.es);
  }
});

test('daily listening: start at the current level and revisit weak quizzes without jumping ahead', () => {
  for (let month = 1; month <= 6; month++) {
    assert.equal(suggestStory(LISTENING_STORIES, month, {}).month, month);
  }
  const scores = Object.fromEntries(LISTENING_STORIES.slice(0, 7).map(st => [st.id, 100]));
  scores.rl3 = 33;
  assert.equal(suggestStory(LISTENING_STORIES, 4, scores).id, 'rl3');
  scores.rl7 = 0;
  assert.equal(suggestStory(LISTENING_STORIES, 4, scores).id, 'rl7');
});
