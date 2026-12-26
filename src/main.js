import { studioButton, openStudio } from './studio.js';
import { suggestDialogue, startDialogue, currentLine, pickResponse, advanceDialogue, dialogueResult } from './dialogue.js';
import { loadNotebook, notebookSession, notebookPanel, bindNotebook, termKey } from './notebook.js';
import { dictationPanel, bindDictation } from './dictation.js';
import { DEFAULT_COURSE_DAYS, MAX_COURSE_DAYS, computeNextSchedule, formatScheduleLabel, getCurrentPhase, isRetry, retriesFor, isQuizComplete, suggestStory, dayPractice, registerPractice, newCardAllowance, dailyPlan } from './study.js';
import {
  CATEGORIES,
  SIX_MONTH_PHASES,
  CARDS,
  EXERCISES,
  SCENARIOS,
  DAILY_MISSIONS,
  ORAL_DECODER,
  LISTENING_STORIES
} from './data.js';
import {
  renderInteractiveFr,
  lookupLexicalItem,
  getExamplesForLexicalItem,
  highlightLexTerm,
  joinClozeSentence
} from './lexicon.js';
import {
  GEMINI_TTS_MODELS,
  GEMINI_TTS_VOICES,
  getGeminiConfig,
  isGeminiTtsActive,
  saveGeminiConfig,
  clearGeminiKey,
  onAudioStatusChange,
  onBrowserVoicesChange,
  detectBrowserFrenchVoices,
  setBrowserVoiceByName,
  stopAllAudio,
  speakFrenchAsync,
  testGeminiVoiceConnection,
  setActivePlaybackRate,
  pauseAudio,
  resumeAudio,
  isAudioPaused,
  prefetchGeminiAudio
} from './audio.js';
import {
  auth,
  normalizeLocalhostGuard,
  getStandaloneUrl,
  isEmbeddedPreview,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  subscribeUserData,
  saveProfileDoc,
  saveSrsReviewDoc,
  saveActivityLogDoc,
  resetUserCloudProgress
} from './firebase.js';
import { getLocalDateKey, mergeGuestWithCloudState, parseActivitiesArray } from './sync.js';

const LOCAL_STATE_KEY = 'parlez_study_state_v2';
const THEME_STORAGE_KEY = 'parlez_theme_v1';
const SPEED_STEPS = [0.7, 0.85, 1.0, 1.15];

// ============================================================================
// LUCIDE SVG ICONS (1.6px-1.8px STROKE, ZERO EMOJIS)
// ============================================================================
const ICONS = {
  volume: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
  loader: '<svg class="icon-loader" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',
  play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  stop: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>',
  repeat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
  sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  moon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  chevronLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chevronRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  rotate: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>'
};

// ============================================================================
// PURE SRS SCHEDULING & DATE HELPERS (EXPORTED FOR UNIT TESTING)
// ============================================================================
function calendarDayDiff(fromDateKey, toDateKey) {
  const re = /^(\d{4})-(\d{2})-(\d{2})$/;
  const m1 = re.exec(String(fromDateKey || ''));
  const m2 = re.exec(String(toDateKey || ''));
  if (!m1 || !m2) return 0;
  const t1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const t2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.round((t2 - t1) / 86400000);
}

function getCardAudioFr(card) {
  return String((card && (card.audioFr || card.fr)) || '').trim();
}

function getCardOralAudioFr(card) {
  const raw = String((card && card.oral) || '').trim();
  if (!raw) return '';
  // Skip grammar-template strings (e.g. "Je vais / On va + verbe", "Je sais + verbe/phrase")
  if (/\+|vs\.|\b(verbe|phrase|lieu|personne|pers|sing|infinitif|goût|qualité|verbo|frase|lugar|persona|infinitivo)\b/i.test(raw)) {
    return '';
  }
  return raw
    .replace(/\([^)]*\)/g, '')
    .replace(/[«»]/g, '')
    .replace(/\.{2,}|…/g, '')
    .replace(/\s*[/·]\s*/g, '. ')
    .replace(/([!?])\.\s*/g, '$1 ')
    .replace(/\s+/g, ' ')
    .replace(/^[,.\s]+|[,.\s]+$/g, '')
    .trim();
}

// ============================================================================
// APPLICATION STATE (LOCAL-FIRST + OPTIONAL FIRESTORE SYNC)
// ============================================================================
function createInitialState() {
  return {
    tab: 'sprint',
    daysLeft: DEFAULT_COURSE_DAYS,
    courseHorizon: '6m',
    dailyMinutes: 30,
    currentDay: 1,
    speechRate: 1.0,
    voiceName: '',
    streak: 1,
    lastActiveDate: getLocalDateKey(),
    updatedAt: '',
    srs: {},
    completedDays: {},
    completedExercises: {},
    completedScenarios: {},
    completedListening: {},
    practice: {},
    dictations: {},
    notebook: [],
    srsFilter: 'all',
    srsMode: 'listen', // 'listen' (Audio FR -> Sens) | 'produce' (ES -> FR)
    guideSearch: ''
  };
}

function loadLocalState() {
  const base = createInitialState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(LOCAL_STATE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    // Upgrade legacy 30-day default smoothly to 6-month (180-day) plan while preserving all progress
    const rawDays = Number(parsed.daysLeft);
    const upgradedDays =
      parsed.courseHorizon !== '6m' && Number.isFinite(rawDays) && rawDays <= 30
        ? DEFAULT_COURSE_DAYS
        : Number.isFinite(rawDays)
          ? Math.min(MAX_COURSE_DAYS, Math.max(3, Math.round(rawDays)))
          : base.daysLeft;

    const currentDay = Number.isFinite(Number(parsed.currentDay))
      ? Math.min(upgradedDays, Math.max(1, Math.round(Number(parsed.currentDay)))) : base.currentDay;
    const practice = parsed.practice && typeof parsed.practice === 'object' ? parsed.practice : {};
    // Older clients saved only a count, with no exercise IDs.
    const legacyCount = Math.min(4, Math.max(0, Number(parsed.dailyBuilderLog?.[getLocalDateKey()]) || 0));
    if (!practice[currentDay] && legacyCount) {
      practice[currentDay] = { exercises: Array.from({ length: legacyCount }, (_, i) => 'legacy-' + i) };
    }
    return {
      ...base,
      daysLeft: upgradedDays,
      courseHorizon: '6m',
      dailyMinutes: Number.isFinite(Number(parsed.dailyMinutes)) ? Math.min(120, Math.max(15, Math.round(Number(parsed.dailyMinutes)))) : base.dailyMinutes,
      currentDay,
      speechRate: Number.isFinite(Number(parsed.speechRate)) ? Math.min(1.5, Math.max(0.55, Number(parsed.speechRate))) : base.speechRate,
      voiceName: typeof parsed.voiceName === 'string' ? parsed.voiceName : '',
      streak: Number.isFinite(Number(parsed.streak)) ? Math.max(1, Math.round(Number(parsed.streak))) : 1,
      lastActiveDate: /^\d{4}-\d{2}-\d{2}$/.test(String(parsed.lastActiveDate || '')) ? parsed.lastActiveDate : base.lastActiveDate,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      srs: parsed.srs && typeof parsed.srs === 'object' ? parsed.srs : {},
      completedDays: parsed.completedDays && typeof parsed.completedDays === 'object' ? parsed.completedDays : {},
      completedExercises: parsed.completedExercises && typeof parsed.completedExercises === 'object' ? parsed.completedExercises : {},
      completedScenarios: parsed.completedScenarios && typeof parsed.completedScenarios === 'object' ? parsed.completedScenarios : {},
      completedListening: parsed.completedListening && typeof parsed.completedListening === 'object' ? parsed.completedListening : {},
      practice,
      notebook: loadNotebook(parsed.notebook),
      dictations: parsed.dictations && typeof parsed.dictations === 'object' ? parsed.dictations : {},
      srsFilter: typeof parsed.srsFilter === 'string' ? parsed.srsFilter : 'all',
      srsMode: parsed.srsMode === 'produce' ? 'produce' : 'listen'
    };
  } catch {
    document.getElementById('storage-notice').hidden = false;
    return base;
  }
}

function saveLocalState() {
  if (typeof window === 'undefined') return;
  try {
    const snapshot = {
      daysLeft: state.daysLeft,
      courseHorizon: '6m',
      dailyMinutes: state.dailyMinutes,
      currentDay: state.currentDay,
      speechRate: state.speechRate,
      voiceName: state.voiceName,
      streak: state.streak,
      lastActiveDate: state.lastActiveDate,
      updatedAt: state.updatedAt,
      srs: state.srs,
      completedDays: state.completedDays,
      completedExercises: state.completedExercises,
      completedScenarios: state.completedScenarios,
      completedListening: state.completedListening,
      practice: state.practice,
      dictations: state.dictations,
      notebook: state.notebook,
      srsFilter: state.srsFilter,
      srsMode: state.srsMode
    };
    window.localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(snapshot));
    document.getElementById('storage-notice').hidden = true;
  } catch {
    document.getElementById('storage-notice').hidden = false;
  }
}

function touchLocalState() {
  state.updatedAt = new Date().toISOString();
  saveLocalState();
}

function applyLocalStreakCheck() {
  const today = getLocalDateKey();
  if (!state.lastActiveDate || state.lastActiveDate === today) {
    state.lastActiveDate = today;
    return false;
  }
  const diff = calendarDayDiff(state.lastActiveDate, today);
  if (diff <= 0) {
    // Same day or timezone travel backward — never penalize or reset streak
    return false;
  }
  state.streak = diff === 1 ? (state.streak || 1) + 1 : 1;
  state.lastActiveDate = today;
  touchLocalState();
  return true;
}

let state = loadLocalState();
let currentUser = null;
let unsubscribeCloud = null;
let authNotice = null;
let themeMode = 'light';
let isResetting = false;
let cloudSyncGen = 0;
let lastAuthRenderKey = '';

// Ephemeral SRS view state
let notebookOpen = false;
let srsQueue = [];
let srsHiddenNewCount = 0;
let srsExtraNewUnlocked = 0;
let retryTimer;
let srsFlipped = false;

let isRatingCard = false;

// Ephemeral Builder view state
let exIndex = 0;
let exSelectedTokens = [];
let exFeedback = null;
let exFilter = 'all';
let exClozeValue = '';
let currentShuffledBank = [];
let currentBankExId = null;

// Ephemeral Roleplay view state
let dialogue = startDialogue(SCENARIOS[0], shuffle);

// Ephemeral Reading & Listening studio state
let activeStoryId = LISTENING_STORIES[0].id;
let rlDisplayMode = 'fr';
let dictDraft = { value: '' };

function dictationState(story) {
  const saved = state.dictations[story.id];
  const completed = Array.isArray(saved?.completed)
    ? [...new Set(saved.completed.filter(i => Number.isInteger(i) && story.lines[i]))] : [];
  const index = Number.isInteger(saved?.index) && story.lines[saved.index] ? saved.index : 0;
  return { completed, index };
}
let rlShadowPause = false;
let rlLoopLine = false;
let rlPlaying = false;
let rlPaused = false;
let rlPausedBetweenLines = false;
let rlShadowingNow = false;
let rlShadowDurationMs = 2400;
let rlActiveLineIdx = -1;
let rlBlindPeekIdx = -1;
let rlPlaySessionId = 0;
let rlShadowTimer = null;
let rlAnswers = {};
let rlQuizChecked = {};
let rlSelectedGloss = null;

// Audio UI feedback & Voice Modal state
let audioStatus = { state: 'idle', message: '' };
let activeAudioTriggerEl = null;
let singleSpeechSeq = 0;
let voiceModalOpen = false;
let voiceModalEngine = 'browser';
let voiceModalFeedback = null;
let voiceModalTesting = false;
let voiceModalShowKey = false;
let voiceModalReturnFocusEl = null;

// ============================================================================
// UTILITIES
// ============================================================================
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeAnswer(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ');
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatRateLabel(rate) {
  const num = Number(rate) || 1.0;
  return `${num.toFixed(2).replace(/0$/, '').replace('.', ',')}×`;
}

function audioBtnHtml(text, label, slow) {
  const rateAttr = slow ? 'data-rate="0.72"' : '';
  return `<button type="button" class="speak-btn btn btn-secondary btn-sm" data-speak="${esc(text)}" ${rateAttr}>${ICONS.volume}<span>${esc(label)}</span></button>`;
}

function audioIconBtnHtml(text, ariaLabel, slow) {
  const rateAttr = slow ? 'data-rate="0.72"' : '';
  return `<button type="button" class="speak-btn icon-btn" data-speak="${esc(text)}" ${rateAttr} aria-label="${esc(ariaLabel)}" title="${esc(ariaLabel)}">${ICONS.volume}</button>`;
}

// ============================================================================
// THEME SWITCHING (PERSISTED + SYSTEM PREFERENCE + SYNCED ICONS)
// ============================================================================
function loadInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage?.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {}
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {}
  return 'light';
}

function applyTheme(next, persist = true) {
  themeMode = next === 'dark' ? 'dark' : 'light';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', themeMode);
    const lbl = document.getElementById('theme-toggle-label');
    if (lbl) lbl.textContent = themeMode === 'dark' ? 'Papier' : 'Nuit';
    const nextIcon = themeMode === 'dark' ? ICONS.sun : ICONS.moon;
    const deskIcon = document.getElementById('theme-toggle-icon');
    if (deskIcon) deskIcon.innerHTML = nextIcon;
    const mobIcon = document.getElementById('mobile-theme-icon');
    if (mobIcon) mobIcon.innerHTML = nextIcon;
  }
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {}
  }
}

// ============================================================================
// FLOATING LEXICAL INSPECTOR POPOVER (MEANING + >= 2 AUDIO EXAMPLES)
// ============================================================================
let activeLexEl = null;
let lexOpenScrollY = 0;

function closeLexPopover(restoreFocus = false) {
  const existing = document.getElementById('lex-popover');
  if (existing) existing.remove();
  if (activeLexEl) {
    const prevEl = activeLexEl;
    activeLexEl.classList.remove('lex-active');
    activeLexEl = null;
    if (restoreFocus && prevEl.isConnected) {
      try {
        prevEl.focus({ preventScroll: true });
      } catch {}
    }
  }
}

function openLexPopover(targetEl, rawTerm) {
  const entry = lookupLexicalItem(rawTerm);
  if (!entry) return;

  if (activeLexEl === targetEl && document.getElementById('lex-popover')) {
    closeLexPopover(true);
    return;
  }

  closeLexPopover(false);
  activeLexEl = targetEl;
  lexOpenScrollY = window.scrollY;
  targetEl.classList.add('lex-active');

  const contextContainer = targetEl.closest('.french-prose, .display-title, .serif, .example-block, .choice-row, td');
  const contextText = contextContainer
    ? contextContainer.textContent.replace(/^0?\d+\s*/, '').replace(/[«»]/g, '').trim()
    : '';
  const examples = getExamplesForLexicalItem(rawTerm, contextText, 2);

  const saved = state.notebook.some(row => termKey(row.term) === termKey(rawTerm));
  const examplesHtml =
    examples.length > 0
      ? `
      <div class="lex-examples">
        <span class="lex-examples-heading">Exemples en contexte (${examples.length})</span>
        ${examples
          .map(
            (ex, idx) => `
            <div class="lex-example-row">
              <div style="flex:1;min-width:0;">
                <div class="lex-example-fr">${highlightLexTerm(ex.fr, rawTerm)}</div>
                <div class="lex-example-es" lang="es">${esc(ex.es)}</div>
              </div>
              <button type="button" class="lex-ex-audio" data-speak-ex="${esc(ex.fr)}" aria-label="Écouter l'exemple ${idx + 1}" title="Écouter l'exemple">${ICONS.volume}</button>
            </div>
          `
          )
          .join('')}
      </div>
    `
      : '';

  const pop = document.createElement('div');
  pop.id = 'lex-popover';
  pop.className = 'lex-popover stack-xs';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', `Sens de ${rawTerm}`);
  pop.innerHTML = `
    <div class="row-between" style="align-items:flex-start;gap:10px;">
      <div class="stack-xs" style="gap:2px;min-width:0;flex:1;">
        <span class="lex-popover-pos">${esc(entry.pos)}</span>
        <span class="lex-popover-term">${esc(rawTerm)}</span>
      </div>
      <div class="row" style="gap:6px;flex-shrink:0;">
        <button type="button" class="lex-popover-audio" data-speak-lex="${esc(rawTerm)}" aria-label="Prononcer ${esc(rawTerm)}" title="Écouter la prononciation">${ICONS.volume}</button>
        <button type="button" class="lex-popover-close" aria-label="Fermer">×</button>
      </div>
    </div>
    <div class="lex-popover-es" lang="es">${esc(entry.es)}</div>
    ${entry.note ? `<div class="lex-popover-note">${esc(entry.note)}</div>` : ''}
    <div class="row-between lex-save">
      <button type="button" id="book-add" ${saved ? 'disabled' : ''}>${saved ? 'Dans le carnet' : 'Ajouter au carnet'}</button>
      <button type="button" id="book-open">Mon carnet ${ICONS.arrowRight}</button>
    </div>
    ${examplesHtml}
  `;

  document.body.appendChild(pop);
  pop.querySelector('#book-add').onclick = e => {
    state.notebook.push({ term: rawTerm, meta: null });
    saveLocalState();
    e.currentTarget.disabled = true;
    e.currentTarget.textContent = 'Dans le carnet';
    pop.querySelector('#book-open').focus({ preventScroll: true });
  };
  pop.querySelector('#book-open').onclick = () => {
    stopStoryPlayback(true, true);
    state.tab = 'srs';
    notebookOpen = true;
    initSrsQueue();
    render();
    document.querySelector('[data-srs-mode="book"]').focus();
  };

  pop.querySelector('.lex-popover-audio')?.addEventListener('click', (e) => {
    e.stopPropagation();
    speakFr(rawTerm, 0.88, e.currentTarget);
  });
  pop.querySelectorAll('.lex-ex-audio').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      speakFr(btn.dataset.speakEx, undefined, btn);
    });
  });
  pop.querySelector('.lex-popover-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLexPopover(true);
  });

  // Smart viewport-safe positioning aligned with mobile tabbar breakpoint (<= 860px)
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (vw <= 860) {
    pop.classList.add('lex-popover-docked');
  } else {
    const rect = targetEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const left = Math.max(12, Math.min(vw - popRect.width - 12, rect.left + rect.width / 2 - popRect.width / 2));

    const spaceBelow = vh - rect.bottom - 20;
    const spaceAbove = rect.top - 20;
    let top;
    let maxH;

    if (spaceBelow >= Math.min(popRect.height, 260) || spaceBelow >= spaceAbove) {
      top = Math.min(vh - 180, rect.bottom + 8);
      maxH = Math.max(180, Math.min(460, spaceBelow));
    } else {
      maxH = Math.max(180, Math.min(460, spaceAbove));
      const actualH = Math.min(popRect.height, maxH);
      top = Math.max(12, rect.top - actualH - 8);
    }

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
    pop.style.maxHeight = `${Math.round(maxH)}px`;
  }
}

// ============================================================================
// AUDIO BUTTON FEEDBACK & FLOATING NON-CLS STATUS TOAST
// ============================================================================
function setAudioTriggerElement(el) {
  clearAudioTriggerElement();
  if (!el || !(el instanceof Element)) return;
  activeAudioTriggerEl = el;
  if (isGeminiTtsActive()) {
    el.classList.add('is-loading');
    el.setAttribute('aria-busy', 'true');
  } else {
    el.classList.add('is-playing');
  }
}

