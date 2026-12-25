import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyPlan, dayPractice, registerPractice, newCardAllowance } from '../src/study.js';

test('daily targets count distinct successes and survive reloads and day navigation', () => {
  const log = {};
  for (const [group, goal] of [['cards', 5], ['exercises', 4]]) {
    for (let i = 0; i < goal; i++) {
      assert.equal(registerPractice(log, 3, group, 'id' + i), i + 1);
      assert.equal(registerPractice(log, 3, group, 'id' + i), i + 1);
    }
    assert.equal(dayPractice(JSON.parse(JSON.stringify(log)), 3)[group].length, goal);
    assert.equal(dayPractice(log, 4)[group].length, 0);
  }
  assert.deepEqual(dayPractice(undefined, 1), { cards: [], exercises: [], introduced: [] });
});

test('new cards: grade one uses a slot but does not count as recall', () => {
  const log = {};
  const n = registerPractice(log, 1, 'introduced', 'c1');
  assert.equal(dayPractice(log, 1).cards.length, 0);
  assert.equal(newCardAllowance(3, n), 4);
  assert.equal(newCardAllowance(15, 12), 0);
  assert.equal(newCardAllowance(3, 5, 10), 10);
  assert.equal(newCardAllowance(3, 20), 0);
});

test('routine budgets every minute, skips completed steps and ends at zero', () => {
  for (let minutes = 15; minutes <= 120; minutes++) {
    const start = dailyPlan(minutes);
    assert.equal(start.next, 'listening');
    assert.equal(start.remaining, minutes);
    assert.ok(Object.values(start.durations).every(n => n > 0));
    const partial = dailyPlan(minutes, { listening: true, builder: true });
    assert.equal(partial.next, 'srs');
    assert.equal(partial.remaining, start.durations.srs + start.durations.mission);
    const end = dailyPlan(minutes, { listening: true, builder: true, mission: true, srs: true });
    assert.equal(end.done, 4);
    assert.equal(end.remaining, 0);
    assert.equal(end.next, undefined);
  }
});
