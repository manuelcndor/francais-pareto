import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const origin = 'https://parlez.example';
const read = path => readFileSync(new URL('../' + path, import.meta.url));

function worker() {
  const events = {};
  const deleted = [];
  const assets = { '/': 'hash-page', '/app.js': 'hash-bundle' };
  let installed;
  const env = {
    release: 'v2', assets, URL, Response,
    self: {
      location: { origin }, clients: { claim() {} },
      addEventListener(name, fn) { events[name] = fn; }
    },
    Request: class { constructor(path, options) { return new Request(origin + path, options); } },
    caches: {
      async open() { return { addAll: requests => { installed = requests; } }; },
      async keys() { return ['parlez-shell-v1', 'parlez-shell-v2', 'another-app']; },
      async delete(key) { deleted.push(key); },
      async match(path, { cacheName }) { return cacheName + path; }
    },
    async fetch() { throw new Error('offline'); }
  };
  runInNewContext(read('scripts/service-worker.js').toString(), env);
  return {
    env, deleted, installed: () => installed,
    emit(name, request) {
      let pending;
      const set = promise => { pending = promise; };
      events[name]({ request, waitUntil: set, respondWith: set });
      return pending;
    }
  };
}

test('offline installation pins integrity, reloads public assets and only removes older Parlez caches', async () => {
  const sw = worker();
  await sw.emit('install');
  const requests = Array.from(sw.installed());
  assert.deepEqual(requests.map(req => req.integrity), ['hash-page', 'hash-bundle']);
  assert.ok(requests.every(req => req.cache === 'reload'));
  await sw.emit('activate');
  assert.deepEqual(sw.deleted, ['parlez-shell-v1']);
});

test('offline fallback never intercepts account, health, external, non-GET or private asset requests', async () => {
  const sw = worker();
  for (const url of [origin + '/healthz', origin + '/__/auth/handler', 'https://example.org/app.js',
    origin + '/app.js?query=1', 'https://generativelanguage.googleapis.com/v1beta/interactions']) {
    assert.equal(sw.emit('fetch', new Request(url)), undefined);
  }
  assert.equal(sw.emit('fetch', new Request(origin, { method: 'POST' })), undefined);
  assert.equal(await sw.emit('fetch', new Request(origin + '/index.html')), 'parlez-shell-v2/');
  assert.equal(await sw.emit('fetch', new Request(origin + '/app.js')), 'parlez-shell-v2/app.js');
  sw.env.fetch = async () => 'new-release';
  assert.equal(await sw.emit('fetch', new Request(origin + '/app.js')), 'new-release');
});

test('French install manifest uses local icons of the declared dimensions', () => {
  const manifest = JSON.parse(read('public/manifest.webmanifest'));
  assert.equal(manifest.lang, 'fr');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(manifest.icons.map(icon => icon.sizes), ['192x192', '512x512']);
  for (const icon of manifest.icons) {
    const png = read('public' + icon.src);
    assert.equal(png.readUInt32BE(0), 0x89504e47);
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
  }
});

test('offline voice selection ignores remote voices without losing the user preference', async () => {
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true });
  globalThis.window = { speechSynthesis: { getVoices: () => [
    { lang: 'fr-FR', name: 'Online', localService: false },
    { lang: 'fr-FR', name: 'Local', localService: true },
    { lang: 'es-ES', name: 'Otra', localService: true }
  ] } };
  try {
    const audio = await import('../src/audio.js');
    const offline = audio.detectBrowserFrenchVoices('Online');
    assert.equal(offline.current.name, 'Local');
    assert.equal(offline.voices.length, 1);
    navigator.onLine = true;
    assert.equal(audio.detectBrowserFrenchVoices().current.name, 'Online');
  } finally {
    delete globalThis.window;
    if (navigatorDescriptor) Object.defineProperty(globalThis, 'navigator', navigatorDescriptor);
    else delete globalThis.navigator;
  }
});