function clearAudioTriggerElement() {
  if (!activeAudioTriggerEl) return;
  activeAudioTriggerEl.classList.remove('is-loading', 'is-playing');
  activeAudioTriggerEl.removeAttribute('aria-busy');
  activeAudioTriggerEl = null;
}

function syncAudioTriggerState(st) {
  if (!activeAudioTriggerEl || !activeAudioTriggerEl.isConnected) {
    if (st === 'idle' || st === 'error') activeAudioTriggerEl = null;
    return;
  }
  if (st === 'loading') {
    activeAudioTriggerEl.classList.add('is-loading');
    activeAudioTriggerEl.classList.remove('is-playing');
    activeAudioTriggerEl.setAttribute('aria-busy', 'true');
  } else if (st === 'playing') {
    activeAudioTriggerEl.classList.remove('is-loading');
    activeAudioTriggerEl.classList.add('is-playing');
    activeAudioTriggerEl.removeAttribute('aria-busy');
  } else {
    clearAudioTriggerElement();
  }
}

function renderAudioStatus() {
  syncAudioTriggerState(audioStatus.state);

  // Reflect engine/loading status directly inside Listening console if visible
  const consoleEngineEl = document.getElementById('rl-console-status');
  if (consoleEngineEl && state.tab === 'listening') {
    updateListeningConsoleTextOnly();
  }

  const slot = document.getElementById('audio-status-slot');
  if (!slot) return;

  const shouldShowToast =
    audioStatus.message && (audioStatus.state === 'error' || audioStatus.state === 'loading');

  if (!shouldShowToast) {
    slot.innerHTML = '';
    return;
  }

  const isErr = audioStatus.state === 'error';
  slot.innerHTML = `
    <div class="audio-toast-card ${isErr ? 'warn' : ''}" role="status">
      <div class="row" style="gap:8px;flex-wrap:nowrap;">
        ${audioStatus.state === 'loading' ? `<span class="icon-inline">${ICONS.loader}</span>` : ''}
        <span>${esc(audioStatus.message)}</span>
      </div>
      ${isErr
        ? `<div class="row" style="gap:8px;flex-shrink:0;">
            <button type="button" id="audio-open-settings-btn" class="text-link text-xs">Régler</button>
            <button type="button" id="audio-dismiss-btn" class="text-link muted text-xs">Fermer</button>
          </div>`
        : ''}
    </div>
  `;
  document.getElementById('audio-open-settings-btn')?.addEventListener('click', () => openVoiceModal());
  document.getElementById('audio-dismiss-btn')?.addEventListener('click', () => {
    audioStatus = { state: 'idle', message: '' };
    renderAudioStatus();
  });
}

function populateBrowserVoiceSelect({ voices, current }) {
  const selects = [
    document.getElementById('voice-select'),
    document.getElementById('mobile-voice-select')
  ].filter(Boolean);
  if (!selects.length) return;

  const optionsHtml =
    voices.length > 0
      ? voices
          .map((v) => {
            const shortName = v.name
              .replace(/Microsoft |Google |Apple |Online \(Natural\) /gi, '')
              .replace(/ - French \(France\)/i, '')
              .slice(0, 22);
            const selected = current && v.name === current.name ? 'selected' : '';
            return `<option value="${esc(v.name)}" ${selected}>${esc(shortName)}</option>`;
          })
          .join('')
      : '<option value="">Français (système)</option>';

  selects.forEach((sel) => {
    sel.innerHTML = optionsHtml;
  });
}

function detectFrenchVoice() {
  const info = detectBrowserFrenchVoices(state.voiceName || '');
  populateBrowserVoiceSelect(info);
}

// ============================================================================
// READING & LISTENING PLAYBACK ENGINE (PAUSE/RESUME, PREFETCH, TARGETED DOM)
// ============================================================================
function getActiveStory() {
  return LISTENING_STORIES.find((s) => s.id === activeStoryId) || LISTENING_STORIES[0];
}

function updateListeningConsoleTextOnly() {
  const story = getActiveStory();
  const titleEl = document.getElementById('rl-console-title');
  const subEl = document.getElementById('rl-console-status');
  if (!titleEl || !subEl) return;

  const lineNum = rlActiveLineIdx >= 0 ? rlActiveLineIdx + 1 : 0;
  if (rlPlaying && rlPaused) {
    titleEl.textContent = `En pause · phrase ${lineNum || 1} sur ${story.lines.length}`;
  } else if (rlPlaying && rlShadowingNow) {
    titleEl.textContent = `Répète à voix haute · phrase ${lineNum} sur ${story.lines.length}`;
  } else if (rlPlaying) {
    titleEl.textContent = `Lecture phrase ${lineNum} sur ${story.lines.length}`;
  } else if (rlActiveLineIdx >= 0) {
    titleEl.textContent = `Phrase ${lineNum} sur ${story.lines.length} prête`;
  } else {
    titleEl.textContent = 'Écouter l\'audio complet';
  }

  const engineLabel = isGeminiTtsActive() ? `Gemini · ${getGeminiConfig().voice}` : 'Voix navigateur';
  if (audioStatus.state === 'loading') {
    subEl.textContent = `Génération audio avec ${engineLabel}...`;
  } else if (rlShadowPause) {
    subEl.textContent = `${engineLabel} · Pause après chaque phrase`;
  } else {
    subEl.textContent = `${engineLabel} · Espace pause · ←/→ phrase · R répéter`;
  }
}

function syncListeningPlaybackUI(scrollToActive = false) {
  if (state.tab !== 'listening') return;
  const story = getActiveStory();

  // Play / Pause circle button
  const playBtn = document.getElementById('rl-play-toggle-btn');
  if (playBtn) {
    const showingPause = rlPlaying && !rlPaused;
    playBtn.innerHTML = showingPause ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', showingPause ? 'Mettre en pause' : rlPaused ? 'Reprendre l\'audio' : 'Écouter l\'audio complet');
    playBtn.setAttribute('title', showingPause ? 'Pause (Espace)' : rlPaused ? 'Reprendre (Espace)' : 'Écouter (Espace)');
  }

  // Stop / transport buttons
  const stopBtn = document.getElementById('rl-stop-btn');
  if (stopBtn) stopBtn.disabled = !rlPlaying && rlActiveLineIdx < 0;
  const prevBtn = document.getElementById('rl-prev-btn');
  if (prevBtn) prevBtn.disabled = rlActiveLineIdx <= 0;
  const nextBtn = document.getElementById('rl-next-btn');
  if (nextBtn) nextBtn.disabled = rlActiveLineIdx >= story.lines.length - 1;
  const loopBtn = document.getElementById('rl-loop-btn');
  if (loopBtn) {
    loopBtn.classList.toggle('active', rlLoopLine);
    loopBtn.setAttribute('aria-pressed', String(rlLoopLine));
  }
  const shadowBtn = document.getElementById('rl-shadow-btn');
  if (shadowBtn) {
    shadowBtn.classList.toggle('active', rlShadowPause);
    shadowBtn.setAttribute('aria-pressed', String(rlShadowPause));
  }

  // Speed pills
  document.querySelectorAll('.rl-speed-btn').forEach((btn) => {
    const sp = parseFloat(btn.dataset.speed);
    btn.classList.toggle('active', Math.abs(state.speechRate - sp) < 0.04);
  });

  // Audio console live equalizer state & progress bar
  const consoleEl = document.querySelector('.audio-console');
  if (consoleEl) consoleEl.classList.toggle('is-playing', Boolean(rlPlaying && !rlPaused && !rlShadowingNow));

  const fill = document.getElementById('rl-progress-fill');
  if (fill) {
    const pct = rlActiveLineIdx >= 0 ? Math.round(((rlActiveLineIdx + 1) / story.lines.length) * 100) : 0;
    fill.style.width = `${pct}%`;
  }

  // Shadowing countdown bar
  const shadowCue = document.getElementById('rl-shadow-cue');
  if (shadowCue) {
    if (rlPlaying && !rlPaused && rlShadowingNow) {
      shadowCue.hidden = false;
      const barFill = document.getElementById('rl-shadow-bar-fill');
      if (barFill) {
        barFill.style.animation = 'none';
        void barFill.offsetWidth;
        barFill.style.animation = `shadowDrain ${rlShadowDurationMs}ms linear forwards`;
      }
      const secLabel = document.getElementById('rl-shadow-sec');
      if (secLabel) secLabel.textContent = `${(rlShadowDurationMs / 1000).toFixed(1)}s`;
    } else {
      shadowCue.hidden = true;
    }
  }

  updateListeningConsoleTextOnly();

  // Line highlighting (in FR / Bilingue view)
  let activeRow = null;
  document.querySelectorAll('.rl-line-row').forEach((row) => {
    const idx = parseInt(row.dataset.idx, 10);
    const isAct = idx === rlActiveLineIdx;
    row.classList.toggle('speaking', isAct && !rlShadowingNow);
    row.classList.toggle('shadowing', isAct && rlShadowingNow);
    if (isAct) activeRow = row;
  });

  if (scrollToActive && activeRow) {
    try {
      activeRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {}
  }

  // Blind mode number buttons & peek panel
  document.querySelectorAll('.rl-line-jump-btn').forEach((btn) => {
    const idx = parseInt(btn.dataset.idx, 10);
    const isAct = idx === rlActiveLineIdx;
    btn.classList.toggle('btn-primary', isAct);
    btn.classList.toggle('btn-secondary', !isAct);
  });

  const peekSlot = document.getElementById('rl-blind-peek-slot');
  if (peekSlot) {
    const nextPeekKey = rlBlindPeekIdx >= 0 && story.lines[rlBlindPeekIdx] ? `${story.id}:${rlBlindPeekIdx}` : '';
    if (peekSlot.dataset.peekKey !== nextPeekKey) {
      peekSlot.dataset.peekKey = nextPeekKey;
      if (nextPeekKey) {
        const l = story.lines[rlBlindPeekIdx];
        peekSlot.innerHTML = `
          <div class="blind-peek-box stack-xs fade-in">
            <div class="row-between">
              <span class="mono text-xs muted">Phrase 0${rlBlindPeekIdx + 1}</span>
              <button type="button" id="rl-hide-peek-btn" class="text-link muted text-xs">Masquer</button>
            </div>
            <div class="french-prose" style="font-size:18px;">${renderInteractiveFr(l.fr)}</div>
            <div class="oral-margin-note"><span style="color:var(--accent);">Oral :</span> ${esc(l.oralNote)}</div>
          </div>
        `;
        document.getElementById('rl-hide-peek-btn')?.addEventListener('click', () => {
          rlBlindPeekIdx = -1;
          syncListeningPlaybackUI(false);
        });
      } else {
        peekSlot.innerHTML = '';
      }
    }
  }
}

function stopStoryPlayback(skipUiSync = false, resetLine = true) {
  rlPlaySessionId += 1;
  rlPlaying = false;
  rlPaused = false;
  rlPausedBetweenLines = false;
  rlShadowingNow = false;
  if (resetLine) rlActiveLineIdx = -1;
  if (rlShadowTimer) {
    clearTimeout(rlShadowTimer);
    rlShadowTimer = null;
  }
  clearAudioTriggerElement();
  stopAllAudio();
  if (!skipUiSync && state.tab === 'listening') {
    syncListeningPlaybackUI(false);
  }
}

function pauseStoryPlayback() {
  if (!rlPlaying || rlPaused) return;
  rlPaused = true;
  if (rlShadowTimer) {
    clearTimeout(rlShadowTimer);
    rlShadowTimer = null;
    rlShadowingNow = false;
    rlPausedBetweenLines = true;
  } else {
    rlPausedBetweenLines = false;
    const pausedOk = pauseAudio();
    if (!pausedOk) {
      // Browser/audio couldn't pause mid-stream; cleanly halt at current line for resume
      rlPlaySessionId += 1;
      stopAllAudio();
    }
  }
  syncListeningPlaybackUI(false);
}

function resumeStoryPlayback() {
  if (!rlPlaying || !rlPaused) {
    playStoryFrom(rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0);
    return;
  }
  rlPaused = false;
  if (rlPausedBetweenLines) {
    rlPausedBetweenLines = false;
    const story = getActiveStory();
    const nextIdx = rlLoopLine ? Math.max(0, rlActiveLineIdx) : rlActiveLineIdx + 1;
    if (nextIdx >= story.lines.length) {
      stopStoryPlayback(false, true);
    } else {
      playStoryFrom(nextIdx);
    }
    return;
  }
  if (isAudioPaused() && resumeAudio()) {
    syncListeningPlaybackUI(false);
  } else {
    playStoryFrom(rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0);
  }
}

function speakFr(text, customRate, triggerEl) {
  if (!text) return;
  const hadStoryUi = rlPlaying || rlPaused || rlActiveLineIdx >= 0;
  stopStoryPlayback(true, true);
  if (hadStoryUi && state.tab === 'listening') {
    syncListeningPlaybackUI(false);
  }
  const rate = typeof customRate === 'number' ? customRate : state.speechRate;
  const seq = ++singleSpeechSeq;
  setAudioTriggerElement(triggerEl);
  speakFrenchAsync(text, { rate })
    .catch(() => {})
    .finally(() => {
      if (seq === singleSpeechSeq) clearAudioTriggerElement();
    });
}

function playSingleStoryLine(idx, triggerEl) {
  const story = getActiveStory();
  if (!story || !story.lines[idx]) return;

  stopStoryPlayback(true, false);
  rlActiveLineIdx = idx;
  if (rlBlindPeekIdx >= 0) rlBlindPeekIdx = idx;
  syncListeningPlaybackUI(false);

  if (isGeminiTtsActive() && story.lines[idx + 1]) {
    prefetchGeminiAudio(story.lines[idx + 1].fr);
  }

  const seq = ++singleSpeechSeq;
  setAudioTriggerElement(triggerEl);
  speakFrenchAsync(story.lines[idx].fr, { rate: state.speechRate })
    .catch(() => {})
    .finally(() => {
      if (seq === singleSpeechSeq) clearAudioTriggerElement();
    });
}

function playStoryFrom(startIndex) {
  const story = getActiveStory();
  if (!story || !story.lines.length) return;

  stopStoryPlayback(true, false);
  const mySession = rlPlaySessionId;
  rlPlaying = true;
  rlPaused = false;
  rlPausedBetweenLines = false;
  rlShadowingNow = false;

  async function speakLine(idx) {
    if (mySession !== rlPlaySessionId) return;
    if (idx >= story.lines.length) {
      rlPlaying = false;
      rlPaused = false;
      rlShadowingNow = false;
      rlActiveLineIdx = -1;
      syncListeningPlaybackUI(false);
      return;
    }

    rlActiveLineIdx = idx;
    rlShadowingNow = false;
    if (rlBlindPeekIdx >= 0) rlBlindPeekIdx = idx;
    syncListeningPlaybackUI(true);

    // Prefetch next line in background for gapless Gemini TTS playback
    const prefetchIdx = rlLoopLine ? idx : idx + 1;
    if (isGeminiTtsActive() && story.lines[prefetchIdx] && prefetchIdx !== idx) {
      prefetchGeminiAudio(story.lines[prefetchIdx].fr);
    }

    const t0 = performance.now();
    const res = await speakFrenchAsync(story.lines[idx].fr, { rate: state.speechRate });
    if (mySession !== rlPlaySessionId) return;
    if (!res || res.aborted || !res.ok) {
      rlPlaying = false;
      rlPaused = false;
      rlShadowingNow = false;
      syncListeningPlaybackUI(false);
      return;
    }

    const nextIdx = rlLoopLine ? idx : idx + 1;
    if (rlShadowPause) {
      const spokenMs = Math.max(0, performance.now() - t0);
      const wordCount = story.lines[idx].fr.trim().split(/\s+/).length;
      const effRate = Math.max(0.6, state.speechRate || 1.0);
      const wordBasedMs = Math.round((wordCount * 400) / effRate);
      const gapMs = Math.max(2200, Math.min(7500, Math.max(Math.round(spokenMs * 1.15), wordBasedMs)));
      rlShadowingNow = true;
      rlShadowDurationMs = gapMs;
      syncListeningPlaybackUI(false);
      rlShadowTimer = setTimeout(() => {
        rlShadowTimer = null;
        if (mySession !== rlPlaySessionId || rlPaused) return;
        rlShadowingNow = false;
        speakLine(nextIdx);
      }, gapMs);
    } else {
      rlShadowTimer = setTimeout(() => {
        rlShadowTimer = null;
        if (mySession !== rlPlaySessionId || rlPaused) return;
        speakLine(nextIdx);
      }, 360);
    }
  }

  speakLine(Math.max(0, Math.min(story.lines.length - 1, startIndex || 0)));
}

function updateSpeechRate(nextRate) {
  const num = Number(nextRate);
  if (!Number.isFinite(num)) return;
  state.speechRate = Math.max(0.6, Math.min(1.5, Number(num.toFixed(2))));
  touchLocalState();
  syncProfileToCloud();
  renderChrome();

  // Seamless live rate update for Gemini HTMLAudioElement; fallback restart for Web Speech
  const updatedInPlace = setActivePlaybackRate(state.speechRate);
  if (state.tab === 'listening') {
    syncListeningPlaybackUI(false);
    if (rlPlaying && !rlPaused && !rlShadowingNow && !updatedInPlace) {
      playStoryFrom(rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0);
    }
  }
}

// ============================================================================
// AUTHENTICATION & NON-BLOCKING CLOUD SYNC (LOCAL-FIRST + GUEST MERGE)
// ============================================================================
function syncProfileToCloud() {
  if (!auth.currentUser || isResetting) return;
  saveProfileDoc(auth.currentUser.uid, state).catch(() => {});
}

async function triggerGoogleSignIn() {
  authNotice = null;
  if (isEmbeddedPreview()) {
    authNotice = {
      kind: 'info',
      text: 'Pour te connecter avec Google et synchroniser entre appareils, ouvre l’application dans un onglet du navigateur. Ton progrès local reste enregistré ici.',
      showStandaloneLink: true
    };
    renderChrome();
    return null;
  }
  try {
    const res = await signInWithGoogle();
    if (res && res.user) {
      currentUser = res.user;
      authNotice = null;
      renderChrome();
      return res.user;
    }
    return null;
  } catch (err) {
    const code = err?.code || '';
    const needsBrowserLink = [
      'auth/popup-blocked',
      'auth/popup-closed-by-user',
      'auth/cancelled-popup-request',
      'auth/unauthorized-domain'
    ].includes(code);
    authNotice = {
      kind: 'error',
      text:
        code === 'auth/unauthorized-domain'
          ? 'Le domaine est en cours d’autorisation (patiente jusqu’à 60 secondes puis recharge). Ton progrès reste enregistré localement.'
          : 'Impossible de se connecter avec Google. Ton progrès reste enregistré localement dans ce navigateur.',
      showStandaloneLink: needsBrowserLink
    };
    renderChrome();
    return null;
  }
}

function uploadMergedDiffToCloud(uid, mergeResult) {
  if (!uid || isResetting || !mergeResult) return;
  const { mergedState, dirtySrsIds, dirtyActivities, profileChanged } = mergeResult;

  if (profileChanged) {
    saveProfileDoc(uid, mergedState).catch(() => {});
  }
  for (const cardId of dirtySrsIds || []) {
    if (mergedState.srs && mergedState.srs[cardId]) {
      saveSrsReviewDoc(uid, cardId, mergedState.srs[cardId]).catch(() => {});
    }
  }
  for (const act of dirtyActivities || []) {
    saveActivityLogDoc(uid, act.activityType, act.itemId, act.score, act.completed).catch(() => {});
  }
}

