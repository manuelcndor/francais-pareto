export const TAKE_SECONDS = 20;

// One short take. Discard late permissions and queued recorder events after teardown.
export function createTake({ onStart, onClip, onError }, env = window) {
  let stream, recorder, limit;
  let closed = false;
  const chunks = [];

  function release() {
    clearTimeout(limit);
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
  }
  function cancel() {
    closed = true;
    release();
    if (recorder?.state === 'recording') recorder.stop();
    chunks.length = 0;
  }
  function fail(error) {
    if (closed) return;
    cancel();
    onError(error?.name === 'NotAllowedError'
      ? 'Accès au micro refusé. Autorise le micro dans ton navigateur, puis réessaie.'
      : 'Micro indisponible. Vérifie le branchement et ferme les autres applications qui l’utilisent.');
  }
  function stop() {
    if (closed) return;
    if (!recorder) return cancel();
    if (recorder.state === 'recording') recorder.stop();
    release();
  }
  async function start() {
    try {
      stream = await env.navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (closed) return release();
      recorder = new env.MediaRecorder(stream);
      recorder.ondataavailable = e => {
        if (!closed && e.data.size) chunks.push(e.data);
      };
      recorder.onerror = e => fail(e.error);
      recorder.onstop = () => {
        if (closed) return;
        closed = true;
        release();
        if (!chunks.length) return onError('Aucun son enregistré. Réessaie en parlant un peu plus longtemps.');
        onClip(new Blob(chunks, { type: recorder.mimeType || chunks[0].type }));
      };
      recorder.start();
      limit = setTimeout(stop, TAKE_SECONDS * 1000);
      onStart();
    } catch (error) {
      fail(error);
    }
  }
  return { start, stop, cancel };
}

// Approximate acoustic pauses in a quiet room. Neither a phoneme nor a fluency score.
export function measureRhythm(samples, sampleRate) {
  const step = Math.max(1, Math.round(sampleRate / 50));
  const levels = [];
  for (let start = 0; start < samples.length; start += step) {
    let sum = 0;
    const end = Math.min(samples.length, start + step);
    for (let i = start; i < end; i++) sum += samples[i] ** 2;
    levels.push(Math.sqrt(sum / (end - start)));
  }
  const peak = Math.max(0, ...levels);
  const threshold = Math.max(0.006, peak * 0.08);
  const active = levels.flatMap((level, i) => level > threshold ? [i] : []);
  if (active.length < 8) return null;
  const pauses = active.filter((frame, i) => i && frame - active[i - 1] > 30).length;
  const seconds = (active.at(-1) - active[0] + 1) / 50;
  const bars = [];
  const width = Math.ceil(levels.length / 60);
  for (let i = 0; i < levels.length; i += width) {
    bars.push(Math.round(100 * Math.max(...levels.slice(i, i + width)) / peak));
  }
  return { seconds, pauses, bars };
}

export async function clipRhythm(blob) {
  const decoder = new OfflineAudioContext(1, 1, 16000);
  const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
  return measureRhythm(audio.getChannelData(0), audio.sampleRate);
}
