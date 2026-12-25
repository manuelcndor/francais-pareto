// ============================================================================
// DUAL FRENCH AUDIO ENGINE
// 1. Browser Web Speech API (free, instant, prefers neural/natural fr-FR voices)
// 2. Gemini 3.8 Flash TTS via Google AI Studio Interactions API (optional,
//    studio-grade Parisian French using the user's own browser-local API key)
// ============================================================================

const STORAGE_KEY = 'parlez_gemini_tts_v1';
const GEMINI_TTS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_FETCH_TIMEOUT_MS = 15000;

export const GEMINI_TTS_MODELS = [
  { id: 'gemini-3.8-flash-lite-tts', label: 'Gemini 3.8 Flash Lite TTS (rapide)' },
  { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS (qualité studio)' }
];

export const GEMINI_TTS_VOICES = [
  { id: 'Aoede', label: 'Aoede · naturelle et fluide (F)' },
  { id: 'Sulafat', label: 'Sulafat · chaleureuse et claire (F)' },
  { id: 'Kore', label: 'Kore · nette et posée (F)' },
  { id: 'Puck', label: 'Puck · expressive et vive (M)' },
  { id: 'Charon', label: 'Charon · calme et informative (M)' },
  { id: 'Achird', label: 'Achird · proche et amicale (M)' }
];

const synthSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
const isDesktopChromium =
  typeof navigator !== 'undefined' &&
  /Chrome|Chromium|Edg/i.test(navigator.userAgent || '') &&
  !/Mobile|Android/i.test(navigator.userAgent || '');

let frVoices = [];
let selectedBrowserVoice = null;
let preferredBrowserVoiceName = '';

let activeAudioEl = null;
let activeUtterance = null;
let activeAbortCtrl = null;
let activePrefetchCtrl = null;
let activeCancelResolve = null;
let activeSpeechHeartbeat = null;
let activeSpeechTimeout = null;
let activePlaybackToken = 0;
let audioPaused = false;
let currentPlaybackRate = 1.0;

// In-memory LRU audio blob cache (key -> objectURL) so replays & speed changes cost 0 API calls
const audioCache = new Map();
const inFlightFetches = new Map();
const MAX_CACHE_ITEMS = 120;

let geminiConfig = loadGeminiConfig();
let statusListener = null;
let voicesListener = null;

function loadGeminiConfig() {
  const defaults = {
    enabled: false,
    apiKey: '',
    model: 'gemini-3.8-flash-lite-tts',
    voice: 'Aoede'
  };
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed.enabled && parsed.apiKey),
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      model: GEMINI_TTS_MODELS.some((m) => m.id === parsed.model) ? parsed.model : defaults.model,
      voice: GEMINI_TTS_VOICES.some((v) => v.id === parsed.voice) ? parsed.voice : defaults.voice
    };
  } catch {
    return defaults;
  }
}

export function getGeminiConfig() {
  return { ...geminiConfig };
}

export function isGeminiTtsActive() {
  return Boolean(geminiConfig.enabled && geminiConfig.apiKey);
}

export function saveGeminiConfig(patch) {
  geminiConfig = {
    ...geminiConfig,
    ...patch
  };
  geminiConfig.apiKey = (geminiConfig.apiKey || '').trim();
  if (!geminiConfig.apiKey) geminiConfig.enabled = false;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(geminiConfig));
    } catch {}
  }
  notifyStatus({ state: 'idle', message: '' });
  return getGeminiConfig();
}

export function clearGeminiKey() {
  geminiConfig.apiKey = '';
  geminiConfig.enabled = false;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }
  notifyStatus({ state: 'idle', message: '' });
}

export function onAudioStatusChange(fn) {
  statusListener = fn;
}

export function onBrowserVoicesChange(fn) {
  voicesListener = fn;
}

function notifyStatus(info) {
  if (typeof statusListener === 'function') {
    try {
      statusListener(info);
    } catch {}
  }
}

