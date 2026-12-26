import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeGuestWithCloudState, confirmedSnapshot, parseActivitiesArray } from '../src/sync.js';

test('guest uploads wait for server confirmation, including empty collections', () => {
  for (const fromCache of [false, true]) {
    for (const hasPendingWrites of [false, true]) {
      assert.equal(confirmedSnapshot({ metadata: { fromCache, hasPendingWrites } }), !fromCache && !hasPendingWrites);
    }
  }
  const guest = { srs: { c1: { reps: 1 } }, currentDay: 12, practice: { 12: { cards: ['c1'] } } };
  const first = mergeGuestWithCloudState(guest, { activities: [] });
  assert.deepEqual(first.dirtySrsIds, []);
  assert.equal(first.profileChanged, false);
  const second = mergeGuestWithCloudState(first.mergedState, { profile: null, srs: {} });
  assert.deepEqual(second.dirtySrsIds, ['c1']);
  assert.equal(second.profileChanged, true);
  assert.deepEqual(second.mergedState.practice, guest.practice);
  assert.equal(second.mergedState.currentDay, 12);
});

test('dated SRS lapses beat stale mastery in either direction and keep local lapse counts', () => {
  const old = { reps: 6, mastered: true, dueTs: 9000 };
  const retry = { reps: 0, mastered: false, dueTs: 2000, updatedAt: '2026-02-01T00:00:00Z' };
  const result = mergeGuestWithCloudState(
    { srs: { c1: { ...old, lapses: 2 }, c2: retry } },
    { srs: { c1: retry, c2: old } }
  );
  assert.deepEqual(result.mergedState.srs, { c1: { ...retry, lapses: 2 }, c2: retry });
  assert.deepEqual(result.dirtySrsIds, ['c2']);
});

test('profile timestamp survives separate snapshots and activities retain the best scores', () => {
  const profile = { updatedAt: '2026-05-03T03:25:00Z', currentDay: 120, daysLeft: 90 };
  const guest = { completedListening: { rl1: 100, rl2: 0 }, dictations: { rl1: { index: 2 } } };
  const first = mergeGuestWithCloudState(guest, { profile });
  const logs = [
    { activityType: 'listening', itemId: 'rl1', completed: true, score: 66 },
    { activityType: 'listening', itemId: 'rl2', completed: true, score: 100 },
    { activityType: 'daily_task', itemId: '366_srs', completed: true },
    { activityType: 'daily_task', itemId: '8_srs', completed: true }
  ];
  assert.deepEqual(Object.keys(parseActivitiesArray(logs).completedDays), ['8']);
  const { mergedState, dirtyActivities } = mergeGuestWithCloudState(first.mergedState, { activities: logs });
  assert.equal(mergedState.updatedAt, profile.updatedAt);
  assert.equal(mergedState.currentDay, 90);
  assert.deepEqual(mergedState.completedListening, { rl1: 100, rl2: 100 });
  assert.deepEqual(mergedState.dictations, guest.dictations);
  assert.deepEqual(dirtyActivities.map(a => a.itemId), ['rl1']);
});

test('blocked storage does not prevent audio initialization or in-memory voice settings', async () => {
  globalThis.window = { get localStorage() { throw new Error('blocked'); } };
  try {
    const audio = await import('../src/audio.js');
    assert.equal(audio.isGeminiTtsActive(), false);
    assert.equal(audio.saveGeminiConfig({ voice: 'Kore' }).voice, 'Kore');
    audio.clearGeminiKey();
  } finally {
    delete globalThis.window;
  }
});
