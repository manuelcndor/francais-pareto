import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDictation } from '../src/dictation.js';
import { LISTENING_STORIES } from '../src/data.js';

test('dictation: all story lines accept case, straight apostrophes and decomposed accents', () => {
  for (const story of LISTENING_STORIES) {
    for (const { fr } of story.lines) {
      const typed = fr.toUpperCase().normalize('NFD').replaceAll('’', "'");
      assert.equal(checkDictation(fr, typed).kind, 'correct', fr);
      assert.equal(checkDictation(fr, '').kind, 'empty');
    }
  }
});

test('dictation: accent feedback is distinct from wrong, missing and extra words', () => {
  const check = typed => checkDictation('Ça va, Jean-Paul ?', typed);
  assert.deepEqual(check('ca va jean paul'), { kind: 'accent', position: 1 });
  assert.equal(check('ça va jean paul').kind, 'correct');
  assert.equal(check('Ça va ?').kind, 'incomplete');
  assert.equal(check('Ça va Jean-Paul alors').kind, 'extra');
  assert.deepEqual(check('Ça va Jean-Pierre'), { kind: 'word', position: 4 });
  assert.equal(check('!?').kind, 'empty');
});