// ============================================================================
// BROWSER VOICE RANKING (PREFERS NEURAL / NATURAL FR-FR VOICES)
// ============================================================================
function scoreBrowserVoice(v) {
  const name = (v.name || '').toLowerCase();
  const lang = (v.lang || '').toLowerCase();
  let score = 0;
  if (lang === 'fr-fr') score += 40;
  else if (lang.startsWith('fr')) score += 15;
  if (/natural|neural|online/i.test(name)) score += 60;
  if (/denise|henri|vivienne|remy|eloise|brigitte|alain/i.test(name)) score += 45;
  if (/google français|google french/i.test(name)) score += 35;
  if (/thomas|am[ée]lie|audrey|aur[ée]lie/i.test(name)) score += 25;
  if (/espeak|compact/i.test(name)) score -= 30;
  return score;
}

export function detectBrowserFrenchVoices(preferredName) {
  if (typeof preferredName === 'string') {
    preferredBrowserVoiceName = preferredName;
  }
  if (!synthSupported) return { voices: [], current: null };

  const all = window.speechSynthesis.getVoices() || [];
  frVoices = all
    .filter((v) => v.lang && v.lang.toLowerCase().startsWith('fr'))
    .sort((a, b) => scoreBrowserVoice(b) - scoreBrowserVoice(a));

  selectedBrowserVoice =
    (preferredBrowserVoiceName && frVoices.find((v) => v.name === preferredBrowserVoiceName)) ||
    frVoices[0] ||
    null;

  if (typeof voicesListener === 'function') {
    try {
      voicesListener({ voices: frVoices, current: selectedBrowserVoice });
    } catch {}
  }
  return { voices: frVoices, current: selectedBrowserVoice };
}

export function setBrowserVoiceByName(name) {
  preferredBrowserVoiceName = name || '';
  selectedBrowserVoice = frVoices.find((v) => v.name === preferredBrowserVoiceName) || frVoices[0] || null;
  return selectedBrowserVoice;
}

export function getBrowserVoicesState() {
  return { voices: frVoices, current: selectedBrowserVoice, supported: synthSupported };
}

if (synthSupported) {
  detectBrowserFrenchVoices('');
  if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
    window.speechSynthesis.onvoiceschanged = () => detectBrowserFrenchVoices(preferredBrowserVoiceName);
  }
}

// ============================================================================
// PLAYBACK CONTROLS: STOP, PAUSE, RESUME, LIVE RATE
// ============================================================================
function clearSpeechTimers() {
  if (activeSpeechHeartbeat) {
    clearInterval(activeSpeechHeartbeat);
    activeSpeechHeartbeat = null;
  }
  if (activeSpeechTimeout) {
    clearTimeout(activeSpeechTimeout);
    activeSpeechTimeout = null;
  }
}

export function stopAllAudio() {
  activePlaybackToken += 1;
  audioPaused = false;
  clearSpeechTimers();

  if (activeAbortCtrl) {
    try {
      activeAbortCtrl.abort();
    } catch {}
    activeAbortCtrl = null;
  }

  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.src = '';
    } catch {}
    activeAudioEl = null;
  }

  activeUtterance = null;

  if (synthSupported) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }

  if (activeCancelResolve) {
    const cancelFn = activeCancelResolve;
    activeCancelResolve = null;
    try {
      cancelFn();
    } catch {}
  }

  notifyStatus({ state: 'idle', message: '' });
}