function safeReconcileRender() {
  // Avoid disrupting active playback, open popovers, or open modals during background cloud sync
  const isBusyInteracting =
    voiceModalOpen || Boolean(document.getElementById('studio')) ||
    (state.tab === 'roleplay' && (dialogue.draft || dialogue.pending || document.activeElement?.closest('.dialogue'))) ||
    (state.tab === 'srs' && notebookOpen) ||
    Boolean(document.getElementById('lex-popover')) ||
    (state.tab === 'listening' && (rlPlaying || rlPaused || rlDisplayMode === 'dict')) ||
    (state.tab === 'guide' && document.activeElement?.id === 'guide-search-input') ||
    (state.tab === 'builder' && document.activeElement?.id === 'cloze-input');

  if (isBusyInteracting) {
    renderChrome();
    if (state.tab === 'listening') syncListeningPlaybackUI(false);
  } else {
    render();
  }
}

function initAuthSubscription() {
  subscribeAuth((user) => {
    cloudSyncGen += 1;
    const myGen = cloudSyncGen;

    if (unsubscribeCloud) {
      unsubscribeCloud();
      unsubscribeCloud = null;
    }
    currentUser = user || null;

    if (!user) {
      // Keep local-first progress intact when browsing signed out
      renderChrome();
      return;
    }

    authNotice = null;
    const mergedInit = { profile: false, srs: false, activities: false };

    unsubscribeCloud = subscribeUserData(user.uid, {
      onProfile: (profile) => {
        if (myGen !== cloudSyncGen || isResetting) return;
        if (!mergedInit.profile) {
          mergedInit.profile = true;
          const res = mergeGuestWithCloudState(state, { profile });
          state = { ...state, ...res.mergedState };
          const streakAdvanced = applyLocalStreakCheck();
          saveLocalState();
          detectFrenchVoice();
          uploadMergedDiffToCloud(user.uid, {
            ...res,
            mergedState: state,
            profileChanged: res.profileChanged || streakAdvanced
          });
        } else if (profile) {
          state.daysLeft = profile.daysLeft ?? state.daysLeft;
          state.dailyMinutes = profile.dailyMinutes ?? state.dailyMinutes;
          state.currentDay = Math.min(state.daysLeft, profile.currentDay ?? state.currentDay);
          state.speechRate = profile.speechRate ?? state.speechRate;
          state.voiceName = profile.voiceName ?? '';
          state.streak = profile.streak ?? state.streak;
          state.lastActiveDate = profile.lastActiveDate ?? state.lastActiveDate;
          if (profile.updatedAt) state.updatedAt = profile.updatedAt;
          const streakAdvanced = applyLocalStreakCheck();
          saveLocalState();
          detectFrenchVoice();
          if (streakAdvanced) {
            saveProfileDoc(user.uid, state).catch(() => {});
          }
        }
        safeReconcileRender();
      },
      onSrs: (srsMap) => {
        if (myGen !== cloudSyncGen || isResetting) return;
        const initialSnapshot = !mergedInit.srs;
        if (initialSnapshot) {
          mergedInit.srs = true;
          const res = mergeGuestWithCloudState(state, { srs: srsMap });
          state = { ...state, ...res.mergedState };
          saveLocalState();
          uploadMergedDiffToCloud(user.uid, { ...res, mergedState: state });
        } else {
          const prevSrs = state.srs || {};
          const nextSrs = {};
          for (const [cardId, card] of Object.entries(srsMap || {})) {
            const prev = prevSrs[cardId];
            nextSrs[cardId] =
              typeof prev?.lapses === 'number' && card.lapses === undefined
                ? { ...card, lapses: prev.lapses }
                : { ...card };
          }
          state.srs = nextSrs;
          saveLocalState();
        }
        if (state.tab === 'srs' && initialSnapshot) initSrsQueue();
        safeReconcileRender();
      },
      onActivities: (logs) => {
        if (myGen !== cloudSyncGen || isResetting) return;
        if (!mergedInit.activities) {
          mergedInit.activities = true;
          const res = mergeGuestWithCloudState(state, { activities: logs });
          state = { ...state, ...res.mergedState };
          saveLocalState();
          uploadMergedDiffToCloud(user.uid, { ...res, mergedState: state });
        } else {
          const parsed = parseActivitiesArray(logs);
          state.completedDays = parsed.completedDays;
          state.completedExercises = parsed.completedExercises;
          state.completedScenarios = parsed.completedScenarios;
          state.completedListening = parsed.completedListening;
          saveLocalState();
        }
        safeReconcileRender();
      },
      onError: () => {
        if (myGen !== cloudSyncGen) return;
        authNotice = {
          kind: 'error',
          text: 'Connexion au cloud temporairement interrompue. Ton progrès reste enregistré dans ce navigateur.'
        };
        renderChrome();
      }
    });

    renderChrome();
  });
}

// ============================================================================
// AI VOICE SETTINGS MODAL (GEMINI 3.8 FLASH TTS vs. BROWSER VOICE)
// ============================================================================
function openVoiceModal() {
  closeLexPopover(false);
  voiceModalReturnFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const cfg = getGeminiConfig();
  voiceModalEngine = cfg.enabled && cfg.apiKey ? 'gemini' : 'browser';
  voiceModalOpen = true;
  voiceModalFeedback = null;
  document.body.classList.add('modal-open');
  renderVoiceModal();
  const focusTarget = document.getElementById('vm-close-btn');
  if (focusTarget) focusTarget.focus();
}

function closeVoiceModal() {
  voiceModalOpen = false;
  voiceModalFeedback = null;
  document.body.classList.remove('modal-open');
  const root = document.getElementById('voice-modal-root');
  if (root) root.innerHTML = '';
  if (voiceModalReturnFocusEl && voiceModalReturnFocusEl.isConnected) {
    try {
      voiceModalReturnFocusEl.focus();
    } catch {}
  }
  voiceModalReturnFocusEl = null;
}

