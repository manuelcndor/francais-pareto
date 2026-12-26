import test from 'node:test';
import assert from 'node:assert/strict';
import { loadNotebook, notebookQueue, notebookPrompt, checkTerm } from '../src/notebook.js';
import { computeNextSchedule } from '../src/study.js';

test('notebook restores only known terms and deduplicates case and apostrophes', () => {
  const rows = loadNotebook([null, {term: 'constructor'}, {term: '<b>le</b>'},
    {term: 'Aujourd’hui', meta: { dueTs: -10 }}, {term: "aujourd'hui"}, {term: 'métro'}]);
  assert.deepEqual(rows, [{term: 'Aujourd’hui', meta: null}, {term: 'métro', meta: null}]);
  assert.deepEqual(loadNotebook('bad data'), []);
});

test('notebook switches context on recall, preserves the exact answer and diagnoses accents', () => {
  const first = notebookPrompt({term: 'Aujourd’hui'});
  const second = notebookPrompt({term: 'Aujourd’hui', meta: { reps: 1 }});
  assert.notEqual(first.example.fr, second.example.fr);
  assert.equal(checkTerm(first.answer, ' AUJOURD’HUI '), 'correct');
  assert.equal(checkTerm('métro', 'METRO'), 'accent');
  assert.equal(checkTerm('métro', 'métier'), 'retry');
});

test('revealed answers return in two minutes and remembered terms wait a day', () => {
  const now = 1000;
  const rows = loadNotebook([
    {term: 'métro', meta: computeNextSchedule(null, 3, now)},
    {term: 'demain', meta: computeNextSchedule(null, 1, now)}
  ]);
  assert.deepEqual(notebookQueue(rows, now), {due: [], next: now + 120000});
  assert.deepEqual(notebookQueue(rows, now + 120000), {due: [rows[1]], next: now + 86400000});
});

test('due retries come before new words without changing the next deadline', () => {
  const retry = {term: 'demain', meta: computeNextSchedule(null, 1, 0)};
  const review = {term: 'métro', meta: computeNextSchedule(null, 3, 0)};
  const fresh = {term: 'paris', meta: null};
  const queue = notebookQueue([fresh, review, retry], 120000);
  assert.deepEqual(queue.due, [retry, fresh]);
  assert.equal(queue.next, 86400000);
});