export function setActivePlaybackRate(rate) {
  const numeric = Number(rate);
  if (!Number.isFinite(numeric)) return false;
  const clamped = Math.max(0.55, Math.min(1.5, numeric));
  currentPlaybackRate = clamped;

  if (activeAudioEl) {
    try {
      activeAudioEl.playbackRate = Math.max(0.6, Math.min(1.5, clamped));
      activeAudioEl.preservesPitch = true;
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function pauseAudio() {
  if (audioPaused) return true;
  if (activeAudioEl && !activeAudioEl.paused) {
    try {
      activeAudioEl.pause();
      audioPaused = true;
      notifyStatus({ state: 'paused', message: `En pause · ${geminiConfig.voice}` });
      return true;
    } catch {
      return false;
    }
  }
  if (synthSupported && activeUtterance && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    try {
      window.speechSynthesis.pause();
      audioPaused = true;
      notifyStatus({ state: 'paused', message: 'Audio en pause' });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function resumeAudio() {
  if (!audioPaused) return false;
  if (activeAudioEl) {
    try {
      audioPaused = false;
      const p = activeAudioEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      notifyStatus({ state: 'playing', message: `Voix IA · ${geminiConfig.voice}` });
      return true;
    } catch {
      return false;
    }
  }
  if (synthSupported && activeUtterance) {
    try {
      audioPaused = false;
      window.speechSynthesis.resume();
      notifyStatus({ state: 'playing', message: '' });
      return true;
    } catch {
      return false;
    }
  }
  audioPaused = false;
  return false;
}

export function isAudioPaused() {
  return Boolean(audioPaused && (activeAudioEl || activeUtterance));
}

// ============================================================================
// GEMINI 3.8 FLASH TTS FETCH + IN-FLIGHT DEDUP + PREFETCH + WAV BLOB CACHE
// ============================================================================
function base64ToBlobUrl(b64, mimeType) {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function extractAudioFromInteractionResponse(data) {
  if (!data || typeof data !== 'object') return null;

  // Interactions API unary format: steps[] -> model_output -> content[] with type === 'audio'
  const buckets = [];
  if (Array.isArray(data.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i -= 1) {
      const st = data.steps[i];
      if (st && Array.isArray(st.content)) buckets.push(st.content);
    }
  }
  if (Array.isArray(data.outputs)) {
    buckets.push(data.outputs);
  }
  if (Array.isArray(data.output)) {
    buckets.push(data.output);
  }

  for (const list of buckets) {
    for (const item of list) {
      if (item && item.type === 'audio' && item.data) {
        return { data: item.data, mimeType: item.mime_type || item.mimeType || 'audio/wav' };
      }
    }
  }
  return null;
}

function getCacheKey(text) {
  return `${geminiConfig.model}|${geminiConfig.voice}|${text}`;
}

function evictOldestCacheEntryIfNeeded() {
  if (audioCache.size < MAX_CACHE_ITEMS) return;
  const currentSrc = activeAudioEl ? activeAudioEl.src : '';
  for (const [key, url] of audioCache.entries()) {
    if (url && url === currentSrc) continue;
    audioCache.delete(key);
    try {
      URL.revokeObjectURL(url);
    } catch {}
    return;
  }
}

function createAbortError() {
  const err = new Error('Playback aborted');
  err.name = 'AbortError';
  return err;
}

function startGeminiNetworkFetch(text, cacheKey, model, voice, apiKey) {
  const style =
    'natural Parisian French native speaker, warm conversational everyday tone, clear articulation';
  const ctrl = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    try {
      ctrl.abort();
    } catch {}
  }, GEMINI_FETCH_TIMEOUT_MS);

  const payload = {
    model,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style
              }
            ]
          }
        ]
      }
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice }]
    }
  };

  const entry = {
    ctrl,
    consumers: 0,
    promise: null
  };

  entry.promise = (async () => {
    try {
      const res = await fetch(GEMINI_TTS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });

      if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
          const errJson = await res.json();
          detail = errJson?.error?.message || detail;
        } catch {}
        const err = new Error(detail);
        err.status = res.status;
        throw err;
      }

      const json = await res.json();
      const audioPart = extractAudioFromInteractionResponse(json);
      if (!audioPart || !audioPart.data) {
        throw new Error('La réponse de Gemini TTS ne contient aucun audio.');
      }

      const url = base64ToBlobUrl(audioPart.data, audioPart.mimeType);
      evictOldestCacheEntryIfNeeded();
      audioCache.set(cacheKey, url);
      return url;
    } catch (err) {
      if (timedOut) {
        const timeoutErr = new Error('Délai dépassé lors de la connexion à Gemini TTS.');
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      throw err;
    } finally {
      clearTimeout(timer);
      if (inFlightFetches.get(cacheKey) === entry) {
        inFlightFetches.delete(cacheKey);
      }
    }
  })();

  // Prevent unhandled rejection if all consumers detached before network settled
  entry.promise.catch(() => {});
  inFlightFetches.set(cacheKey, entry);
  return entry;
}

