import test from 'node:test';
import assert from 'node:assert/strict';
import { articulationCue, compareSpeech, listenOnce, recognitionMessage } from '../src/pronunciation.js';
import { LISTENING_STORIES, SCENARIOS } from '../src/data.js';

test('spoken French, apostrophes and timetable notation align without losing vowel contrasts', () => {
  for (const [a, b] of [
    ['Chuis là, t’es où ?', 'Je suis là tu es où'],
    ['J’viens de voir ton message.', 'je viens de voir ton message'],
    ["S'il vous plaît", 'S’il vous plait !'],
    ['Le train de 14h20, voie C.', 'le train de quatorze heures vingt voix C'],
    ['À 19h30', 'a 19:30'],
    ['TGV numéro 6215', 'TGV numéro six mille deux cent quinze']
  ]) assert.deepEqual(compareSpeech(a, b).changes, [], a);
  for (const [a, b] of [['tu', 'tout'], ['dessus', 'dessous'], ['fée', 'fait']]) {
    assert.equal(compareSpeech(a, b).hits, 0);
  }
});

test('omissions, insertions and substitutions stay localized, including repeated words', () => {
  const diff = compareSpeech('Tu peux me rappeler demain matin', 'tu veux rappeler demain matin merci');
  assert.equal(diff.hits, 4);
  assert.equal(diff.total, 6);
  assert.equal(diff.changes.length, 3);
  assert.equal(diff.changes.at(-1).heard, 'merci');
  assert.equal(diff.changes.at(-1).target, '');
  assert.deepEqual(compareSpeech('Très très bien', 'très bien').changes, [{index: 0, target: 'très', heard: ''}]);
  assert.equal(compareSpeech('Un café noir', 'un cahier noir').phrase, 'un café noir');
  assert.equal(compareSpeech('Bonjour', '...'), null);
});

test('every reading and dialogue model aligns with itself', () => {
  const models = [...LISTENING_STORIES.flatMap(story => story.lines.map(l => l.fr)),
    ...SCENARIOS.flatMap(scene => scene.turns.map(t => t.options.find(o => o.score === 2).fr))];
  assert.ok(models.length >= 73);
  for (const model of models) {
    const result = compareSpeech(model, model);
    assert.equal(result.hits, result.total);
    assert.deepEqual(result.changes, []);
  }
});

test('recognition uses French, resolves only once and ignores late results after cancellation', () => {
  let engine;
  class Mock {
    start() { engine = this; this.onstart(); }
    abort() { this.onend(); }
  }
  const events = [];
  const hooks = { ready: () => events.push('ready'), finish: (text, code) => events.push(text || code) };
  const result = { results: [{ isFinal: true, 0: { transcript: 'Merci' } }] };
  const cancel = listenOnce(Mock, hooks);
  assert.equal(engine.lang, 'fr-FR');
  cancel();
  engine.onresult(result);
  listenOnce(Mock, hooks);
  engine.onresult(result);
  engine.onerror({error: 'network'});
  assert.deepEqual(events, ['ready', 'ready', 'Merci']);
});

test('refusal, missing speech and network failures return actionable French feedback', () => {
  for (const error of ['not-allowed', 'network', 'no-speech']) {
    let feedback;
    class Mock {
      start() { this.onerror({ error }); }
      abort() {}
    }
    listenOnce(Mock, { finish: (text, code) => { feedback = recognitionMessage(code); } });
    assert.match(feedback, /refusé|connexion|Aucune parole/);
  }
});

test('practice cues distinguish French vowels and fall back to phrasing', () => {
  assert.match(articulationCue('Tu viens ?'), /« u »/);
  assert.match(articulationCue('Vous venez ?'), /« ou »/);
  assert.match(articulationCue('Le train'), /matin/);
  assert.match(articulationCue('Bonjour !'), /« on »/);
  assert.match(articulationCue('Ça marche !'), /groupes/);
});