function renderVoiceModal() {
  const root = document.getElementById('voice-modal-root');
  if (!root) return;
  if (!voiceModalOpen) {
    root.innerHTML = '';
    return;
  }

  const cfg = getGeminiConfig();
  const useGemini = voiceModalEngine === 'gemini';

  root.innerHTML = `
    <div id="voice-modal-backdrop" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Configuration de la voix française">
      <div class="modal-card stack-md">
        <div class="row-between" style="align-items:flex-start;">
          <div class="stack-xs" style="gap:2px;">
            <span class="eyebrow">Moteur audio français</span>
            <h2 class="section-title">Voix IA (Gemini 3.8 TTS)</h2>
          </div>
          <button type="button" id="vm-close-btn" class="icon-btn" aria-label="Fermer">×</button>
        </div>

        <p style="margin:0;" class="text-xs body-text">
          La voix du navigateur est gratuite et instantanée, mais reste un peu synthétique. Tu peux activer
          <strong>Gemini 3.8 Flash TTS</strong> (voix neuronale de qualité studio adaptée au français naturel) avec ta propre clé Google AI Studio.
        </p>

        <div class="engine-grid">
          <button type="button" class="vm-engine-btn engine-option ${!useGemini ? 'active' : ''}" data-engine="browser">
            <span class="text-sm font-semibold">Navigateur (Gratuit)</span>
            <span class="text-xs muted">Instantanée, sans clé. Astuce : sur Edge, choisis « Denise » ou « Henri » (Natural).</span>
          </button>
          <button type="button" class="vm-engine-btn engine-option ${useGemini ? 'active' : ''}" data-engine="gemini">
            <span class="text-sm font-semibold">Gemini 3.8 TTS (IA)</span>
            <span class="text-xs muted">Voix neuronale de studio en français réel. Mise en cache et préchargée.</span>
          </button>
        </div>

        <div id="vm-gemini-fields" class="stack-sm">
          <div>
            <label for="vm-api-key" class="field-label">Clé API Google AI Studio (optionnelle)</label>
            <div class="row" style="gap:6px;flex-wrap:nowrap;">
              <input id="vm-api-key" type="${voiceModalShowKey ? 'text' : 'password'}" value="${esc(cfg.apiKey)}" placeholder="AIza..." autocomplete="off" spellcheck="false" class="text-input" style="flex:1;min-width:0;" />
              <button type="button" id="vm-toggle-key-btn" class="btn btn-secondary btn-sm">${voiceModalShowKey ? 'Masquer' : 'Voir'}</button>
            </div>
            <div class="text-xs muted" style="margin-top:5px;">
              Crée ou copie ta clé sur <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" class="text-link">aistudio.google.com/apikey</a>.
              Elle reste stockée <strong>uniquement dans ce navigateur</strong> et ne passe jamais par notre serveur.
            </div>
          </div>

          <div class="grid-2" style="gap:10px;">
            <div>
              <label for="vm-model" class="field-label">Modèle Gemini TTS</label>
              <select id="vm-model" class="select-full">
                ${GEMINI_TTS_MODELS.map((m) => `<option value="${esc(m.id)}" ${cfg.model === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label for="vm-voice" class="field-label">Voix en français</label>
              <select id="vm-voice" class="select-full">
                ${GEMINI_TTS_VOICES.map((v) => `<option value="${esc(v.id)}" ${cfg.voice === v.id ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        ${voiceModalFeedback
          ? `<div class="notice-bar ${voiceModalFeedback.kind === 'ok' ? 'ok' : voiceModalFeedback.kind === 'err' ? 'err' : ''}">${esc(voiceModalFeedback.text)}</div>`
          : ''}

        <div class="row-between" style="padding-top:4px;">
          <div class="row" style="gap:8px;">
            <button type="button" id="vm-test-btn" class="btn btn-secondary btn-sm" ${voiceModalTesting ? 'disabled' : ''}>
              ${voiceModalTesting ? ICONS.loader : ICONS.volume}<span>${voiceModalTesting ? 'Test en cours...' : 'Tester la voix'}</span>
            </button>
            ${cfg.apiKey ? `<button type="button" id="vm-clear-key-btn" class="text-link muted text-xs">Effacer la clé</button>` : ''}
          </div>
          <div class="row" style="gap:8px;">
            <button type="button" id="vm-save-btn" class="btn btn-primary btn-sm">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('vm-close-btn')?.addEventListener('click', closeVoiceModal);
  document.getElementById('voice-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'voice-modal-backdrop') closeVoiceModal();
  });

  const readModalInputs = () => ({
    apiKey: (document.getElementById('vm-api-key')?.value || '').trim(),
    model: document.getElementById('vm-model')?.value || cfg.model,
    voice: document.getElementById('vm-voice')?.value || cfg.voice
  });

  const syncListeningVoicePill = () => {
    const pill = document.getElementById('rl-voice-config-btn');
    if (pill) {
      const active = isGeminiTtsActive();
      pill.classList.toggle('active', active);
      pill.textContent = active ? `Gemini · ${getGeminiConfig().voice}` : 'Voix IA';
    }
    if (state.tab === 'listening') updateListeningConsoleTextOnly();
  };

  document.querySelectorAll('.vm-engine-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wantGemini = btn.dataset.engine === 'gemini';
      const vals = readModalInputs();
      voiceModalEngine = wantGemini ? 'gemini' : 'browser';
      if (wantGemini && !vals.apiKey) {
        saveGeminiConfig({ ...vals, enabled: false });
        voiceModalFeedback = {
          kind: 'info',
          text: 'Colle d’abord ta clé Google AI Studio ci-dessous puis clique sur Enregistrer ou Tester la voix.'
        };
      } else {
        saveGeminiConfig({ ...vals, enabled: wantGemini });
        voiceModalFeedback = {
          kind: 'ok',
          text: wantGemini ? 'Voix IA Gemini 3.8 activée.' : 'Voix gratuite du navigateur active (ta clé reste enregistrée).'
        };
      }
      renderChrome();
      syncListeningVoicePill();
      renderVoiceModal();
    });
  });

  document.getElementById('vm-toggle-key-btn')?.addEventListener('click', () => {
    voiceModalShowKey = !voiceModalShowKey;
    const inp = document.getElementById('vm-api-key');
    const toggleBtn = document.getElementById('vm-toggle-key-btn');
    if (inp) {
      inp.type = voiceModalShowKey ? 'text' : 'password';
      inp.focus();
    }
    if (toggleBtn) toggleBtn.textContent = voiceModalShowKey ? 'Masquer' : 'Voir';
  });

  document.getElementById('vm-clear-key-btn')?.addEventListener('click', () => {
    clearGeminiKey();
    voiceModalEngine = 'browser';
    voiceModalFeedback = { kind: 'info', text: 'Clé effacée du navigateur. Retour à la voix du navigateur.' };
    renderChrome();
    syncListeningVoicePill();
    renderVoiceModal();
  });

  document.getElementById('vm-test-btn')?.addEventListener('click', async () => {
    const vals = readModalInputs();
    if (voiceModalEngine === 'browser' || !vals.apiKey) {
      saveGeminiConfig({ ...vals, enabled: false });
      speakFr('Bonjour ! On pratique le français naturel ensemble.');
      voiceModalFeedback = { kind: 'info', text: 'Lecture d’un extrait avec la voix du navigateur.' };
      renderChrome();
      syncListeningVoicePill();
      renderVoiceModal();
      return;
    }
    saveGeminiConfig({ ...vals, enabled: true });
    voiceModalTesting = true;
    voiceModalFeedback = { kind: 'info', text: 'Génération de l’extrait audio avec Gemini 3.8 TTS...' };
    renderVoiceModal();
    try {
      await testGeminiVoiceConnection('Bonjour ! Franchement, avec une bonne voix, le français devient beaucoup plus naturel.');
      voiceModalEngine = 'gemini';
      voiceModalFeedback = { kind: 'ok', text: `Voix Gemini (${vals.voice}) prête et activée.` };
    } catch (err) {
      saveGeminiConfig({ enabled: false });
      voiceModalEngine = 'browser';
      voiceModalFeedback = {
        kind: 'err',
        text: `Erreur Gemini TTS : ${err?.message || 'vérifie ta clé Google AI Studio'}.`
      };
    } finally {
      voiceModalTesting = false;
      renderChrome();
      syncListeningVoicePill();
      renderVoiceModal();
    }
  });

  document.getElementById('vm-save-btn')?.addEventListener('click', () => {
    const vals = readModalInputs();
    // Respect explicit engine choice instead of forcing Gemini ON whenever a key is stored
    const shouldEnable = voiceModalEngine === 'gemini' && Boolean(vals.apiKey);
    saveGeminiConfig({ ...vals, enabled: shouldEnable });
    renderChrome();
    syncListeningVoicePill();
    closeVoiceModal();
  });
}

// ============================================================================
// SRS QUEUE, DAILY NEW-CARD PACING & METRICS
// ============================================================================
function getCardSRS(id) {
  return state.srs[id] || { reps: 0, interval: 0, ease: 2.5, dueTs: 0, mastered: false, lapses: 0 };
}

function getDueCards(filterCat) {
  const now = Date.now();
  return CARDS.filter((c) => {
    if (filterCat && filterCat !== 'all' && c.cat !== filterCat) return false;
    return getCardSRS(c.id).dueTs <= now;
  }).sort((a, b) => {
    const sa = getCardSRS(a.id);
    const sb = getCardSRS(b.id);
    const aLapsed = isRetry(sa);
    const bLapsed = isRetry(sb);
    if (aLapsed && !bLapsed) return -1;
    if (!aLapsed && bLapsed) return 1;

    const aReview = sa.reps > 0;
    const bReview = sb.reps > 0;
    if (aReview && !bReview) return -1;
    if (!aReview && bReview) return 1;
    if (aReview && bReview) return (sa.dueTs || 0) - (sb.dueTs || 0);

    return String(a.impact || '').localeCompare(String(b.impact || ''));
  });
}

function initSrsQueue(extraNew = 0) {
  if (extraNew > 0) srsExtraNewUnlocked += extraNew;
  else srsExtraNewUnlocked = 0;

  const allDue = getDueCards(state.srsFilter);
  const m = computeMetrics();
  const dailyNewLimit = newCardAllowance(m.cardsPerDay, dayPractice(state.practice, state.currentDay).introduced.length, srsExtraNewUnlocked);

  const reviewsAndLapses = [];
  const newCards = [];

  for (const c of allDue) {
    const s = getCardSRS(c.id);
    const isReviewOrLapse = s.reps > 0 || isRetry(s);
    if (isReviewOrLapse) reviewsAndLapses.push(c);
    else newCards.push(c);
  }

  const focus = DAILY_MISSIONS[(state.currentDay - 1) % DAILY_MISSIONS.length].focus;
  newCards.sort((a, b) => Number(b.cat === focus) - Number(a.cat === focus));
  const keptNew = newCards.slice(0, dailyNewLimit);
  srsHiddenNewCount = Math.max(0, newCards.length - keptNew.length);
  srsQueue = [...reviewsAndLapses, ...keptNew];
  srsFlipped = false;
}

function markDayTask(taskKey, completed) {
  const d = state.currentDay;
  if (!state.completedDays[d]) {
    state.completedDays[d] = { listening: false, srs: false, builder: false, mission: false };
  }
  state.completedDays[d][taskKey] = Boolean(completed);
  touchLocalState();
  if (auth.currentUser && !isResetting) {
    saveActivityLogDoc(auth.currentUser.uid, 'daily_task', `${d}_${taskKey}`, completed ? 100 : 0, Boolean(completed)).catch(() => {});
  }
}

function rateCard(cardId, quality) {
  if (isRatingCard) return;
  isRatingCard = true;
  try {
    const current = getCardSRS(cardId);
    const nextMeta = computeNextSchedule(current, quality, Date.now());
    if (!current.reps && !isRetry(current)) {
      registerPractice(state.practice, state.currentDay, 'introduced', cardId);
    }
    state.srs[cardId] = nextMeta;

    // Only count successful recall (q >= 2) toward daily SRS completion
    if (Number(quality) >= 2) {
      const srsSessionDone = registerPractice(state.practice, state.currentDay, 'cards', cardId);
      if (srsSessionDone >= 5 && !state.completedDays[state.currentDay]?.srs) {
        markDayTask('srs', true);
      }
    }

    touchLocalState();
    if (auth.currentUser && !isResetting) {
      saveSrsReviewDoc(auth.currentUser.uid, cardId, nextMeta).catch(() => {});
    }

    srsQueue.shift();
    srsFlipped = false;
    render();

    // In Listening-First mode, automatically play the next card's audio prompt
    if (state.srsMode === 'listen' && srsQueue[0]) {
      speakFr(getCardAudioFr(srsQueue[0]));
    }
  } finally {
    isRatingCard = false;
  }
}

function computeMetrics(now = Date.now()) {
  const totalCards = CARDS.length;
  const dueByCat = { all: 0 };
  let masteredCount = 0;
  const byCat = {};
  Object.keys(CATEGORIES).forEach((k) => {
    byCat[k] = { total: 0, mastered: 0 };
  });

  CARDS.forEach((c) => {
    if (!byCat[c.cat]) byCat[c.cat] = { total: 0, mastered: 0 };
    byCat[c.cat].total += 1;
    if (getCardSRS(c.id).dueTs <= now) {
      dueByCat.all++;
      dueByCat[c.cat] = (dueByCat[c.cat] || 0) + 1;
    }
    if (getCardSRS(c.id).mastered) {
      masteredCount += 1;
      byCat[c.cat].mastered += 1;
    }
  });

  const cardsPerDay = Math.max(3, Math.ceil((totalCards - masteredCount) / Math.max(1, state.daysLeft - state.currentDay + 1)));

  return {
    totalCards,
    masteredCount,
    dueByCat,
    byCat,
    cardsPerDay
  };
}

// ============================================================================
// TACTILE UI HELPERS: SVG PROGRESS RINGS & CELEBRATION BURST
// ============================================================================
function progressRingSvg(pct, valText, subText, size = 88, stroke = 8) {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - safePct / 100);
  return `
    <div class="ring-wrap" style="width:${size}px;height:${size}px;" aria-hidden="true">
      <svg class="ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" />
        <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
      </svg>
      <div class="ring-center">
        <span class="ring-val">${esc(valText)}</span>
        ${subText ? `<span class="ring-sub">${esc(subText)}</span>` : ''}
      </div>
    </div>
  `;
}

function triggerCelebration(originEl) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const rect = originEl?.getBoundingClientRect?.();
  const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const cy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.35;
  const colors = ['#2563eb', '#ea5837', '#0f9d68', '#f59e0b', '#3b5bdb', '#c8375a'];
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  for (let i = 0; i < 14; i++) {
    const dot = document.createElement('span');
    dot.className = 'confetti-dot';
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
    const dist = 46 + Math.random() * 64;
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
    dot.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 18)}px`);
    dot.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 320)}deg`);
    layer.appendChild(dot);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 780);
}

// ============================================================================
// CHROME RENDERING (MEMOIZED AUTH SLOT TO PREVENT AVATAR FLICKER)
// ============================================================================
function renderChrome() {
  const m = computeMetrics();
  const rateText = formatRateLabel(state.speechRate);

  if (document.body) {
    document.body.dataset.module = state.tab || 'sprint';
  }
  const streakVal = document.getElementById('sidebar-streak-val');
  if (streakVal) streakVal.textContent = `${state.streak}j`;

  const daysEl = document.getElementById('days-left-badge');
  if (daysEl) daysEl.textContent = String(state.daysLeft);
  const mobileDays = document.getElementById('mobile-days-label');
  if (mobileDays) mobileDays.textContent = `${state.daysLeft}j`;
  const mobileDaysVal = document.getElementById('mobile-days-val');
  if (mobileDaysVal) mobileDaysVal.textContent = String(state.daysLeft);
  const mobileSpeedLbl = document.getElementById('mobile-speed-label');
  if (mobileSpeedLbl) mobileSpeedLbl.textContent = `· ${rateText}`;

  const dayPill = document.getElementById('nav-day-pill');
  if (dayPill) dayPill.textContent = `J${state.currentDay}`;
  const duePill = document.getElementById('nav-due-pill');
  if (duePill) duePill.textContent = String(m.dueByCat.all);
  const audioPill = document.getElementById('nav-audio-pill');
  if (audioPill) audioPill.textContent = `${Object.keys(state.completedListening).length}/${LISTENING_STORIES.length}`;

  const speedBtn = document.getElementById('toggle-speed-btn');
  if (speedBtn) speedBtn.textContent = rateText;

  document.querySelectorAll('.mobile-speed-opt').forEach((btn) => {
    const sp = parseFloat(btn.dataset.speed);
    const active = Math.abs(state.speechRate - sp) < 0.04;
    btn.classList.toggle('btn-ink', active);
    btn.classList.toggle('btn-secondary', !active);
  });

  const gCfg = getGeminiConfig();
  const gActive = isGeminiTtsActive();
  const badgeEl = document.getElementById('voice-engine-badge');
  if (badgeEl) {
    badgeEl.textContent = gActive ? gCfg.voice : 'Inactive';
    badgeEl.classList.toggle('active', gActive);
  }
  const mobVoiceLbl = document.getElementById('mobile-voice-label');
  if (mobVoiceLbl) {
    mobVoiceLbl.textContent = gActive ? 'IA' : 'Voix';
  }

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.setAttribute('aria-selected', btn.dataset.tab === state.tab ? 'true' : 'false');
  });

  // Memoize auth slot rendering so Google avatar <img> never flickers on re-renders
  const authKey = currentUser
    ? `u:${currentUser.uid}|${currentUser.displayName || ''}|${currentUser.email || ''}|${currentUser.photoURL || ''}`
    : 'guest';

  if (authKey !== lastAuthRenderKey) {
    lastAuthRenderKey = authKey;
    const authSlot = document.getElementById('auth-slot');
    const mobileAuthSlot = document.getElementById('mobile-auth-slot');


    if (currentUser) {
      const firstName = (currentUser.displayName || currentUser.email || 'Compte').split(' ')[0];
      const safePhoto =
        typeof currentUser.photoURL === 'string' && /^https:\/\//i.test(currentUser.photoURL)
          ? currentUser.photoURL
          : '';
      const avatarHtml = safePhoto
        ? `<img src="${esc(safePhoto)}" alt="" class="user-avatar" referrerpolicy="no-referrer" />`
        : '';
      if (authSlot) {
        authSlot.innerHTML = `
          <div class="user-row">
            <div class="user-identity">${avatarHtml}<span class="user-name">${esc(firstName)}</span></div>
            <button id="sign-out-btn" type="button" class="text-link muted text-xs">Déconnexion</button>
          </div>
        `;
      }
      if (mobileAuthSlot) {
        mobileAuthSlot.innerHTML = `
          <div class="row" style="gap:6px;flex-wrap:nowrap;">
            ${avatarHtml}
            <button id="mobile-sign-out-btn" type="button" class="text-link muted text-xs">Quitter</button>
          </div>
        `;
      }
      document.getElementById('sign-out-btn')?.addEventListener('click', () => signOutUser().catch(() => {}));
      document.getElementById('mobile-sign-out-btn')?.addEventListener('click', () => signOutUser().catch(() => {}));
    } else {
      if (authSlot) {
        authSlot.innerHTML = `<button id="sign-in-btn" type="button" class="btn btn-ink btn-sm" style="width:100%;">Se connecter avec Google</button>`;
      }
      if (mobileAuthSlot) {
        mobileAuthSlot.innerHTML = `<button id="mobile-sign-in-btn" type="button" class="btn btn-ink btn-sm">Connexion</button>`;
      }
      document.getElementById('sign-in-btn')?.addEventListener('click', () => triggerGoogleSignIn());
      document.getElementById('mobile-sign-in-btn')?.addEventListener('click', () => triggerGoogleSignIn());
    }
  }

  const syncStatus = document.getElementById('sync-status-text');
  syncStatus.hidden = !navigator.onLine || !document.getElementById('storage-notice').hidden;
  syncStatus.textContent = currentUser
    ? 'Compte connecté · ' + (currentUser.email || currentUser.displayName || 'Google')
    : 'Progression locale. Connecte-toi avec Google pour synchroniser tes appareils.';

  const noticeSlot = document.getElementById('auth-notice-slot');
  if (noticeSlot) {
    if (authNotice) {
      const cls = authNotice.kind === 'error' ? 'err' : '';
      const standalone = getStandaloneUrl();
      noticeSlot.innerHTML = `
        <div class="notice-bar ${cls} row-between" role="alert">
          <span>${esc(authNotice.text)}</span>
          <div class="row">
            ${authNotice.showStandaloneLink ? `<a href="${esc(standalone)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Ouvrir dans le navigateur</a>` : ''}
            <button id="dismiss-notice-btn" type="button" class="text-link muted text-xs">Fermer</button>
          </div>
        </div>
      `;
      document.getElementById('dismiss-notice-btn')?.addEventListener('click', () => {
        authNotice = null;
        renderChrome();
      });
    } else {
      noticeSlot.innerHTML = '';
    }
  }
}

// ============================================================================
// VIEW 1: AUJOURD'HUI (PARCOURS 6 MOIS · PLAN EDITORIAL)
// ============================================================================
function nextStepButton() {
  const { next } = dailyPlan(state.dailyMinutes, state.completedDays[state.currentDay]);
  const style = 'btn btn-ink btn-sm';
  if (next === 'srs') {
    return `<button type="button" class="jump-srs-btn ${style}" data-cat="all">Réviser les cartes ${ICONS.arrowRight}</button>`;
  }
  const label = next === 'builder' ? 'Construire des phrases' : next === 'mission' ? 'Relever le défi' : 'Voir ma séance';
  return `<button type="button" class="jump-tab-btn ${style}" data-goto="${next === 'builder' ? 'builder' : 'sprint'}" ${next === 'mission' ? 'data-challenge' : ''}>${label} ${ICONS.arrowRight}</button>`;
}

function renderSprintView() {
  const m = computeMetrics();
  const phase = getCurrentPhase(state.currentDay, state.daysLeft);
  const scene = suggestDialogue(SCENARIOS, phase.month, state.currentDay, state.completedScenarios);
  const suggested = suggestStory(LISTENING_STORIES, phase.month, state.completedListening);
  const mission = DAILY_MISSIONS[(state.currentDay - 1) % DAILY_MISSIONS.length];
  const dayTasks = state.completedDays[state.currentDay] || { listening: false, srs: false, builder: false, mission: false };
  const { next, done, remaining, durations } = dailyPlan(state.dailyMinutes, dayTasks);
  const practice = dayPractice(state.practice, state.currentDay);
  const todayBuilderCount = practice.exercises.length;
  const progressPct = Math.round(100 * m.masteredCount / m.totalCards);
  const sessionPct = Math.round((done / 4) * 100);

  return `
    <div class="stack-lg">
      <!-- Interactive Hero Card with SVG Progress Ring -->
      <header class="stack-sm">
        <div class="row-between">
          <span class="eyebrow">Mois ${phase.month}/6 · Jour ${state.currentDay} sur ${state.daysLeft} · ${esc(phase.level)}</span>
          <div class="row" style="gap:6px;">
            <button type="button" id="prev-day-btn" class="icon-btn" aria-label="Jour précédent" ${state.currentDay <= 1 ? 'disabled' : ''}>${ICONS.chevronLeft}</button>
            <button type="button" id="next-day-btn" class="icon-btn" aria-label="Jour suivant" ${state.currentDay >= state.daysLeft ? 'disabled' : ''}>${ICONS.chevronRight}</button>
          </div>
        </div>
        <div class="hero-studio-card">
          ${progressRingSvg(sessionPct, `${done}/4`, 'séance', 90, 8)}
          <div class="stack-sm">
            <h1 class="display-title">${renderInteractiveFr(mission.title.replaceAll('« ', '« ').replaceAll(' »', ' »'))}</h1>
            <div class="session-status" role="status">
              <div class="session-marks" aria-hidden="true">
                ${Object.keys(durations).map(key => `<i class="${dayTasks[key] ? 'complete' : key === next ? 'current' : ''}"></i>`).join('')}
              </div>
              <span>${done === 4 ? 'Séance terminée' : `${done} sur 4 · Environ ${remaining} min restantes`}</span>
            </div>
            ${done === 4 ? state.currentDay < state.daysLeft
              ? `<button class="btn btn-ink" type="button" id="continue-day">Passer au jour ${state.currentDay + 1} ${ICONS.arrowRight}</button>`
              : '<p class="text-sm font-semibold" style="margin:0;color:var(--success);">Bravo, tu as terminé la séance du dernier jour !</p>' : ''}
          </div>
          <div class="hero-art-box">
            <img src="/paris.svg" alt="" width="330" height="165" />
          </div>
        </div>
      </header>

      <!-- Tactile Color-Coded Session Cards -->
      <section class="stack-sm">
        <div class="row-between">
          <h2 class="section-title">Ma séance</h2>
          <div class="row session-length" role="group" aria-label="Durée de la séance">
            ${[...new Set([15, 20, 30, 45, 60, state.dailyMinutes])].sort((a,b) => a-b).map(mins =>
              `<button type="button" class="mins-btn" aria-label="${mins} minutes" aria-pressed="${state.dailyMinutes === mins}" data-mins="${mins}">${mins}<span class="minute-unit"> min</span></button>`
            ).join('')}
          </div>
        </div>

        <div class="session-cards-grid">
          <div class="session-card ${dayTasks.listening ? 'done' : next === 'listening' ? 'is-next' : ''}" data-mod="listening">
            <div class="row-between" style="align-items:flex-start;">
              <div class="row" style="gap:10px;align-items:flex-start;flex:1;min-width:0;flex-wrap:nowrap;">
                <span class="session-card-icon" aria-hidden="true">${dayTasks.listening ? ICONS.check : ICONS.volume}</span>
                <div class="stack-xs" style="gap:3px;min-width:0;">
                  <span class="session-card-title">Écoute et répétition</span>
                  <span class="text-xs muted">${suggested ? esc(suggested.title) + ' · ' : ''}Écoute sans texte, puis répète à voix haute.</span>
                </div>
              </div>
              <input type="checkbox" class="day-task-cb ruled-check" aria-label="Valider Écoute et répétition" data-task="listening" ${dayTasks.listening ? 'checked' : ''} />
            </div>
            <div class="session-card-footer">
              <span class="mono text-xs muted">${durations.listening} min</span>
              <button type="button" class="jump-tab-btn btn ${next === 'listening' ? 'btn-primary session-card-btn' : 'btn-secondary'} btn-sm" data-goto="listening" data-story="${suggested?.id || activeStoryId}">Écouter</button>
            </div>
          </div>

          <div class="session-card ${dayTasks.srs ? 'done' : next === 'srs' ? 'is-next' : ''}" data-mod="srs">
            <div class="row-between" style="align-items:flex-start;">
              <div class="row" style="gap:10px;align-items:flex-start;flex:1;min-width:0;flex-wrap:nowrap;">
                <span class="session-card-icon" aria-hidden="true">${dayTasks.srs ? ICONS.check : ICONS.repeat}</span>
                <div class="stack-xs" style="gap:3px;min-width:0;">
                  <span class="session-card-title">Cartes de mémoire</span>
                  <span class="text-xs muted">Retrouve le sens de 5 expressions · ${Math.min(5, practice.cards.length)}/5</span>
                </div>
              </div>
              <input type="checkbox" class="day-task-cb ruled-check" aria-label="Valider Cartes de mémoire" data-task="srs" ${dayTasks.srs ? 'checked' : ''} />
            </div>
            <div class="session-card-footer">
              <span class="mono text-xs muted">${durations.srs} min</span>
              <button type="button" class="jump-srs-btn btn ${next === 'srs' ? 'btn-primary session-card-btn' : 'btn-secondary'} btn-sm" data-cat="all">Réviser</button>
            </div>
          </div>

          <div class="session-card ${dayTasks.builder ? 'done' : next === 'builder' ? 'is-next' : ''}" data-mod="builder">
            <div class="row-between" style="align-items:flex-start;">
              <div class="row" style="gap:10px;align-items:flex-start;flex:1;min-width:0;flex-wrap:nowrap;">
                <span class="session-card-icon" aria-hidden="true">${dayTasks.builder ? ICONS.check : ICONS.arrowRight}</span>
                <div class="stack-xs" style="gap:3px;min-width:0;">
                  <span class="session-card-title">Atelier de phrases ${todayBuilderCount > 0 ? `<span class="mono text-xs muted">(${Math.min(4, todayBuilderCount)}/4)</span>` : ''}</span>
                  <span class="text-xs muted">Construis 4 phrases naturelles en français.</span>
                </div>
              </div>
              <input type="checkbox" class="day-task-cb ruled-check" aria-label="Valider Expression" data-task="builder" ${dayTasks.builder ? 'checked' : ''} />
            </div>
            <div class="session-card-footer">
              <span class="mono text-xs muted">${durations.builder} min</span>
              <button type="button" class="jump-tab-btn btn ${next === 'builder' ? 'btn-primary session-card-btn' : 'btn-secondary'} btn-sm" data-goto="builder">Phrases</button>
            </div>
          </div>

          <div class="session-card ${dayTasks.builder ? 'done' : ''}" data-mod="roleplay">
            <div class="row-between" style="align-items:flex-start;">
              <div class="row" style="gap:10px;align-items:flex-start;flex:1;min-width:0;flex-wrap:nowrap;">
                <span class="session-card-icon" aria-hidden="true">${ICONS.play}</span>
                <div class="stack-xs" style="gap:3px;min-width:0;">
                  <span class="session-card-title">Dialogue · ${esc(scene.title)}</span>
                  <span class="text-xs muted">Ou termine ce dialogue réel (Mois ${scene.month} · ${esc(scene.level)}).</span>
                </div>
              </div>
            </div>
            <div class="session-card-footer">
              <span class="level-pill">${esc(scene.level)}</span>
              <button type="button" class="jump-tab-btn btn btn-secondary btn-sm" data-goto="roleplay" data-dialogue="${esc(scene.id)}">Dialoguer ${ICONS.arrowRight}</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Signature Dark Challenge Card -->
      <section class="dark-panel stack-sm">
        <div class="row-between">
          <span class="eyebrow">Défi du jour · ${durations.mission} min</span>
          <label class="row text-xs" style="cursor:pointer;color:var(--on-dark-muted);">
            <input type="checkbox" class="day-task-cb ruled-check" data-task="mission" ${dayTasks.mission ? 'checked' : ''} />
            <span>${dayTasks.mission ? 'Défi relevé' : 'Valider le défi'}</span>
          </label>
        </div>
        <p class="serif" style="margin:0;font-size:20px;line-height:1.45;color:var(--on-dark);">
          ${renderInteractiveFr(mission.challenge)}
        </p>
      </section>

      <details class="journal-details">
        <summary>Mon parcours <span class="mono text-xs muted">Étape ${phase.month} / 6</span></summary>
      <!-- 6-Month Progression Roadmap Strip -->
      <section class="cream-panel phase-strip stack-sm">
        <div class="row-between" style="align-items:flex-start;">
          <div class="stack-xs" style="gap:3px;flex:1;min-width:210px;">
            <span class="eyebrow">Étape ${phase.month}/6 (${esc(phase.level)})</span>
            <div class="serif" style="font-size:20px;line-height:1.25;color:var(--ink);">${renderInteractiveFr(phase.title)}</div>
            <p style="margin:0;" class="text-xs muted">${renderInteractiveFr(phase.goal)}</p>
          </div>
          <div class="row" style="gap:5px;" role="group" aria-label="Horizon du parcours">
            ${[
              { days: 30, label: '1 mois · 30j' },
              { days: 90, label: '3 mois · 90j' },
              { days: 180, label: '6 mois · 180j' }
            ]
              .map(
                (h) =>
                  `<button type="button" class="horizon-preset-btn btn btn-sm ${state.daysLeft === h.days ? 'btn-ink' : 'btn-secondary'}" data-horizon-days="${h.days}">${h.label}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="phase-grid" aria-label="Étapes du parcours">
          ${SIX_MONTH_PHASES.map((p) => {
            const isCurrent = p.month === phase.month;
            const isDone = p.month < phase.month;
            return `
              <div class="phase-step ${isCurrent ? 'current' : isDone ? 'done' : ''}" title="${esc(p.title)} (${esc(p.level)})">
                <span class="mono text-xs">${isCurrent ? `Nº ${p.month} · Actuel` : `Nº ${p.month}`}</span>
                <span class="phase-step-level mono">${esc(p.level)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>
      </details>

      <!-- Visual 5-Pillar Progress Grid -->
      <section class="stack-sm">
        <div class="row-between">
          <h2 class="section-title">Mes progrès</h2>
          <span class="mono text-xs muted">${Object.keys(state.completedListening).length}/${LISTENING_STORIES.length} écoutes · série ${state.streak}j</span>
        </div>
        <div class="cream-panel row" style="gap:16px;padding:16px 18px;">
          ${progressRingSvg(progressPct, `${progressPct}%`, 'maîtrise', 74, 7)}
          <div class="stack-xs" style="flex:1;min-width:180px;">
            <span class="font-semibold text-sm">${m.masteredCount} cartes maîtrisées sur ${m.totalCards}</span>
            <div class="hairline-progress"><div class="hairline-progress-fill" style="width:${progressPct}%"></div></div>
            <span class="text-xs muted">Clique sur un pilier ci-dessous pour réviser ses cartes SRS.</span>
          </div>
        </div>
        <div class="pillar-grid">
          ${Object.keys(CATEGORIES)
            .map((k) => {
              const cat = CATEGORIES[k];
              const stat = m.byCat[k];
              const pct = stat.total ? Math.round((stat.mastered / stat.total) * 100) : 0;
              return `
                <button type="button" class="jump-srs-btn pillar-card" data-cat="${esc(k)}" data-pillar="${esc(k)}">
                  <div class="row-between" style="width:100%;">
                    <span class="font-semibold text-sm">${esc(cat.short || cat.label)}</span>
                    <span class="mono text-xs muted">${stat.mastered}/${stat.total}</span>
                  </div>
                  <div class="pillar-bar"><div class="pillar-bar-fill" style="width:${Math.max(4, pct)}%;"></div></div>
                  <span class="text-xs muted" style="line-height:1.35;">${esc(cat.desc)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>
    </div>
  `;
}

// ============================================================================
// VIEW 2: LECTURE & AUDIO (STUDIO ÉDITORIAL)
// ============================================================================
function renderListeningView() {
  const story = getActiveStory();
  const dict = dictationState(story);
  const storyAnswers = rlAnswers[story.id] || {};
  const checked = Boolean(rlQuizChecked[story.id]);

  let quizScore = 0;
  if (checked) {
    story.questions.forEach((q, idx) => {
      if (storyAnswers[idx] === q.ans) quizScore += 1;
    });
  }

  const lineProgressPct =
    rlActiveLineIdx >= 0 ? Math.round(((rlActiveLineIdx + 1) / story.lines.length) * 100) : 0;

  return `
    <div class="stack-lg">
      <header class="stack-xs">
        <span class="eyebrow">Lecture &amp; Audio · ${esc(story.category)}</span>
        <h1 class="display-title">${renderInteractiveFr(story.title)}</h1>
        <p style="margin:0;" class="text-sm muted">${renderInteractiveFr(story.summary)}</p>
      </header>

      <!-- Story Picker -->
      <details class="track-picker">
        <summary>Choisir une histoire · ${LISTENING_STORIES.length} au choix</summary>
        <div class="track-selector">
        ${LISTENING_STORIES.map((st, idx) => {
          const active = st.id === story.id;
          const best = state.completedListening[st.id];
          const lvl = st.category.split(' · ').at(-1);
          return `
            <button type="button" class="rl-select-btn track-btn ${active ? 'active' : ''}" aria-pressed="${active}" data-id="${esc(st.id)}">
              <div class="row-between">
                <span class="row" style="gap:6px;"><span class="level-pill">${esc(lvl)}</span><span class="mono text-xs muted">${String(idx + 1).padStart(2, '0')} · ${esc(st.durationLabel)}</span></span>
                ${typeof best === 'number' ? `<span class="mono text-xs font-semibold" style="color:var(--success);">${best}%</span>` : ''}
              </div>
              <span class="text-sm font-semibold">${esc(st.title)}</span>
            </button>
          `;
        }).join('')}
        </div>
      </details>

      <!-- Sticky Dark Tactile Audio Console -->
      <section class="audio-console ${rlPlaying && !rlPaused && !rlShadowingNow ? 'is-playing' : ''}" ${rlDisplayMode === 'dict' ? 'hidden' : ''} aria-label="Lecteur audio français">
        <div class="row-between" style="gap:10px;">
          <div class="row console-controls">
            <button type="button" id="rl-play-toggle-btn" class="play-circle" aria-label="${rlPlaying && !rlPaused ? 'Mettre en pause' : 'Écouter toute l’histoire'}" title="Lecture / Pause (Espace)">
              ${rlPlaying && !rlPaused ? ICONS.pause : ICONS.play}
            </button>

            <div class="console-transport">
              <button type="button" id="rl-prev-btn" class="transport-btn" aria-label="Phrase précédente" title="Phrase précédente (←)" ${rlActiveLineIdx <= 0 ? 'disabled' : ''}>${ICONS.chevronLeft}</button>
              <button type="button" id="rl-replay-btn" class="transport-btn" aria-label="Répéter la phrase" title="Répéter la phrase (R)">${ICONS.rotate}</button>
              <button type="button" id="rl-next-btn" class="transport-btn" aria-label="Phrase suivante" title="Phrase suivante (→)" ${rlActiveLineIdx >= story.lines.length - 1 ? 'disabled' : ''}>${ICONS.chevronRight}</button>
              <button type="button" id="rl-loop-btn" class="transport-btn ${rlLoopLine ? 'active' : ''}" aria-label="Répéter la phrase en boucle" title="Répéter en boucle">${ICONS.repeat}</button>
              <button type="button" id="rl-stop-btn" class="transport-btn" aria-label="Arrêter et revenir au début" title="Arrêter" ${!rlPlaying && rlActiveLineIdx < 0 ? 'disabled' : ''}>${ICONS.stop}</button>
            </div>

            <div class="stack-xs console-info">
              <span class="row" style="gap:4px;">
                <span id="rl-console-title" role="status" class="text-sm font-medium">${rlPlaying ? `Lecture · phrase ${rlActiveLineIdx + 1} sur ${story.lines.length}` : 'Écouter toute l’histoire'}</span>
                <span class="eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              </span>
              <span id="rl-console-status" class="text-xs muted">${isGeminiTtsActive() ? `Gemini · ${esc(getGeminiConfig().voice)}` : 'Voix navigateur'} · Espace pause · ←/→ phrase · R répéter</span>
            </div>
          </div>

          <div class="row" style="gap:5px;">
            ${SPEED_STEPS.map((sp) => {
              const active = Math.abs(state.speechRate - sp) < 0.04;
              return `<button type="button" class="rl-speed-btn speed-pill ${active ? 'active' : ''}" data-speed="${sp}">${formatRateLabel(sp)}</button>`;
            }).join('')}
            <button type="button" id="rl-shadow-btn" class="speed-pill ${rlShadowPause ? 'active' : ''}" title="Ajoute une pause proportionnelle après chaque phrase pour répéter à voix haute">
              Répétition
            </button>
            <button type="button" id="rl-voice-config-btn" class="speed-pill ${isGeminiTtsActive() ? 'active' : ''}" title="Configurer la voix neuronale Gemini 3.8 TTS">
              ${isGeminiTtsActive() ? `Gemini · ${esc(getGeminiConfig().voice)}` : 'Voix IA'}
            </button>
          </div>
        </div>

        <div id="rl-shadow-cue" class="shadow-cue" hidden>
          <span class="font-medium">Répète à voix haute</span>
          <div class="shadow-bar"><div id="rl-shadow-bar-fill" class="shadow-bar-fill"></div></div>
          <span id="rl-shadow-sec" class="mono text-xs">2.5s</span>
        </div>

        <div class="hairline-progress" style="background:rgba(250,249,245,0.14);">
          <div id="rl-progress-fill" class="hairline-progress-fill" style="width:${lineProgressPct}%;"></div>
        </div>
      </section>

      <!-- Reading Mode Tabs -->
      <div class="sub-tabs reading-modes" role="group" aria-label="Mode de lecture">
        ${[
          { id: 'blind', label: 'Écoute' },
          { id: 'fr', label: 'Texte' },
          { id: 'both', label: 'Bilingue' },
          { id: 'dict', label: 'Dictée' }
        ]
          .map(
            (mode) =>
              `<button type="button" class="rl-mode-btn sub-tab ${rlDisplayMode === mode.id ? 'active' : ''}" aria-pressed="${rlDisplayMode === mode.id}" data-mode="${mode.id}">${mode.label}</button>`
          )
          .join('')}
      </div>

      <!-- Reading Canvas -->
      ${rlDisplayMode === 'dict' ? dictationPanel(story, dict.index, dict.completed) : rlDisplayMode === 'blind'
        ? `
          <div class="cream-panel stack-md" style="text-align:center;">
            <p class="serif" style="margin:0;font-size:21px;">Entraîne ton oreille avant de lire le texte.</p>
            <p style="margin:0 auto;max-width:460px;" class="text-sm muted">
              Écoute l’histoire une ou deux fois. Clique sur un numéro pour réécouter cette phrase ou utilise <strong>Voir la phrase</strong> si un passage te bloque.
            </p>
            <div class="row" style="justify-content:center;">
              <button type="button" id="rl-blind-play-btn" class="btn btn-primary btn-sm">${ICONS.play}<span>Écouter l’histoire</span></button>
              <button type="button" id="rl-blind-peek-btn" class="btn btn-secondary btn-sm">${ICONS.eye}<span>Voir la phrase actuelle</span></button>
              <button type="button" class="rl-mode-btn btn btn-secondary btn-sm" data-mode="fr">Voir tout le texte ${ICONS.arrowRight}</button>
            </div>
            <div class="row" style="justify-content:center;">
              ${story.lines
                .map(
                  (_, idx) =>
                    `<button type="button" class="rl-line-jump-btn btn btn-sm mono ${rlActiveLineIdx === idx ? 'btn-primary' : 'btn-secondary'}" data-idx="${idx}">0${idx + 1}</button>`
                )
                .join('')}
            </div>
            <div id="rl-blind-peek-slot"></div>
          </div>
        `
        : `
          <div class="stack-xs">
            <div class="text-xs muted">Clique sur n’importe quel mot ou expression pour voir son sens en espagnol et 2 exemples ; utilise le micro pour travailler ta prononciation.</div>
            <article style="border-top:1px solid var(--hairline);">
              ${story.lines
                .map((line, idx) => {
                  const isActive = rlActiveLineIdx === idx;
                  return `
                    <div class="rl-line-row reading-line ${isActive ? 'speaking' : ''}" data-idx="${idx}">
                      <div class="row-between" style="align-items:flex-start;">
                        <div style="flex:1;min-width:0;">
                          <div class="french-prose">
                            <span class="mono text-xs muted" style="margin-right:10px;">0${idx + 1}</span>${renderInteractiveFr(line.fr)}
                          </div>
                          ${rlDisplayMode === 'both' ? `<div lang="es" class="text-sm muted" style="margin-top:6px;padding-left:26px;">${esc(line.es)}</div>` : ''}
                          <div class="oral-margin-note" style="padding-left:26px;">
                            <span style="color:var(--accent);">Oral :</span> ${renderInteractiveFr(line.oralNote)}
                          </div>
                        </div>
                        <div class="line-actions">
                          <button type="button" class="rl-line-play-btn icon-btn" data-idx="${idx}" aria-label="Écouter la phrase ${idx + 1}" title="Écouter toute la phrase">${ICONS.volume}</button>
                          ${studioButton(line.fr, esc)}
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </article>
          </div>
        `}

      <!-- Glossary Chips -->
      <section class="stack-sm">
        <span class="eyebrow">Expressions clés (clique pour écouter)</span>
        <div class="row">
          ${story.glossary
            .map((g, idx) => {
              const selected = rlSelectedGloss === `${story.id}_${idx}`;
              return `<button type="button" class="rl-gloss-btn gloss-chip ${selected ? 'active' : ''}" data-idx="${idx}" data-speak="${esc(g.term)}">
                <span class="font-medium">${esc(g.term)}</span>${selected ? ` <span class="muted">· ${esc(g.meaning)}</span>` : ''}
              </button>`;
            })
            .join('')}
        </div>
      </section>

      <hr class="divider" />

      <!-- Comprehension Check (100% French with click-to-translate on every word) -->
      <section class="stack-md">
        <div class="row-between">
          <div class="stack-xs" style="gap:2px;">
            <h2 class="section-title">Vérifie ta compréhension</h2>
            <span class="text-xs muted">Questions en français : clique sur un mot si tu veux son sens en espagnol.</span>
          </div>
          ${checked ? `<span id="quiz-result" tabindex="-1" class="mono text-sm font-semibold" style="color:${quizScore === story.questions.length ? 'var(--success)' : 'var(--warning)'};">${quizScore} / ${story.questions.length} bonnes réponses</span>` : ''}
        </div>

        ${story.questions
          .map((q, qIdx) => {
            const picked = storyAnswers[qIdx];
            return `
              <div class="stack-sm" role="radiogroup" aria-label="Question ${qIdx + 1}">
                <div class="text-sm font-medium">${qIdx + 1}. ${renderInteractiveFr(q.q)}</div>
                <div class="stack-xs">
                  ${q.opts
                    .map((opt, oIdx) => {
                      let cls = '';
                      if (checked) {
                        if (oIdx === q.ans) cls = 'correct';
                        else if (picked === oIdx && oIdx !== q.ans) cls = 'wrong';
                      } else if (picked === oIdx) {
                        cls = 'picked';
                      }
                      return `<div class="rl-quiz-opt choice-row ${cls} text-sm" role="radio" tabindex="0" aria-checked="${picked === oIdx ? 'true' : 'false'}" data-q="${qIdx}" data-opt="${oIdx}"><span>${renderInteractiveFr(opt)}</span>${checked && oIdx === q.ans ? ICONS.check : ''}</div>`;
                    })
                    .join('')}
                </div>
              </div>
              ${checked && Number.isInteger(q.line) ? `<button type="button" class="rl-evidence text-link" data-line="${q.line}">Réécouter la phrase ${q.line + 1}</button>` : ''}
            `;
          })
          .join('')}

        ${checked && story.challenge ? `<div class="cream-panel stack-sm"><h3 class="section-title">À toi de parler</h3><p>${esc(story.challenge)}</p></div>` : ''}
        <div class="row">
          ${checked ? '' : `<button type="button" id="rl-check-quiz-btn" class="btn btn-primary" ${isQuizComplete(story, storyAnswers) ? '' : 'disabled'}>Vérifier et enregistrer</button>`}
          ${checked ? nextStepButton() : ''}
          ${checked ? `<button type="button" id="rl-reset-quiz-btn" class="btn btn-secondary btn-sm">${ICONS.rotate}<span>Réessayer</span></button>` : ''}
        </div>
      </section>
    </div>
  `;
}

// ============================================================================
// VIEW 3: CARTES SRS (ÉCOUTE RÉELLE + PRODUCTION + INTERVALLES 6 MOIS)
// ============================================================================
function renderSrsView(now, session) {
  const mode = notebookOpen ? 'book' : state.srsMode;
  const modes = { listen: 'Écoute FR → ES', produce: 'ES → FR', book: 'Mon carnet' };
  const header = `<header class="row-between" style="align-items:flex-end;">
    <div class="stack-xs">
      <span class="eyebrow">Répétition espacée · ${notebookOpen ? 'Vocabulaire personnel' : CARDS.length + ' blocs essentiels'}</span>
      <h1 class="display-title">Cartes SRS</h1>
    </div>
    <div class="srs-mode-switch" role="group" aria-label="Mode d’étude SRS">
      ${Object.entries(modes).map(([key, label]) => `
        <button type="button" class="srs-mode-btn ${mode === key ? 'active' : ''}"
          aria-pressed="${mode === key}" data-srs-mode="${key}">${label}</button>`).join('')}
    </div>
  </header>`;
  if (notebookOpen) {
    const schedule = delay => { retryTimer = setTimeout(render, Math.min(delay, 2147483647)); };
    return `<div class="stack-md">${header}${notebookPanel(state.notebook, { esc, session, schedule })}</div>`;
  }
  const { ready, next } = retriesFor(CARDS, state.srs, state.srsFilter, now);
  for (const card of ready) {
    if (!srsQueue.includes(card)) srsQueue.push(card);
  }
  if (!srsQueue.length && Number.isFinite(next)) {
    retryTimer = setTimeout(render, Math.min(next - now, 2147483647));
  }
  const { dueByCat } = computeMetrics(now);
  const catKeys = ['all', ...Object.keys(CATEGORIES)];
  const currentCard = srsQueue[0] || null;
  const totalInCat = state.srsFilter === 'all' ? CARDS.length : CARDS.filter((c) => c.cat === state.srsFilter).length;
  const isListenMode = state.srsMode === 'listen';

  let cardHtml = '';
  if (!currentCard) {
    cardHtml = `
      <div class="cream-panel stack-md" style="text-align:center;padding:42px 24px;">
        <h2 class="section-title">${Number.isFinite(next) ? 'Prochaine révision à ' + new Date(next).toLocaleTimeString('fr-FR') : 'Série terminée'}</h2>
        <p style="margin:0 auto;max-width:440px;" class="text-sm muted">
          ${srsHiddenNewCount > 0
            ? `Il reste ${srsHiddenNewCount} nouvelles cartes dans cette catégorie si tu veux continuer.`
            : 'Profite de cette pause pour entraîner ton oreille dans Lecture &amp; Audio.'}
        </p>
        <div class="row" style="justify-content:center;">
          ${srsHiddenNewCount > 0 ? `<button type="button" id="srs-more-new-btn" class="btn btn-primary">+10 nouvelles cartes (${srsHiddenNewCount} disponibles)</button>` : ''}
          <button type="button" id="srs-practice-all-btn" class="btn ${srsHiddenNewCount > 0 ? 'btn-secondary' : 'btn-primary'}">Réviser toutes (${totalInCat})</button>
          <button type="button" class="jump-tab-btn btn btn-secondary" data-goto="listening">Aller à Lecture &amp; Audio</button>
        </div>
      </div>
    `;
  } else {
    const catInfo = CATEGORIES[currentCard.cat];
    const cardMeta = getCardSRS(currentCard.id);
    const mainAudioFr = getCardAudioFr(currentCard);
    const oralAudioFr = getCardOralAudioFr(currentCard);
    const normLetters = (str) => normalizeAnswer(str).replace(/[^a-z0-9]/g, '');
    const hasDistinctOral = Boolean(oralAudioFr && normLetters(oralAudioFr) !== normLetters(mainAudioFr));
    const hasMetaTitle = Boolean(currentCard.audioFr && currentCard.audioFr !== currentCard.fr);

    const previewSchedules = [1, 2, 3, 4].map((q) => {
      const next = computeNextSchedule(cardMeta, q);
      return { q, label: formatScheduleLabel(next, q) };
    });

    cardHtml = `
      <div class="index-card-deck">
        <div class="index-card stack-md">
          <div class="row-between">
            <span class="eyebrow">${esc(catInfo.label)} · Pareto ${esc(currentCard.impact)}</span>
            <span class="mono text-xs muted">
              ${srsQueue.length} en session · ${isRetry(cardMeta) ? 'renfort' : cardMeta.reps > 0 ? `${cardMeta.reps} révisions` : 'nouvelle'}
            </span>
          </div>

          <!-- Prompt (Front) -->
          ${isListenMode
            ? `
              <div class="stack-sm" style="padding:10px 0 4px;">
                <span class="text-xs muted">Écoute sans lire et trouve le sens avant de révéler :</span>
                <div class="row" style="gap:10px;">
                  <button type="button" class="speak-btn play-circle" data-speak="${esc(mainAudioFr)}" aria-label="Écouter la phrase en français" title="Écouter (R)">${ICONS.volume}</button>
                  ${audioBtnHtml(mainAudioFr, 'Vitesse normale', false)}
                  ${audioBtnHtml(mainAudioFr, 'Lent 0,72×', true)}
                </div>
              </div>
            `
            : `
              <div class="stack-xs" style="padding:12px 0 4px;">
                <span class="text-xs muted">Dis à voix haute en français :</span>
                <div class="display-title" style="font-size:clamp(24px,3.2vw,30px);">${esc(currentCard.es)}</div>
              </div>
            `}

          ${!srsFlipped
            ? `
              <div class="row" style="padding-top:8px;">
                <button type="button" id="srs-flip-btn" class="btn btn-primary">Révéler la réponse</button>
                ${!isListenMode ? audioBtnHtml(mainAudioFr, 'Indice audio', false) : ''}
              </div>
            `
            : `
              <hr class="divider" />
              <div class="stack-md fade-in">
                ${isListenMode ? `<div class="text-base font-medium body-text"><span class="muted text-xs mono" style="margin-right:6px;">ES</span>${esc(currentCard.es)}</div>` : ''}

                <div class="row-between" style="align-items:flex-start;">
                  <div class="stack-xs">
                    ${hasMetaTitle
                      ? `
                        <div class="display-title" style="font-size:clamp(22px,3vw,28px);color:var(--accent);">${esc(currentCard.fr)}</div>
                        <div class="french-prose" style="font-size:19px;">${renderInteractiveFr(currentCard.audioFr)}</div>
                      `
                      : `<div class="display-title" style="font-size:clamp(26px,3.5vw,34px);color:var(--accent);">${renderInteractiveFr(currentCard.fr)}</div>`}
                    <div class="row text-xs">
                      <span class="font-medium">Oral réel : ${renderInteractiveFr(currentCard.oral)}</span>
                      <span class="mono muted">/${esc(currentCard.phonetic)}/</span>
                    </div>
                  </div>
                  <div class="row">
                    ${audioBtnHtml(mainAudioFr, 'Normal', false)}
                    ${hasDistinctOral ? audioBtnHtml(oralAudioFr, 'Oral', false) : ''}
                    ${audioBtnHtml(mainAudioFr, 'Lent', true)}
                  </div>
                </div>

                <div class="examples-stack">
                  <div class="example-block">
                    <div class="stack-xs" style="flex:1;min-width:0;gap:3px;">
                      <span class="example-tag">Exemple 1</span>
                      <div class="french-prose" style="font-size:17.5px;">« ${renderInteractiveFr(currentCard.exampleFr)} »</div>
                      <details class="text-xs muted"><summary>Traduction</summary><span lang="es">${esc(currentCard.exampleEs)}</span></details>
                    </div>
                    ${audioIconBtnHtml(currentCard.exampleFr, 'Écouter l’exemple 1', false)}
                  </div>
                  ${currentCard.example2Fr
                    ? `
                      <div class="example-block">
                        <div class="stack-xs" style="flex:1;min-width:0;gap:3px;">
                          <span class="example-tag">Exemple 2</span>
                          <div class="french-prose" style="font-size:17.5px;">« ${renderInteractiveFr(currentCard.example2Fr)} »</div>
                          <details class="text-xs muted"><summary>Traduction</summary><span lang="es">${esc(currentCard.example2Es)}</span></details>
                        </div>
                        ${audioIconBtnHtml(currentCard.example2Fr, 'Écouter l’exemple 2', false)}
                      </div>
                    `
                    : ''}
                </div>

                <p style="margin:0;" class="text-sm body-text">
                  <strong style="color:var(--ink);">Astuce :</strong> ${renderInteractiveFr(currentCard.tip)}
                </p>

                <div class="stack-xs" style="padding-top:4px;">
                  <span class="text-xs muted">Comment t’en es-tu souvenu ?</span>
                  <div class="grade-grid">
                    <button type="button" class="srs-rate-btn grade-btn g1" data-q="1">
                      <span class="text-sm font-medium">1 · À revoir</span>
                      <span class="mono text-xs muted">${esc(previewSchedules[0].label)}</span>
                    </button>
                    <button type="button" class="srs-rate-btn grade-btn g2" data-q="2">
                      <span class="text-sm font-medium">2 · Difficile</span>
                      <span class="mono text-xs muted">${esc(previewSchedules[1].label)}</span>
                    </button>
                    <button type="button" class="srs-rate-btn grade-btn g3" data-q="3">
                      <span class="text-sm font-medium">3 · Bien</span>
                      <span class="mono text-xs muted">${esc(previewSchedules[2].label)}</span>
                    </button>
                    <button type="button" class="srs-rate-btn grade-btn g4" data-q="4">
                      <span class="text-sm font-medium">4 · Maîtrisée</span>
                      <span class="mono text-xs muted">${esc(previewSchedules[3].label)}</span>
                    </button>
                  </div>
                </div>
              </div>
            `}
        </div>
      </div>
    `;
  }

  const srsTodayCount = dayPractice(state.practice, state.currentDay).cards.length;
  const srsGoalPct = Math.min(100, Math.round((srsTodayCount / 5) * 100));
  const srsGoalDone = Boolean(state.completedDays[state.currentDay]?.srs) || srsTodayCount >= 5;

  return `<div class="stack-md">${header}
      <div class="sub-tabs">
        ${catKeys
          .map((k) => {
            const label = k === 'all' ? 'Tout' : CATEGORIES[k].short;
            const due = dueByCat[k] || 0;
            const active = state.srsFilter === k;
            return `<button type="button" class="srs-cat-btn sub-tab ${active ? 'active' : ''}" data-cat="${esc(k)}">${esc(label)} <span class="mono text-xs muted">${due}</span></button>`;
          })
          .join('')}
      </div>

      <div class="goal-strip ${srsGoalDone ? 'is-complete' : ''}">
        <div class="goal-strip-meta">
          <span class="text-xs font-semibold">${srsGoalDone ? 'Objectif SRS du jour atteint' : 'Objectif du jour · Cartes SRS'}</span>
          <div class="row" style="gap:10px;">
            <span class="mono text-xs muted">${Math.min(5, srsTodayCount)}/5 cartes</span>
            ${state.completedDays[state.currentDay]?.srs ? nextStepButton() : ''}
          </div>
        </div>
        <div class="goal-strip-bar" role="progressbar" aria-valuenow="${srsGoalPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progression SRS du jour">
          <div class="goal-strip-fill" style="width:${srsGoalPct}%;"></div>
        </div>
      </div>

      ${cardHtml}

      <div class="row-between text-xs muted">
        <span class="mono">Espace retourner · 1–4 évaluer · R audio</span>
        <div class="row" style="gap:10px;">
          ${srsHiddenNewCount > 0 && currentCard ? `<button type="button" id="srs-more-new-inline-btn" class="text-link text-xs">+10 nouvelles (${srsHiddenNewCount})</button>` : ''}
          <span>Cartes réussies ce jour · ${srsTodayCount}</span>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// VIEW 4: PHRASES (CONSTRUCTION & TEXTES À TROUS)
// ============================================================================
function getFilteredExercises() {
  if (exFilter === 'all') return EXERCISES;
  if (exFilter === 'tiles') return EXERCISES.filter((e) => e.type === 'tiles');
  if (exFilter === 'cloze') return EXERCISES.filter((e) => e.type === 'cloze');
  return EXERCISES;
}

function ensureExerciseBank(ex) {
  if (!ex || ex.type !== 'tiles') return;
  if (currentBankExId !== ex.id) {
    currentBankExId = ex.id;
    currentShuffledBank = shuffle([...ex.tokens, ...(ex.distractors || [])]).map((text, idx) => ({
      uid: `${ex.id}_${idx}`,
      text
    }));
    exSelectedTokens = [];
    exFeedback = null;
  }
}

function recordBuilderSuccess(exId) {
  state.completedExercises[exId] = true;
  const count = registerPractice(state.practice, state.currentDay, 'exercises', exId);
  touchLocalState();

  if (auth.currentUser && !isResetting) {
    saveActivityLogDoc(auth.currentUser.uid, 'exercise', exId, 100, true).catch(() => {});
  }
  if (count >= 4 && !state.completedDays[state.currentDay]?.builder) {
    markDayTask('builder', true);
  }
}

function renderBuilderView() {
  const list = getFilteredExercises();
  if (exIndex >= list.length) exIndex = 0;
  const ex = list[exIndex];
  if (!ex) return '<p class="muted">Aucun exercice disponible.</p>';
  ensureExerciseBank(ex);
  const isSolved = Boolean(state.completedExercises[ex.id]);

  let bodyHtml = '';
  if (ex.type === 'tiles') {
    const selectedIds = new Set(exSelectedTokens.map((t) => t.uid));
    const available = currentShuffledBank.filter((t) => !selectedIds.has(t.uid));
    bodyHtml = `
      <div class="stack-md">
        <div class="composition-tray">
          ${exSelectedTokens.length === 0
            ? `<span class="text-xs muted">Clique sur les blocs en français ci-dessous dans l’ordre naturel (il y a 1 ou 2 intrus).</span>`
            : exSelectedTokens
                .map((t, idx) => `<button type="button" class="remove-token-btn word-tile selected" data-idx="${idx}">${esc(t.text)}</button>`)
                .join('')}
        </div>
        <div class="row">
          ${available
            .map((t) => `<button type="button" class="add-token-btn word-tile" data-uid="${esc(t.uid)}">${esc(t.text)}</button>`)
            .join('')}
        </div>
        <div class="row">
          <button type="button" id="check-tiles-btn" class="btn btn-primary" ${exSelectedTokens.length === 0 ? 'disabled' : ''}>Vérifier</button>
          <button type="button" id="clear-tiles-btn" class="btn btn-secondary btn-sm">Effacer</button>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="stack-md">
        <div class="cream-panel row french-prose" style="font-size:19px;">
          <span>${renderInteractiveFr(ex.before)}</span>
          <input id="cloze-input" type="text" value="${esc(exClozeValue)}" autocomplete="off" spellcheck="false" placeholder="..." class="text-input" style="width:175px;" />
          <span>${renderInteractiveFr(ex.after)}</span>
        </div>
        <div class="row" style="gap:6px;">
          ${['é', 'è', 'ê', 'à', 'ç', 'ô', 'ù', 'î']
            .map((ch) => `<button type="button" class="accent-key-btn keycap" data-ch="${ch}">${ch}</button>`)
            .join('')}
          <span class="text-xs muted" style="margin-left:6px;">Indice : ${renderInteractiveFr(ex.hint)}</span>
        </div>
        <div>
          <button type="button" id="check-cloze-btn" class="btn btn-primary">Vérifier</button>
        </div>
      </div>
    `;
  }

  const feedbackHtml = exFeedback
    ? `
      <div class="notice-bar ${exFeedback.ok ? 'ok' : 'err'} row-between fade-in">
        <div class="stack-xs" style="flex:1;min-width:0;">
          <div class="font-semibold" style="color:${exFeedback.ok ? 'var(--success)' : 'var(--error)'};">
            ${exFeedback.ok ? 'Phrase naturelle en français !' : 'Vérifie la structure Pareto'}
          </div>
          <div class="french-prose" style="font-size:17px;">« ${renderInteractiveFr(exFeedback.solution)} »</div>
          <div class="text-xs body-text">${renderInteractiveFr(ex.note)}</div>
        </div>
        <div class="row">
          ${audioIconBtnHtml(exFeedback.solution, 'Écouter la solution', false)}
          ${exFeedback.ok && state.completedDays[state.currentDay]?.builder ? nextStepButton() : ''}
          <button type="button" id="next-ex-btn" class="btn btn-primary btn-sm">Suivant ${ICONS.arrowRight}</button>
        </div>
      </div>
    `
    : '';

  const exTodayCount = dayPractice(state.practice, state.currentDay).exercises.length;
  const exGoalPct = Math.min(100, Math.round((exTodayCount / 4) * 100));
  const exGoalDone = Boolean(state.completedDays[state.currentDay]?.builder) || exTodayCount >= 4;

  return `
    <div class="stack-md">
      <header class="row-between">
        <div class="stack-xs">
          <span class="eyebrow">Production active · ${Object.keys(state.completedExercises).length}/${EXERCISES.length} réussis</span>
          <h1 class="display-title">Atelier de phrases</h1>
        </div>
        <div class="row" style="gap:6px;">
          <button type="button" id="prev-ex-btn" class="icon-btn" aria-label="Précédent">${ICONS.chevronLeft}</button>
          <span class="mono text-xs muted" style="padding:0 6px;">${exIndex + 1} / ${list.length}</span>
          <button type="button" id="skip-ex-btn" class="icon-btn" aria-label="Suivant">${ICONS.chevronRight}</button>
        </div>
      </header>

      <div class="sub-tabs">
        ${[
          { id: 'all', label: 'Tous' },
          { id: 'tiles', label: 'Assembler' },
          { id: 'cloze', label: 'Compléter' }
        ]
          .map((f) => `<button type="button" class="ex-filter-btn sub-tab ${exFilter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.label}</button>`)
          .join('')}
      </div>

      <div class="goal-strip ${exGoalDone ? 'is-complete' : ''}">
        <div class="goal-strip-meta">
          <span class="text-xs font-semibold">${exGoalDone ? 'Objectif Phrases du jour atteint' : 'Objectif du jour · Atelier de phrases'}</span>
          <div class="row" style="gap:10px;">
            <span class="mono text-xs muted">${Math.min(4, exTodayCount)}/4 phrases</span>
            ${state.completedDays[state.currentDay]?.builder ? nextStepButton() : ''}
          </div>
        </div>
        <div class="goal-strip-bar" role="progressbar" aria-valuenow="${exGoalPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progression phrases du jour">
          <div class="goal-strip-fill" style="width:${exGoalPct}%;"></div>
        </div>
      </div>

      <section class="index-card stack-md">
        <div class="row-between">
          <div class="row" style="gap:8px;">
            <span class="eyebrow">${esc(CATEGORIES[ex.cat].label)}</span>
            ${ex.level ? `<span class="level-pill">${esc(ex.level)}</span>` : ''}
          </div>
          ${isSolved ? `<span class="row text-xs font-medium" style="color:var(--success);">${ICONS.check}<span>Réussi</span></span>` : ''}
        </div>
        <div class="display-title" style="font-size:clamp(22px,3vw,28px);">${renderInteractiveFr(ex.promptEs)}</div>
        ${bodyHtml}
        ${feedbackHtml}
      </section>
    </div>
  `;
}

// ============================================================================
// VIEW 5: SIMULATEUR DE DIALOGUES (IMMERSION EN FRANÇAIS)
// ============================================================================
function renderRoleplayView() {
  const { scenario, history, oral, translated, pending, turns, choices, review } = dialogue;
  const completed = SCENARIOS.filter(sc => state.completedScenarios[sc.id] != null).length;
  const translation = text => translated ? `<div lang="es" class="text-sm muted">${esc(text)}</div>` : '';
  const draftNote = text => text ? `<div class="rp-note text-sm"><span class="eyebrow">Ton brouillon</span><p>${esc(text)}</p></div>` : '';
  const index = history.length;
  const turn = turns[index];
  const line = currentLine(dialogue);
  const result = dialogueResult(dialogue);
  const grade = score => ['À retravailler', 'Réponse partielle', 'Réponse adaptée'][score];

  return `
    <div class="stack-md dialogue">
      <details class="rp-picker">
        <summary>Dialogues <span class="mono text-xs muted">${completed}/${SCENARIOS.length} terminés</span></summary>
        ${[...SCENARIOS].sort((a,b) => a.month - b.month).map(sc => {
          const best = state.completedScenarios[sc.id];
          return `<button type="button" class="rp-select-btn" data-id="${sc.id}" aria-current="${sc === scenario}">
            <span class="mono text-xs">Mois ${sc.month}</span>
            <span>${esc(sc.title)}</span>
            <span class="mono text-xs">${best == null ? esc(sc.level) : best + ' %'}</span>
          </button>`;
        }).join('')}
      </details>
      <header class="stack-xs">
        <div class="row-between">
          <span class="eyebrow">Mois ${scenario.month} · ${esc(scenario.level)}</span>
          ${result ? '' : '<button type="button" id="rp-restart-btn" class="text-link muted text-xs">Recommencer</button>'}
        </div>
        <h1 class="display-title" id="rp-title" tabindex="-1">${renderInteractiveFr(scenario.title)}</h1>
        <p class="text-sm muted">${renderInteractiveFr(scenario.context)}</p>
      </header>

      <div class="row rp-settings">
        <button type="button" id="rp-toggle-oral" aria-pressed="${oral}" class="btn btn-secondary btn-sm">Registre · ${oral ? 'Familier' : 'Courant'}</button>
        <button type="button" id="rp-toggle-es" aria-pressed="${translated}" class="btn btn-secondary btn-sm">Traduction ES · ${translated ? 'Visible' : 'Masquée'}</button>
      </div>

      ${result ? `
        <section class="dark-panel stack-md" tabindex="-1" id="rp-result">
          <span class="eyebrow">${review ? 'Entraînement terminé · Score initial conservé' : 'Dialogue terminé'}</span>
          <h2 class="section-title">${result.score} sur ${result.total} points</h2>
          <div class="row">
            ${result.missed.length ? `<button type="button" id="rp-retry" class="btn btn-primary">Revoir les réponses à améliorer (${result.missed.length})</button>` : ''}
            <button type="button" id="rp-replay-btn" class="btn btn-secondary">Rejouer le dialogue</button>
          </div>
        </section>
        <div class="row">${nextStepButton()}</div>`
        : `<section class="stack-md" aria-label="Échange en cours">
          <div class="goal-strip">
            <div class="goal-strip-meta">
              <span class="text-xs font-semibold">${review ? 'Révision ciblée' : 'Progression du dialogue'}</span>
              <span class="mono text-xs muted">${review ? 'Révision' : 'Tour'} ${Math.min(turns.length, index + 1)} / ${turns.length}</span>
            </div>
            <div class="goal-strip-bar" role="progressbar" aria-valuenow="${Math.round(((index + (pending ? 1 : 0)) / Math.max(1, turns.length)) * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Progression du dialogue">
              <div class="goal-strip-fill" style="width:${Math.round(((index + (pending ? 1 : 0)) / Math.max(1, turns.length)) * 100)}%;"></div>
            </div>
          </div>
          <div class="cream-panel rp-question">
            <div class="row" style="align-items:flex-start;gap:12px;flex-wrap:nowrap;">
              <span class="npc-avatar" aria-hidden="true">${esc((scenario.npcName || 'F').trim().charAt(0).toUpperCase())}</span>
              <div class="stack-sm" style="flex:1;min-width:0;">
                <span class="eyebrow">${esc(scenario.npcName)} · ${review ? 'Révision' : 'Tour'} ${index + 1}/${turns.length}</span>
                <div class="french-prose" id="rp-line" tabindex="-1">« ${renderInteractiveFr(line)} »</div>
                ${translation(turn.npcEs)}
              </div>
            </div>
            <div class="row">
              ${audioIconBtnHtml(line, 'Écouter la réplique', false)}
              ${audioBtnHtml(line, 'Au ralenti', true)}
            </div>
          </div>
          ${pending ? `
            <section id="rp-feedback" tabindex="-1" class="notice-bar rp-beat-panel ${['err','warn','ok'][pending.choice.score]} stack-sm">
              ${draftNote(pending.draft)}
              <div class="text-sm font-semibold">${grade(pending.choice.score)} · ${pending.choice.score}/2</div>
              <div class="french-prose">« ${renderInteractiveFr(pending.choice.fr)} »</div>
              ${pending.choice.score < 2 ? translation(pending.choice.es) : ''}
              <div class="text-sm">${renderInteractiveFr(pending.choice.feedback)}</div>
              ${pending.choice.score < 2 ? `<div class="stack-xs"><span class="eyebrow">Proposition</span>
                <div class="french-prose">${renderInteractiveFr(pending.model.fr)}</div></div>` : ''}
              ${translation(pending.model.es)}
              <div class="row">
                ${audioBtnHtml(pending.model.fr, 'Écouter le modèle', false)}
                ${studioButton(pending.model.fr, esc, 'Prononciation')}
                <button type="button" id="rp-continue-btn" class="btn btn-ink">
                  ${index + 1 === turns.length ? 'Voir le résultat' : 'Tour suivant'} ${ICONS.arrowRight}
                </button>
              </div>
            </section>` : !dialogue.revealed ? `
            <section class="stack-sm rp-prep">
              <h2 class="section-title">À toi de répondre</h2>
              <label class="text-sm" for="rp-draft">Réponds à voix haute. Si tu veux, note ta réponse avant de comparer.</label>
              <textarea id="rp-draft" class="text-input" rows="2" maxlength="400" placeholder="Ton brouillon en français…" spellcheck="false"></textarea>
              <div class="row-between">
                <button type="button" class="btn btn-ink" id="rp-reveal">Voir les réponses ${ICONS.arrowRight}</button>
                <span class="text-xs muted">Seul ton choix compte pour le score.</span>
              </div>
            </section>` : `
            <div class="stack-sm" id="rp-choices">
              ${draftNote(dialogue.draft.trim())}
              <span class="eyebrow">Choisis ta réponse et lis-la à voix haute</span>
              ${choices[index].map((opt, idx) => `
                <div class="rp-option-card" data-choice="${idx}">
                  <div class="rp-option-text french-prose" id="rp-option-${idx}">${renderInteractiveFr(opt.fr)}</div>
                  <button type="button" class="rp-pick-btn btn btn-secondary btn-sm" aria-describedby="rp-option-${idx}" aria-label="Choisir la réponse ${idx + 1}">Choisir</button>
                </div>`).join('')}
            </div>`}
        </section>`}

      ${history.length ? `<details class="rp-transcript" ${result ? 'open' : ''}>
        <summary>Relire les échanges (${history.length})</summary>
        ${history.map(({turn, choice, model, draft}) => `
          <div class="stack-sm">
            <span class="eyebrow">${esc(scenario.npcName)}</span>
            <div class="french-prose">${renderInteractiveFr(oral ? turn.npcOral : turn.npcFr)}</div>
            ${translation(turn.npcEs)}
            ${draftNote(draft)}
            <span class="eyebrow">Toi · ${grade(choice.score)}</span>
            <div class="french-prose">${renderInteractiveFr(choice.fr)}</div>
            ${choice.score < 2 ? translation(choice.es) : ''}
            <div class="text-sm">${renderInteractiveFr(choice.feedback)}</div>
            ${choice.score < 2 ? `<div class="french-prose">${renderInteractiveFr(model.fr)}</div>` : ''}
            ${translation(model.es)}
            <div class="row">${audioBtnHtml(model.fr, 'Écouter le modèle', false)}${studioButton(model.fr, esc, 'Prononciation')}</div>
          </div>`).join('')}
      </details>` : ''}
    </div>
  `;
}

// ============================================================================
// VIEW 6: ORAL RÉEL VS. LIVRE (GUIDE DE POCHE)
// ============================================================================
function renderGuideResultsHtml(queryStr) {
  const q = (queryStr || '').trim().toLowerCase();
  if (!q) return '';
  const filteredCards = CARDS.filter(
    (c) =>
      c.fr.toLowerCase().includes(q) ||
      (c.audioFr || '').toLowerCase().includes(q) ||
      c.oral.toLowerCase().includes(q) ||
      c.es.toLowerCase().includes(q) ||
      c.tip.toLowerCase().includes(q)
  );
  return `
    <div style="border-top:1px solid var(--hairline);">
      ${filteredCards.length === 0
        ? `<p class="text-xs muted">Aucun résultat pour « ${esc(q)} ».</p>`
        : filteredCards
            .slice(0, 12)
            .map((c) => {
              const speakText = getCardAudioFr(c);
              const frDisplay = c.audioFr ? esc(c.fr) : renderInteractiveFr(c.fr);
              return `
                <div class="ruled-row">
                  <div class="stack-xs" style="gap:2px;flex:1;min-width:0;">
                    <div><span class="serif" style="font-size:17px;">${frDisplay}</span> <span class="mono text-xs" style="color:var(--accent);">· ${renderInteractiveFr(c.oral)}</span></div>
                    <div class="text-xs muted"><em>${renderInteractiveFr(c.exampleFr)}</em><details><summary>Traduction</summary><span lang="es">${esc(c.es)}</span></details></div>
                  </div>
                  ${audioIconBtnHtml(speakText, `Écouter ${speakText}`, false)}
                </div>
              `;
            })
            .join('')}
    </div>
  `;
}

function renderGuideView() {
  return `
    <div class="stack-lg">
      <header class="stack-xs">
        <span class="eyebrow">Guide de poche en français</span>
        <h1 class="display-title">Oral réel vs. livre</h1>
        <p style="margin:0;" class="text-sm muted">Pourquoi tu comprends les textes A2 mais tu te perds dans la rue : en France, on contracte les pronoms et on supprime le « ne ». Clique sur n’importe quel mot pour voir sa traduction.</p>
      </header>

      <!-- Instant Search (Targeted DOM update — never full-page re-renders) -->
      <section class="stack-sm">
        <input id="guide-search-input" aria-label="Rechercher une expression" type="search" value="${esc(state.guideSearch)}" placeholder="Rechercher dans les ${CARDS.length} blocs (ex. carafe, métro, du coup, manquer)..." class="text-input" style="width:100%;" />
        <div id="guide-search-results">${renderGuideResultsHtml(state.guideSearch)}</div>
      </section>

      <!-- Decoder Table -->
      <section class="stack-sm">
        <h2 class="section-title">Décodeur d’écoute</h2>
        <div class="table-wrap">
          <table class="editorial-table">
            <thead>
              <tr>
                <th>Livre (A2)</th>
                <th>Rue en France</th>
                <th>Phonét.</th>
                <th>Sens (ES)</th>
                <th style="text-align:right;">Écouter</th>
              </tr>
            </thead>
            <tbody>
              ${ORAL_DECODER.map(
                (row) => `
                <tr>
                  <td class="muted">${renderInteractiveFr(row.written)}</td>
                  <td class="serif" style="font-size:17px;color:var(--ink);"><em>${renderInteractiveFr(row.spoken)}</em></td>
                  <td class="mono text-xs muted">/${esc(row.phonetic)}/</td>
                  <td><details><summary>Voir</summary><span lang="es">${esc(row.es)}</span></details></td>
                  <td style="text-align:right;">${audioIconBtnHtml(row.spoken, `Écouter l’oral : ${row.spoken}`, false)}</td>
                </tr>
              `
              ).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 4 Tenses + Cultural Rules -->
      <div class="grid-2">
        <section class="cream-panel guide-card-accent stack-sm">
          <h2 class="section-title">Les 4 temps (90 % de l’oral)</h2>
          <div class="stack-xs text-sm body-text">
            <div><strong style="color:var(--ink);">1. Présent + être en train de</strong> — Utilise <em>On</em> au lieu de <em>Nous</em>.</div>
            <div><strong style="color:var(--ink);">2. Futur proche</strong> — <em>On va manger, je vais partir</em> remplace presque toujours le futur simple.</div>
            <div><strong style="color:var(--ink);">3. Passé composé + Imparfait</strong> — Action précise (<em>j’ai fait</em>) vs. contexte (<em>c’était, j’avais</em>).</div>
            <div><strong style="color:var(--ink);">4. Conditionnel de politesse</strong> — Seulement 4 formes : <em>je voudrais, je pourrais, vous auriez, il faudrait</em>.</div>
          </div>
        </section>

        <section class="cream-panel guide-card-accent stack-sm">
          <h2 class="section-title">4 codes culturels en France</h2>
          <div class="stack-xs text-sm body-text">
            <div><strong style="color:var(--ink);">Le « Bonjour » obligatoire</strong> — Dis toujours <em>Bonjour / Bonsoir</em> avant toute question.</div>
            <div><strong style="color:var(--ink);">Tu vs. Vous</strong> — <em>Vous</em> dans les commerces et avec les inconnus ; <em>Tu</em> dans un cadre amical.</div>
            <div><strong style="color:var(--ink);">Garde le français</strong> — Si on parle vite : <em>« Pardon, j’apprends le français, un peu moins vite ? »</em></div>
            <div><strong style="color:var(--ink);">Fluidité avant perfection</strong> — Parle même si tu hésites sur <em>le/la</em> : oser parler vaut plus que le silence parfait.</div>
          </div>
        </section>
      </div>
    </div>
  `;
}

// ============================================================================
// MAIN RENDER & EVENT BINDING
// ============================================================================
function bindSpeakButtons(scopeEl = document) {
  scopeEl.querySelectorAll('.speak-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rate = btn.dataset.rate ? parseFloat(btn.dataset.rate) : undefined;
      speakFr(btn.dataset.speak, rate, btn);
    });
  });
}

function render() {
  clearTimeout(retryTimer);
  closeLexPopover(false);
  renderChrome();
  const root = document.getElementById('view-root');
  if (!root) return;

  const now = Date.now();
  const session = state.tab === 'srs' && notebookOpen ? notebookSession(state.notebook, now) : null;
  if (state.tab === 'sprint') root.innerHTML = renderSprintView();
  else if (state.tab === 'listening') root.innerHTML = renderListeningView();
  else if (state.tab === 'srs') root.innerHTML = renderSrsView(now, session);
  else if (state.tab === 'builder') root.innerHTML = renderBuilderView();
  else if (state.tab === 'roleplay') root.innerHTML = renderRoleplayView();
  else if (state.tab === 'guide') root.innerHTML = renderGuideView();

  bindViewEvents(session);
  if (state.tab === 'listening') {
    syncListeningPlaybackUI(false);
  }
}

function bindViewEvents(session) {
  const root = document.getElementById('view-root');
  if (!root) return;

  bindSpeakButtons(root);
  root.querySelectorAll('[data-studio]').forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      closeLexPopover(false);
      stopStoryPlayback();
      openStudio(btn, state.speechRate);
    };
  });

  root.querySelectorAll('.jump-srs-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopStoryPlayback(true, true);
      notebookOpen = false;
      state.srsFilter = btn.dataset.cat || 'all';
      state.tab = 'srs';
      initSrsQueue();
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });

  root.querySelectorAll('.jump-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopStoryPlayback(true, true);
      state.tab = btn.dataset.goto;
      if (state.tab === 'builder') {
        const { exercises } = dayPractice(state.practice, state.currentDay);
        exFilter = 'all';
        const start = ((state.currentDay - 1) * 4) % EXERCISES.length;
        exIndex = start;
        for (let i = 0; i < EXERCISES.length; i++) {
          const index = (start + i) % EXERCISES.length;
          if (!exercises.includes(EXERCISES[index].id)) {
            exIndex = index;
            break;
          }
        }
        currentBankExId = null;
        exFeedback = null;
        exClozeValue = '';
      }
      if (btn.dataset.dialogue && (dialogue.scenario.id !== btn.dataset.dialogue || dialogue.review || dialogueResult(dialogue))) {
        dialogue = startDialogue(SCENARIOS.find(sc => sc.id === btn.dataset.dialogue), shuffle);
      }
      if (btn.dataset.story) {
        activeStoryId = btn.dataset.story;
        if (rlQuizChecked[activeStoryId] && !state.completedDays[state.currentDay]?.listening) {
          rlQuizChecked[activeStoryId] = false;
          rlAnswers[activeStoryId] = {};
        }
        rlSelectedGloss = null;
        rlBlindPeekIdx = -1;
        rlDisplayMode = 'blind';
        rlLoopLine = false;
      }
      render();
      if (btn.hasAttribute('data-challenge')) {
        const challenge = root.querySelector('[data-task="mission"]');
        challenge.focus({ preventScroll: true });
        challenge.scrollIntoView({ block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
  });

  if (state.tab === 'sprint') {
    root.querySelectorAll('.day-task-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        const checked = cb.checked;
        markDayTask(cb.dataset.task, checked);
        render();
        const nextCb = document.querySelector(`[data-task="${cb.dataset.task}"]`);
        nextCb?.focus({ preventScroll: true });
        if (checked) triggerCelebration(nextCb);
      });
    });

    document.getElementById('continue-day')?.addEventListener('click', () => {
      document.getElementById('next-day-btn').click();
    });

    document.getElementById('prev-day-btn')?.addEventListener('click', () => {
      if (state.currentDay > 1) {
        state.currentDay -= 1;
        touchLocalState();
        syncProfileToCloud();
        render();
      }
    });

    document.getElementById('next-day-btn')?.addEventListener('click', () => {
      if (state.currentDay < state.daysLeft) {
        state.currentDay += 1;
        touchLocalState();
        syncProfileToCloud();
        render();
      }
    });

    root.querySelectorAll('.mins-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dailyMinutes = parseInt(btn.dataset.mins, 10);
        touchLocalState();
        syncProfileToCloud();
        render();
        document.querySelector('.mins-btn[aria-pressed="true"]')?.focus({ preventScroll: true });
      });
    });

    root.querySelectorAll('.horizon-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetDays = parseInt(btn.dataset.horizonDays, 10);
        if (!Number.isFinite(targetDays)) return;
        state.daysLeft = Math.min(MAX_COURSE_DAYS, Math.max(3, targetDays));
        state.courseHorizon = '6m';
        if (state.currentDay > state.daysLeft) state.currentDay = state.daysLeft;
        touchLocalState();
        syncProfileToCloud();
        render();
        root.querySelector('.journal-details').open = true;
        root.querySelector(`[data-horizon-days="${targetDays}"]`).focus();
      });
    });
  }

  if (state.tab === 'listening') {
    const story = getActiveStory();

    if (rlDisplayMode === 'dict') {
      const dict = dictationState(story);
      const key = story.id + ':' + dict.index;
      if (dictDraft.key !== key) dictDraft = { key, value: '' };
      bindDictation(root, {
        text: story.lines[dict.index].fr,
        draft: dictDraft,
        play: speakFr,
        move(delta) {
          stopStoryPlayback(true, true);
          dict.index = (dict.index + delta + story.lines.length) % story.lines.length;
          state.dictations[story.id] = dict;
          saveLocalState();
          render();
          root.querySelector('#dict-play').focus();
        },
        complete() {
          if (!dict.completed.includes(dict.index)) dict.completed.push(dict.index);
          state.dictations[story.id] = dict;
          saveLocalState();
          const counter = root.querySelector('.dictation .mono');
          if (counter) counter.textContent = `Réussites · ${dict.completed.length}/${story.lines.length}`;
          triggerCelebration(root.querySelector('#dict-form button[type="submit"]') || counter);
        }
      });
    }

    root.querySelectorAll('.rl-select-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopStoryPlayback(true, true);
        activeStoryId = btn.dataset.id;
        rlSelectedGloss = null;
        rlBlindPeekIdx = -1;
        render();
      });
    });

    document.getElementById('rl-play-toggle-btn')?.addEventListener('click', () => {
      if (rlPlaying && !rlPaused) pauseStoryPlayback();
      else if (rlPlaying && rlPaused) resumeStoryPlayback();
      else playStoryFrom(rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0);
    });

    document.getElementById('rl-stop-btn')?.addEventListener('click', () => stopStoryPlayback(false, true));

    document.getElementById('rl-prev-btn')?.addEventListener('click', () => {
      const target = Math.max(0, (rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0) - 1);
      if (rlPlaying) playStoryFrom(target);
      else playSingleStoryLine(target);
    });

    document.getElementById('rl-next-btn')?.addEventListener('click', () => {
      const target = Math.min(story.lines.length - 1, rlActiveLineIdx + 1);
      if (rlPlaying) playStoryFrom(target);
      else playSingleStoryLine(target);
    });

    document.getElementById('rl-replay-btn')?.addEventListener('click', (e) => {
      const target = rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0;
      if (rlPlaying && !rlPaused) playStoryFrom(target);
      else playSingleStoryLine(target, e.currentTarget);
    });

    document.getElementById('rl-loop-btn')?.addEventListener('click', () => {
      rlLoopLine = !rlLoopLine;
      syncListeningPlaybackUI(false);
    });

    document.getElementById('rl-shadow-btn')?.addEventListener('click', () => {
      rlShadowPause = !rlShadowPause;
      syncListeningPlaybackUI(false);
    });

    document.getElementById('rl-voice-config-btn')?.addEventListener('click', () => openVoiceModal());

    root.querySelectorAll('.rl-speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateSpeechRate(parseFloat(btn.dataset.speed));
      });
    });

    root.querySelectorAll('.rl-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (rlDisplayMode === 'dict' || btn.dataset.mode === 'dict') stopStoryPlayback(true, true);
        rlDisplayMode = btn.dataset.mode;
        if (rlDisplayMode !== 'blind') rlBlindPeekIdx = -1;
        render();
        root.querySelector('.reading-modes [aria-pressed="true"]').focus({ preventScroll: true });
      });
    });

    document.getElementById('rl-blind-play-btn')?.addEventListener('click', () => {
      playStoryFrom(rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0);
    });

    document.getElementById('rl-blind-peek-btn')?.addEventListener('click', () => {
      const target = rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0;
      rlBlindPeekIdx = rlBlindPeekIdx === target ? -1 : target;
      syncListeningPlaybackUI(false);
    });

    root.querySelectorAll('.rl-line-jump-btn').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.idx, 10);
        playSingleStoryLine(idx, el);
      });
    });

    root.querySelectorAll('.rl-line-row').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.lex-item, .line-actions')) return;
        const idx = parseInt(el.dataset.idx, 10);
        const btn = el.querySelector('.rl-line-play-btn');
        playSingleStoryLine(idx, btn || el);
      });
    });

    root.querySelectorAll('.rl-line-play-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.idx, 10);
        playSingleStoryLine(idx, btn);
      });
    });

    root.querySelectorAll('.rl-gloss-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = `${story.id}_${btn.dataset.idx}`;
        rlSelectedGloss = rlSelectedGloss === key ? null : key;
        const term = btn.dataset.speak;
        speakFr(term, undefined, btn);
        // Update glossary chips cleanly without resetting playback or scroll
        root.querySelectorAll('.rl-gloss-btn').forEach((chip) => {
          const cIdx = parseInt(chip.dataset.idx, 10);
          const g = story.glossary[cIdx];
          const sel = rlSelectedGloss === `${story.id}_${cIdx}`;
          chip.classList.toggle('active', sel);
          if (g) {
            chip.innerHTML = `<span class="font-medium">${esc(g.term)}</span>${sel ? ` <span class="muted">· ${esc(g.meaning)}</span>` : ''}`;
          }
        });
      });
    });

    const selectQuizOption = (optEl) => {
      if (rlQuizChecked[story.id]) return;
      const qIdx = parseInt(optEl.dataset.q, 10);
      const oIdx = parseInt(optEl.dataset.opt, 10);
      if (!rlAnswers[story.id]) rlAnswers[story.id] = {};
      rlAnswers[story.id][qIdx] = oIdx;
      document.getElementById('rl-check-quiz-btn').disabled = !isQuizComplete(story, rlAnswers[story.id]);
      // Targeted class & aria toggle without destroying reading state
      root.querySelectorAll(`.rl-quiz-opt[data-q="${qIdx}"]`).forEach((optBtn) => {
        const isPicked = parseInt(optBtn.dataset.opt, 10) === oIdx;
        optBtn.classList.toggle('picked', isPicked);
        optBtn.setAttribute('aria-checked', isPicked ? 'true' : 'false');
      });
    };

    root.querySelectorAll('.rl-quiz-opt').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (e.target.closest('.lex-item')) return;
        selectQuizOption(btn);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.target.closest('.lex-item')) return;
        if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          selectQuizOption(btn);
        }
      });
    });

    root.querySelectorAll('.rl-evidence').forEach(btn => {
      btn.addEventListener('click', () => playSingleStoryLine(Number(btn.dataset.line), btn));
    });

    document.getElementById('rl-check-quiz-btn')?.addEventListener('click', (e) => {
      if (!isQuizComplete(story, rlAnswers[story.id])) return;
      rlQuizChecked[story.id] = true;
      const ansMap = rlAnswers[story.id] || {};
      let correct = 0;
      story.questions.forEach((q, idx) => {
        if (ansMap[idx] === q.ans) correct += 1;
      });
      const pct = Math.round((correct / story.questions.length) * 100);
      const best = Math.max(state.completedListening[story.id] || 0, pct);
      state.completedListening[story.id] = best;
      markDayTask('listening', true);
      if (auth.currentUser && !isResetting) {
        saveActivityLogDoc(auth.currentUser.uid, 'listening', story.id, best, true).catch(() => {});
      }
      if (correct >= 2) triggerCelebration(e.currentTarget);
      render();
      document.getElementById('quiz-result')?.focus();
    });

    document.getElementById('rl-reset-quiz-btn')?.addEventListener('click', () => {
      rlAnswers[story.id] = {};
      rlQuizChecked[story.id] = false;
      render();
      root.querySelector('.rl-quiz-opt')?.focus();
    });
  }

  if (state.tab === 'srs') {
    root.querySelectorAll('.srs-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.srsMode;
        if ((notebookOpen ? 'book' : state.srsMode) === nextMode) return;
        stopAllAudio();
        notebookOpen = nextMode === 'book';
        if (notebookOpen) {
          render();
          root.querySelector('[data-srs-mode="book"]').focus();
          return;
        }
        state.srsMode = nextMode;
        srsFlipped = false;
        touchLocalState();
        render();
        root.querySelector('[aria-pressed="true"].srs-mode-btn').focus();
        if (state.srsMode === 'listen' && srsQueue[0]) {
          speakFr(getCardAudioFr(srsQueue[0]));
        }
      });
    });

    if (notebookOpen) {
      bindNotebook(root, state.notebook, { session, esc, save: saveLocalState, refresh: render, play: speakFr });
      return;
    }
    root.querySelectorAll('.srs-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.srsFilter = btn.dataset.cat;
        touchLocalState();
        initSrsQueue();
        render();
      });
    });

    document.getElementById('srs-flip-btn')?.addEventListener('click', () => {
      srsFlipped = true;
      const c = srsQueue[0];
      if (c) speakFr(getCardAudioFr(c));
      render();
    });

    root.querySelectorAll('.srs-rate-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = srsQueue[0];
        const q = parseInt(btn.dataset.q, 10);
        if (q === 4) triggerCelebration(btn);
        if (c) rateCard(c.id, q);
      });
    });

    const unlockMoreNew = () => {
      initSrsQueue(10);
      render();
    };
    document.getElementById('srs-more-new-btn')?.addEventListener('click', unlockMoreNew);
    document.getElementById('srs-more-new-inline-btn')?.addEventListener('click', unlockMoreNew);

    document.getElementById('srs-practice-all-btn')?.addEventListener('click', () => {
      srsQueue = state.srsFilter === 'all' ? shuffle(CARDS) : shuffle(CARDS.filter((c) => c.cat === state.srsFilter));
      srsHiddenNewCount = 0;
      srsFlipped = false;
      render();
    });
  }

  if (state.tab === 'builder') {
    const list = getFilteredExercises();
    const ex = list[exIndex];

    root.querySelectorAll('.ex-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        exFilter = btn.dataset.filter;
        exIndex = 0;
        currentBankExId = null;
        exFeedback = null;
        exClozeValue = '';
        render();
      });
    });

    root.querySelectorAll('.add-token-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = currentShuffledBank.find((t) => t.uid === btn.dataset.uid);
        if (item) {
          exSelectedTokens.push(item);
          exFeedback = null;
          render();
        }
      });
    });

    root.querySelectorAll('.remove-token-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        exSelectedTokens.splice(parseInt(btn.dataset.idx, 10), 1);
        exFeedback = null;
        render();
      });
    });

    document.getElementById('clear-tiles-btn')?.addEventListener('click', () => {
      exSelectedTokens = [];
      exFeedback = null;
      render();
    });

    document.getElementById('check-tiles-btn')?.addEventListener('click', (e) => {
      if (!ex) return;
      const built = exSelectedTokens.map((t) => t.text).join(' ');
      const ok = normalizeAnswer(built) === normalizeAnswer(ex.answer);
      exFeedback = { ok, solution: ex.answer };
      if (ok) {
        triggerCelebration(e.currentTarget);
        speakFr(ex.answer);
        recordBuilderSuccess(ex.id);
      }
      render();
    });

    const clozeInput = document.getElementById('cloze-input');
    if (clozeInput) {
      clozeInput.addEventListener('input', (e) => {
        exClozeValue = e.target.value;
      });
    }

    root.querySelectorAll('.accent-key-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!clozeInput) return;
        const ch = btn.dataset.ch || '';
        const start = typeof clozeInput.selectionStart === 'number' ? clozeInput.selectionStart : clozeInput.value.length;
        const end = typeof clozeInput.selectionEnd === 'number' ? clozeInput.selectionEnd : clozeInput.value.length;
        clozeInput.value = clozeInput.value.slice(0, start) + ch + clozeInput.value.slice(end);
        exClozeValue = clozeInput.value;
        clozeInput.focus();
        try {
          clozeInput.setSelectionRange(start + ch.length, start + ch.length);
        } catch {}
      });
    });

    function submitCloze() {
      if (!clozeInput || !ex) return;
      exClozeValue = clozeInput.value;
      const val = normalizeAnswer(exClozeValue);
      const ok = ex.accepted.some((a) => normalizeAnswer(a) === val);
      const fullSentence = joinClozeSentence(ex.before, ex.accepted[0], ex.after);
      exFeedback = { ok, solution: fullSentence };
      if (ok) {
        triggerCelebration(document.getElementById('check-cloze-btn') || clozeInput);
        speakFr(fullSentence);
        recordBuilderSuccess(ex.id);
      }
      render();
      if (!ok) {
        const again = document.getElementById('cloze-input');
        if (again) {
          again.focus();
          try {
            again.setSelectionRange(again.value.length, again.value.length);
          } catch {}
        }
      }
    }

    document.getElementById('check-cloze-btn')?.addEventListener('click', submitCloze);
    if (clozeInput) {
      clozeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitCloze();
      });
      if (!exFeedback) clozeInput.focus();
    }

    const goNext = () => {
      exIndex = (exIndex + 1) % list.length;
      currentBankExId = null;
      exFeedback = null;
      exClozeValue = '';
      render();
    };
    document.getElementById('next-ex-btn')?.addEventListener('click', goNext);
    document.getElementById('skip-ex-btn')?.addEventListener('click', goNext);
    document.getElementById('prev-ex-btn')?.addEventListener('click', () => {
      exIndex = (exIndex - 1 + list.length) % list.length;
      currentBankExId = null;
      exFeedback = null;
      exClozeValue = '';
      render();
    });
  }

  if (state.tab === 'roleplay') {
    const { scenario } = dialogue;
    const update = id => {
      render();
      document.getElementById(id)?.focus();
    };
    const start = (target, turns = null) => {
      stopAllAudio();
      dialogue = startDialogue(target, shuffle, turns);
      update('rp-title');
    };
    root.querySelectorAll('.rp-select-btn').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.id !== scenario.id) return start(SCENARIOS.find(sc => sc.id === btn.dataset.id));
        root.querySelector('.rp-picker').open = false;
        root.querySelector('#rp-title').focus();
      };
    });
    for (const [id, key] of [['rp-toggle-oral', 'oral'], ['rp-toggle-es', 'translated']]) {
      document.getElementById(id).onclick = () => {
        if (key === 'oral') stopAllAudio();
        dialogue[key] = !dialogue[key];
        update(id);
      };
    }
    root.querySelectorAll('#rp-restart-btn, #rp-replay-btn').forEach(btn => {
      btn.onclick = () => start(scenario);
    });
    document.getElementById('rp-retry')?.addEventListener('click', () => {
      start(scenario, dialogueResult(dialogue).missed);
    });
    const draft = root.querySelector('#rp-draft');
    if (draft) {
      draft.value = dialogue.draft;
      draft.oninput = () => { dialogue.draft = draft.value; };
      root.querySelector('#rp-reveal').onclick = () => {
        dialogue.revealed = true;
        render();
        root.querySelector('.rp-pick-btn').focus();
      };
    }
    root.querySelectorAll('.rp-option-card').forEach(card => {
      card.onclick = e => {
        if (e.target.closest('.lex-item') || !pickResponse(dialogue, Number(card.dataset.choice))) return;
        const isPerfectTurn = dialogue.pending?.choice?.score === 2;
        speakFr(dialogue.pending.model.fr);
        update('rp-feedback');
        if (isPerfectTurn) triggerCelebration(document.getElementById('rp-feedback'));
      };
    });
    document.getElementById('rp-continue-btn')?.addEventListener('click', () => {
      if (!advanceDialogue(dialogue)) return;
      const result = dialogueResult(dialogue);
      if (result?.credit) {
        const best = Math.max(state.completedScenarios[scenario.id] || 0, result.percent);
        state.completedScenarios[scenario.id] = best;
        markDayTask('builder', true);
        if (auth.currentUser && !isResetting) {
          saveActivityLogDoc(auth.currentUser.uid, 'scenario', scenario.id, best, true).catch(() => {});
        }
      }
      if (result) stopAllAudio();
      else speakFr(currentLine(dialogue));
      update(result ? 'rp-result' : 'rp-line');
      if (result?.credit && result.percent >= 75) {
        triggerCelebration(document.getElementById('rp-result'));
      }
    });
  }

  if (state.tab === 'guide') {
    const searchInput = document.getElementById('guide-search-input');
    const resultsBox = document.getElementById('guide-search-results');
    if (searchInput && resultsBox) {
      searchInput.addEventListener('input', (e) => {
        state.guideSearch = e.target.value;
        resultsBox.innerHTML = renderGuideResultsHtml(state.guideSearch);
        bindSpeakButtons(resultsBox);
      });
    }
  }
}

// ============================================================================
// BROWSER BOOTSTRAP & GLOBAL INTERACTIONS
// ============================================================================
function adjustDaysLeft(delta) {
  const step =
    Math.abs(delta) === 1
      ? state.daysLeft > 30 || (state.daysLeft === 30 && delta > 0)
        ? delta * 5
        : delta
      : delta;
  const next = Math.min(MAX_COURSE_DAYS, Math.max(3, state.daysLeft + step));
  if (next === state.daysLeft) return;
  state.daysLeft = next;
  state.courseHorizon = '6m';
  if (state.currentDay > state.daysLeft) state.currentDay = state.daysLeft;
  touchLocalState();
  syncProfileToCloud();
  if (state.tab === 'sprint') render();
  else renderChrome();
}

function initApp() {
  if (normalizeLocalhostGuard()) {
    throw new Error('Redirecting to localhost');
  }

  onBrowserVoicesChange((info) => populateBrowserVoiceSelect(info));
  onAudioStatusChange((info) => {
    audioStatus = info || { state: 'idle', message: '' };
    renderAudioStatus();
  });

  const updateConnection = () => {
    document.getElementById('network-notice').hidden = navigator.onLine;
    detectFrenchVoice();
    renderChrome();
    if (state.tab === 'listening') updateListeningConsoleTextOnly();
  };
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  document.getElementById('network-notice').hidden = navigator.onLine;
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => { document.getElementById('offline-ready').hidden = false; })
      .catch(() => {
        // Private browsing may disallow Cache Storage. The online app still works.
      });
  }
  detectFrenchVoice();
  applyLocalStreakCheck();

  // Global lexical click delegation
  document.addEventListener('click', (e) => {
    const lexEl = e.target.closest?.('.lex-item');
    if (lexEl) {
      e.stopPropagation();
      openLexPopover(lexEl, lexEl.dataset.lex || lexEl.textContent);
      return;
    }
    if (!e.target.closest?.('#lex-popover')) {
      closeLexPopover(false);
    }
  });

  // Global keyboard shortcuts (never hijack Cmd/Ctrl/Alt browser shortcuts!)
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('studio')) return;
    if (e.key === 'Escape') {
      if (voiceModalOpen) {
        closeVoiceModal();
        return;
      }
      const qs = document.getElementById('mobile-quick-settings');
      if (qs && !qs.hidden) {
        qs.hidden = true;
        document.getElementById('mobile-days-btn')?.setAttribute('aria-expanded', 'false');
        return;
      }
      closeLexPopover(true);
      return;
    }
    if (voiceModalOpen || e.target.closest?.('#lex-popover')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const focusedLex = document.activeElement?.closest?.('.lex-item');
    if (focusedLex && (e.key === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      openLexPopover(focusedLex, focusedLex.dataset.lex || focusedLex.textContent);
      document.querySelector('#lex-popover .lex-popover-audio')?.focus({ preventScroll: true });
      return;
    }

    const tag = e.target?.tagName;
    if (e.defaultPrevented || tag === 'SUMMARY' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (state.tab === 'listening' && rlDisplayMode === 'dict') return;
    // Reading & Listening keyboard ergonomics
    if (state.tab === 'listening') {
      const story = getActiveStory();
      if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A' && !e.target?.closest?.('.rl-quiz-opt')) {
        e.preventDefault();
        if (rlPlaying && !rlPaused) pauseStoryPlayback();
        else if (rlPlaying && rlPaused) resumeStoryPlayback();
        else playStoryFrom(rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = Math.max(0, (rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0) - 1);
        if (rlPlaying) playStoryFrom(prev);
        else playSingleStoryLine(prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = Math.min(story.lines.length - 1, rlActiveLineIdx + 1);
        if (rlPlaying) playStoryFrom(next);
        else playSingleStoryLine(next);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        const cur = rlActiveLineIdx >= 0 ? rlActiveLineIdx : 0;
        if (rlPlaying && !rlPaused) playStoryFrom(cur);
        else playSingleStoryLine(cur);
      }
      return;
    }

    // SRS keyboard ergonomics
    if (state.tab !== 'srs' || notebookOpen) return;
    const c = srsQueue[0];
    if (!c) return;

    if (e.code === 'Space' && !srsFlipped && tag !== 'BUTTON' && tag !== 'A') {
      e.preventDefault();
      srsFlipped = true;
      speakFr(getCardAudioFr(c));
      render();
    } else if (e.key.toLowerCase() === 'r') {
      e.preventDefault();
      speakFr(getCardAudioFr(c));
    } else if (srsFlipped && ['1', '2', '3', '4'].includes(e.key)) {
      e.preventDefault();
      rateCard(c.id, parseInt(e.key, 10));
    }
  });

  window.addEventListener('resize', () => closeLexPopover(false));
  window.addEventListener(
    'scroll',
    () => {
      // A keyboard focus scroll may already have finished before its event arrives.
      if (activeLexEl && window.innerWidth > 860 && window.scrollY !== lexOpenScrollY) {
        closeLexPopover(false);
      }
    },
    { passive: true }
  );

  // Navigation tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopStoryPlayback(true, true);
      closeLexPopover(false);
      state.tab = btn.dataset.tab;
      if (state.tab === 'srs') initSrsQueue();
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });

  // Theme toggles
  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    applyTheme(themeMode === 'dark' ? 'light' : 'dark', true);
  });
  document.getElementById('mobile-theme-btn')?.addEventListener('click', () => {
    applyTheme(themeMode === 'dark' ? 'light' : 'dark', true);
  });

  // Mobile quick settings drawer
  document.getElementById('mobile-days-btn')?.addEventListener('click', () => {
    const qs = document.getElementById('mobile-quick-settings');
    const btn = document.getElementById('mobile-days-btn');
    if (!qs || !btn) return;
    qs.hidden = !qs.hidden;
    btn.setAttribute('aria-expanded', qs.hidden ? 'false' : 'true');
  });

  document.getElementById('mobile-days-minus')?.addEventListener('click', () => adjustDaysLeft(-1));
  document.getElementById('mobile-days-plus')?.addEventListener('click', () => adjustDaysLeft(1));

  document.querySelectorAll('.mobile-speed-opt').forEach((btn) => {
    btn.addEventListener('click', () => updateSpeechRate(parseFloat(btn.dataset.speed)));
  });

  // Voice modal triggers
  document.getElementById('open-voice-modal-btn')?.addEventListener('click', () => openVoiceModal());
  document.getElementById('mobile-voice-btn')?.addEventListener('click', () => openVoiceModal());

  // Browser voice selectors (desktop + mobile)
  const onVoiceSelectChange = (e) => {
    state.voiceName = e.target.value;
    setBrowserVoiceByName(state.voiceName);
    touchLocalState();
    syncProfileToCloud();
    // Sync the paired select element
    const desk = document.getElementById('voice-select');
    const mob = document.getElementById('mobile-voice-select');
    if (desk && desk !== e.target) desk.value = state.voiceName;
    if (mob && mob !== e.target) mob.value = state.voiceName;
    speakFr('Bonjour ! On commence.');
  };
  document.getElementById('voice-select')?.addEventListener('change', onVoiceSelectChange);
  document.getElementById('mobile-voice-select')?.addEventListener('change', onVoiceSelectChange);

  // Desktop days stepper
  document.getElementById('days-minus')?.addEventListener('click', () => adjustDaysLeft(-1));
  document.getElementById('days-plus')?.addEventListener('click', () => adjustDaysLeft(1));

  // Desktop speed cycle through unified SPEED_STEPS
  document.getElementById('toggle-speed-btn')?.addEventListener('click', () => {
    const curIdx = SPEED_STEPS.findIndex((s) => Math.abs(s - state.speechRate) < 0.04);
    const nextSpeed = SPEED_STEPS[(curIdx + 1) % SPEED_STEPS.length];
    updateSpeechRate(nextSpeed);
  });

  // Reset progress (race-condition safe: reset local state & guard BEFORE cloud delete)
  document.getElementById('reset-progress-btn')?.addEventListener('click', async () => {
    if (!window.confirm('Es-tu sûr de vouloir réinitialiser tout ton progrès ?')) return;
    isResetting = true;
    stopStoryPlayback(true, true);
    closeLexPopover(false);

    const currentTab = state.tab;
    state = createInitialState();
    state.tab = currentTab;
    try {
      window.localStorage?.removeItem(LOCAL_STATE_KEY);
    } catch {}

    initSrsQueue();
    dialogue = startDialogue(SCENARIOS[0], shuffle);
    rlAnswers = {};
    rlQuizChecked = {};
    dictDraft = { value: '' };
    exIndex = 0;
    exSelectedTokens = [];
    exFeedback = null;
    exClozeValue = '';
    render();

    try {
      if (auth.currentUser) {
        await resetUserCloudProgress(auth.currentUser.uid);
        await saveProfileDoc(auth.currentUser.uid, state);
      }
    } catch {
      authNotice = {
        kind: 'error',
        text: 'Le progrès local a été réinitialisé, mais une erreur est survenue lors du nettoyage du cloud. Réessaie si des données réapparaissent.'
      };
      renderChrome();
    } finally {
      isResetting = false;
    }
  });

  applyTheme(loadInitialTheme(), false);
  initSrsQueue();
  initAuthSubscription();
  render();
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initApp();
}