async function fetchGeminiAudioUrl(text, signal) {
  const cacheKey = getCacheKey(text);

  if (audioCache.has(cacheKey)) {
    const existing = audioCache.get(cacheKey);
    // Refresh LRU order
    audioCache.delete(cacheKey);
    audioCache.set(cacheKey, existing);
    return existing;
  }

  if (signal?.aborted) {
    throw createAbortError();
  }

  let entry = inFlightFetches.get(cacheKey);
  if (!entry) {
    entry = startGeminiNetworkFetch(
      text,
      cacheKey,
      geminiConfig.model,
      geminiConfig.voice,
      geminiConfig.apiKey
    );
  }

  entry.consumers += 1;

  if (!signal) {
    try {
      return await entry.promise;
    } finally {
      entry.consumers = Math.max(0, entry.consumers - 1);
    }
  }

  return await new Promise((resolve, reject) => {
    let done = false;

    const release = () => {
      if (done) return;
      done = true;
      signal.removeEventListener('abort', onAbort);
      entry.consumers = Math.max(0, entry.consumers - 1);
    };

    const onAbort = () => {
      release();
      if (entry.consumers <= 0) {
        try {
          entry.ctrl.abort();
        } catch {}
      }
      reject(createAbortError());
    };

    signal.addEventListener('abort', onAbort, { once: true });

    entry.promise.then(
      (url) => {
        if (done) return;
        release();
        resolve(url);
      },
      (err) => {
        if (done) return;
        release();
        reject(err);
      }
    );
  });
}

/**
 * Fire-and-forget prefetch of the next French line for Gemini TTS.
 * Never throws, deduplicates concurrent fetches, and stays independent of active playback.
 */
export function prefetchGeminiAudio(text) {
  try {
    if (!isGeminiTtsActive()) return;
    const clean = String(text || '').trim();
    if (!clean) return;

    const cacheKey = getCacheKey(clean);
    if (audioCache.has(cacheKey) || inFlightFetches.has(cacheKey)) return;

    if (activePrefetchCtrl) {
      try {
        activePrefetchCtrl.abort();
      } catch {}
      activePrefetchCtrl = null;
    }

    const ctrl = new AbortController();
    activePrefetchCtrl = ctrl;
    fetchGeminiAudioUrl(clean, ctrl.signal)
      .catch(() => {})
      .finally(() => {
        if (activePrefetchCtrl === ctrl) activePrefetchCtrl = null;
      });
  } catch {}
}

// ============================================================================
// BROWSER SPEECH & HTML5 AUDIO PLAYBACK
// ============================================================================
function playBrowserSpeech(text, rate, token) {
  return new Promise((resolve) => {
    if (!synthSupported || !text || token !== activePlaybackToken) {
      resolve({ ok: false, aborted: token !== activePlaybackToken });
      return;
    }

    let settled = false;
    const clampedRate = Math.max(0.55, Math.min(1.5, Number(rate) || 1.0));

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearSpeechTimers();
      if (activeUtterance === utter) activeUtterance = null;
      if (activeCancelResolve === onCancel) activeCancelResolve = null;
      audioPaused = false;
      resolve(result);
    };

    const onCancel = () => finish({ ok: false, aborted: true, engine: 'browser' });

    let utter;
    try {
      utter = new SpeechSynthesisUtterance(text);
      utter.lang = selectedBrowserVoice ? selectedBrowserVoice.lang : 'fr-FR';
      if (selectedBrowserVoice) utter.voice = selectedBrowserVoice;
      utter.rate = clampedRate;

      // Retain module reference so Chrome cannot garbage-collect the utterance mid-speech
      activeUtterance = utter;
      activeCancelResolve = onCancel;

      utter.onend = () => finish({ ok: true, engine: 'browser' });
      utter.onerror = (ev) => {
        const canceled =
          token !== activePlaybackToken ||
          ev?.error === 'canceled' ||
          ev?.error === 'interrupted';
        finish({ ok: false, aborted: canceled, engine: 'browser' });
      };

      // Desktop Chromium workaround for >15s utterance silent stall bug
      if (isDesktopChromium) {
        activeSpeechHeartbeat = setInterval(() => {
          if (token !== activePlaybackToken || audioPaused) return;
          try {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
              window.speechSynthesis.pause();
              window.speechSynthesis.resume();
            }
          } catch {}
        }, 10000);
      }

      // Safety timeout so playStoryFrom can never hang forever if the browser drops onend
      const maxMs = Math.max(15000, Math.round((text.length * 140) / clampedRate) + 12000);
      const scheduleTimeout = (delayMs) => {
        activeSpeechTimeout = setTimeout(() => {
          if (settled || token !== activePlaybackToken) return;
          if (audioPaused) {
            scheduleTimeout(5000);
            return;
          }
          finish({ ok: true, engine: 'browser', timedOut: true });
        }, delayMs);
      };
      scheduleTimeout(maxMs);

      window.speechSynthesis.speak(utter);
    } catch {
      finish({ ok: false, engine: 'browser' });
    }
  });
}

