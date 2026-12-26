import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS } from '../src/data.js';
import { suggestDialogue, startDialogue, currentLine, pickResponse, advanceDialogue, dialogueResult } from '../src/dialogue.js';

const reverse = options => [...options].reverse();
function answer(session, score) {
  session.revealed = true;
  const choices = session.choices[session.history.length];
  assert.ok(pickResponse(session, choices.findIndex(o => o.score === score)));
  assert.equal(session.pending.model.score, 2);
  assert.ok(advanceDialogue(session));
}

test('each response counts once, only after continuing, and survives display toggles', () => {
  const session = startDialogue(SCENARIOS[0], reverse);
  assert.equal(advanceDialogue(session), false);
  session.revealed = true;
  assert.equal(pickResponse(session, 9), false);
  assert.ok(pickResponse(session, 0));
  assert.equal(pickResponse(session, 1), false);
  assert.equal(session.history.length, 0);
  session.translated = session.oral = true;
  assert.equal(currentLine(session), session.turns[0].npcOral);
  assert.equal(session.pending.choice, session.turns[0].options.at(-1));
  assert.ok(advanceDialogue(session));
  assert.equal(currentLine(session), session.turns[1].npcOral);
  assert.equal(dialogueResult(session), null);
  const next = startDialogue(SCENARIOS[1], reverse);
  assert.equal(next.translated, false);
  assert.equal(next.oral, false);
});

test('targeted retries preserve the full score and never award daily credit', () => {
  const session = startDialogue(SCENARIOS[0], reverse);
  for (const score of [0, 2, 1]) answer(session, score);
  const result = dialogueResult(session);
  assert.equal(result.percent, 50);
  assert.equal(result.credit, true);
  assert.deepEqual(result.missed, [session.turns[0], session.turns[2]]);
  assert.equal(pickResponse(session, 0), false);
  const review = startDialogue(session.scenario, reverse, result.missed);
  answer(review, 2);
  answer(review, 2);
  assert.deepEqual(dialogueResult(review), { score: 4, total: 4, percent: 100, missed: [], credit: false });
  assert.equal(dialogueResult(session).percent, 50);
});

test('all dialogues have one best reply per turn and work with reordered options', () => {
  for (const scenario of SCENARIOS) {
    const session = startDialogue(scenario, reverse);
    for (const turn of scenario.turns) {
      assert.deepEqual(turn.options.map(o => o.score).sort(), [0, 1, 2]);
      assert.equal(currentLine(session), turn.npcFr);
      answer(session, 2);
    }
    assert.equal(dialogueResult(session).percent, 100);
    assert.equal(currentLine(session), undefined);
  }
});

test('dialogues span all six months, balance positions and translate all replies', () => {
  assert.equal(new Set(SCENARIOS.map(sc => sc.id)).size, SCENARIOS.length);
  const counts = [0, 0, 0];
  for (let month = 1; month <= 6; month++) {
    const scenes = SCENARIOS.filter(sc => sc.month === month);
    assert.ok(scenes.length);
    for (const scene of scenes) {
      assert.match(scene.id, /^[a-z0-9_-]{1,60}$/);
      if (month >= 4) assert.ok(scene.turns.length >= 3);
      for (const turn of scene.turns) {
        const i = turn.options.findIndex(o => o.score === 2);
        counts[i]++;
        assert.ok(turn.npcEs && turn.npcEs !== turn.npcFr);
        for (const option of turn.options) {
          assert.ok(option.es?.trim() && option.fr !== option.es);
          assert.doesNotMatch(option.fr + option.feedback, /[¿¡]/);
        }
      }
    }
  }
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, counts.join('/'));
});

test('oral response comes first and the draft is scoped to its own turn', () => {
  const session = startDialogue(SCENARIOS.at(-1), reverse);
  session.draft = '  Je vous appelle au sujet de la fuite.  ';
  assert.equal(pickResponse(session, 0), false);
  answer(session, 1);
  assert.equal(session.history[0].draft, 'Je vous appelle au sujet de la fuite.');
  assert.equal(session.draft, '');
  assert.equal(session.revealed, false);
});

test('daily dialogue prioritizes new material and revisits weaker earlier scores', () => {
  const scores = Object.fromEntries(SCENARIOS.map(sc => [sc.id, 100]));
  scores.amis = 33;
  delete scores.fuite;
  assert.equal(suggestDialogue(SCENARIOS, 6, 153, scores).id, 'fuite');
  scores.fuite = 83;
  assert.equal(suggestDialogue(SCENARIOS, 6, 153, scores).id, 'amis');
  assert.equal(suggestDialogue(SCENARIOS, 6, 154, scores).id, 'fuite');
  for (let day = 1; day <= 180; day++) {
    const month = Math.ceil(day / 30);
    const sc = suggestDialogue(SCENARIOS, month, day, scores);
    assert.ok(sc.month <= month);
    assert.equal(suggestDialogue(SCENARIOS, month, day, {}).month, month);
  }
});
