import test from 'node:test';
import assert from 'node:assert/strict';
import { createTake, measureRhythm } from '../src/recording.js';

function fixture() {
  const events = [];
  const stream = { getTracks: () => [{ stop: () => events.push('release') }] };
  const env = {
    navigator: { mediaDevices: { async getUserMedia(constraints) {
      assert.deepEqual(constraints, { audio: true, video: false });
      return stream;
    } } },
    MediaRecorder: class {
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        queueMicrotask(() => {
          this.ondataavailable({ data: new Blob(['audio']) });
          this.onstop();
        });
      }
    }
  };
  const take = createTake({
    onStart: () => events.push('start'),
    onClip: blob => events.push(blob.size),
    onError: message => events.push(message)
  }, env);
  return { take, env, events };
}

test('local recording releases the microphone before presenting the clip', async () => {
  const { take, events } = fixture();
  await take.start();
  take.stop();
  await Promise.resolve();
  assert.deepEqual(events, ['start', 'release', 5]);
});

test('closing while permission is pending or while recording discards late audio', async () => {
  for (const early of [true, false]) {
    const { take, events } = fixture();
    const pending = take.start();
    if (!early) await pending;
    take.cancel();
    await pending;
    assert.deepEqual(events, early ? ['release'] : ['start', 'release']);
  }
});

test('permission refusal and codec failure do not retain audio tracks', async () => {
  const denied = fixture();
  denied.env.navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('', 'NotAllowedError'); };
  await denied.take.start();
  assert.match(denied.events[0], /refusé/);
  const unsupported = fixture();
  unsupported.env.MediaRecorder = class { constructor() { throw new Error(); } };
  await unsupported.take.start();
  assert.equal(unsupported.events[0], 'release');
  assert.match(unsupported.events[1], /indisponible/);
});

test('local analysis ignores silence at the edges, counts long internal gaps and rejects low signals', () => {
  const audio = new Float32Array(4000);
  assert.equal(measureRhythm(audio, 1000), null);
  audio.fill(0.001);
  assert.equal(measureRhythm(audio, 1000), null);
  audio.fill(0.2, 500, 1000).fill(0.2, 1600, 2400).fill(0.3, 2600, 3000);
  const { seconds, pauses, bars } = measureRhythm(audio, 1000);
  assert.equal(seconds, 2.5);
  assert.equal(pauses, 1);
  assert.ok(bars.length <= 60 && Math.max(...bars) === 100);
});