function playAudioUrl(url, rate, token) {
  return new Promise((resolve, reject) => {
    if (token !== activePlaybackToken) {
      resolve({ ok: false, aborted: true });
      return;
    }

    let settled = false;
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.6, Math.min(1.5, Number(rate) || currentPlaybackRate || 1.0));
    audio.preservesPitch = true;
    activeAudioEl = audio;

    const cleanup = () => {
      audio.onended = null;
      audio.onerror = null;
      if (activeAudioEl === audio) activeAudioEl = null;
      if (activeCancelResolve === onCancel) activeCancelResolve = null;
      audioPaused = false;
    };

    const onCancel = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ok: false, aborted: true, engine: 'gemini' });
    };

    activeCancelResolve = onCancel;

    audio.onended = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ok: true, engine: 'gemini' });
    };

    audio.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Impossible de lire l\'audio généré.'));
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (token !== activePlaybackToken || err?.name === 'AbortError') {
          resolve({ ok: false, aborted: true, engine: 'gemini' });
          return;
        }
        reject(err);
      });
    }
  });
}

/**
 * Speaks a French text using Gemini 3.8 TTS if enabled, otherwise Browser TTS.
 * Resolves when playback finishes (or is cancelled).
 */
export async function speakFrenchAsync(text, options = {}) {
  const clean = String(text || '').trim();
  if (!clean) return { ok: false };

  const rate = typeof options.rate === 'number' && Number.isFinite(options.rate) ? options.rate : 1.0;
  currentPlaybackRate = Math.max(0.55, Math.min(1.5, rate));

  stopAllAudio();
  const token = activePlaybackToken;

  if (isGeminiTtsActive()) {
    const ctrl = new AbortController();
    activeAbortCtrl = ctrl;
    const isCached = audioCache.has(getCacheKey(clean));
    if (!isCached) {
      notifyStatus({ state: 'loading', message: 'Génération de la voix Gemini...' });
    }
    try {
      const url = await fetchGeminiAudioUrl(clean, ctrl.signal);
      if (token !== activePlaybackToken) return { ok: false, aborted: true };
      activeAbortCtrl = null;
      notifyStatus({ state: 'playing', message: `Voix IA · ${geminiConfig.voice}` });
      const res = await playAudioUrl(url, currentPlaybackRate, token);
      if (token === activePlaybackToken) notifyStatus({ state: 'idle', message: '' });
      return res;
    } catch (err) {
      if (err?.name === 'AbortError' || token !== activePlaybackToken) {
        return { ok: false, aborted: true };
      }
      activeAbortCtrl = null;
      const status = err?.status;
      const friendly =
        err?.code === 'TIMEOUT'
          ? 'Gemini TTS a mis trop de temps. Voix du navigateur activée.'
          : status === 401 || status === 403
            ? 'Clé Google AI Studio invalide ou sans autorisation. Voix du navigateur activée.'
            : status === 429
              ? 'Limite de requêtes Gemini atteinte. Voix du navigateur activée.'
              : 'Impossible de joindre Gemini TTS. Voix du navigateur activée.';
      notifyStatus({ state: 'error', message: friendly });
      return await playBrowserSpeech(clean, currentPlaybackRate, token);
    }
  }

  notifyStatus({ state: 'playing', message: '' });
  const res = await playBrowserSpeech(clean, currentPlaybackRate, token);
  if (token === activePlaybackToken) notifyStatus({ state: 'idle', message: '' });
  return res;
}

/**
 * Tests the user's current Gemini TTS configuration without falling back silently.
 */
export async function testGeminiVoiceConnection(sampleText = 'Bonjour ! On pratique le français naturel ensemble.') {
  if (!geminiConfig.apiKey) {
    throw new Error('Saisis d\'abord ta clé Google AI Studio.');
  }
  stopAllAudio();
  const token = activePlaybackToken;
  const ctrl = new AbortController();
  activeAbortCtrl = ctrl;
  try {
    const url = await fetchGeminiAudioUrl(sampleText, ctrl.signal);
    if (token !== activePlaybackToken) return false;
    activeAbortCtrl = null;
    await playAudioUrl(url, 1.0, token);
    return true;
  } finally {
    if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
  }
}
