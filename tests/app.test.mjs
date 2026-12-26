import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CATEGORIES,
  CARDS,
  EXERCISES,
  SCENARIOS,
  LISTENING_STORIES,
  DAILY_MISSIONS,
  ORAL_DECODER,
  SIX_MONTH_PHASES
} from '../src/data.js';
import {
  lexMatch,
  renderInteractiveFr,
  lookupLexicalItem,
  getExamplesForLexicalItem,
  joinClozeSentence
} from '../src/lexicon.js';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function normalizeAnswer(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9'\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function unescapeHtml(str) {
  return str
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function getFreePort() {
  return new Promise((resolvePort, reject) => {
    const srv = createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      srv.close(() => resolvePort(addr.port));
    });
    srv.on('error', reject);
  });
}

test('curriculum: 70+ SRS cards have unique IDs, valid categories, and dual bilingual examples', () => {
  assert.ok(CARDS.length >= 70, `Expected >= 70 cards, got ${CARDS.length}`);
  const seenIds = new Set();
  for (const card of CARDS) {
    assert.ok(card.id && !seenIds.has(card.id), `Duplicate or empty card id: ${card.id}`);
    seenIds.add(card.id);
    assert.ok(CATEGORIES[card.cat], `Unknown category "${card.cat}" on card ${card.id}`);
    assert.ok(card.fr && card.es && card.oral && card.tip, `Missing core fields on card ${card.id}`);
    assert.ok(card.exampleFr && card.exampleEs, `Missing Example 1 on card ${card.id}`);
    assert.ok(card.example2Fr && card.example2Es, `Missing Example 2 on card ${card.id}`);
  }
});

test('6-month roadmap: 6 ordered monthly phases and 12+ daily missions with valid focus categories', () => {
  assert.equal(SIX_MONTH_PHASES.length, 6);
  SIX_MONTH_PHASES.forEach((phase, idx) => {
    assert.equal(phase.month, idx + 1);
    assert.ok(phase.level && phase.title && phase.goal);
  });

  assert.ok(DAILY_MISSIONS.length >= 12, `Expected >= 12 daily missions, got ${DAILY_MISSIONS.length}`);
  for (const m of DAILY_MISSIONS) {
    assert.ok(CATEGORIES[m.focus], `Invalid mission focus "${m.focus}"`);
    assert.ok(m.title && m.challenge);
  }
});

test('listening stories: all comprehension questions are in French and answer positions stay balanced', () => {
  assert.ok(LISTENING_STORIES.length >= 6);
  const ansCounts = [0, 0, 0];

  for (const story of LISTENING_STORIES) {
    assert.ok(story.lines.length >= 4, `Story ${story.id} has too few lines`);
    assert.ok(story.questions.length >= 3, `Story ${story.id} has too few questions`);
    for (const q of story.questions) {
      assert.equal(q.opts.length, 3, `Question "${q.q}" must have 3 options`);
      assert.ok(q.ans >= 0 && q.ans < 3, `Invalid answer index on "${q.q}"`);
      assert.ok(!/[¿¡]/.test(q.q), `Spanish punctuation found in question: ${q.q}`);
      for (const opt of q.opts) {
        assert.ok(!/[¿¡]/.test(opt), `Spanish punctuation found in option: ${opt}`);
      }
      ansCounts[q.ans] += 1;
    }
  }

  const maxSpread = Math.max(...ansCounts) - Math.min(...ansCounts);
  assert.ok(maxSpread <= 2, `Quiz answer indices are skewed: ${ansCounts.join('/')}`);
});

test('exercises: every tile and cloze exercise is solvable', () => {
  assert.ok(EXERCISES.length >= 20);
  for (const ex of EXERCISES) {
    assert.ok(CATEGORIES[ex.cat], `Invalid category on exercise ${ex.id}`);
    assert.ok(ex.promptEs && ex.note, `Missing prompt or note on exercise ${ex.id}`);
    if (ex.type === 'tiles') {
      assert.equal(
        normalizeAnswer(ex.tokens.join(' ')),
        normalizeAnswer(ex.answer),
        `Tile exercise ${ex.id} tokens do not reconstruct answer`
      );
    } else if (ex.type === 'cloze') {
      assert.ok(Array.isArray(ex.accepted) && ex.accepted.length > 0, `Cloze ${ex.id} missing accepted answers`);
      const full = joinClozeSentence(ex.before, ex.accepted[0], ex.after);
      assert.ok(full.length > 5, `Cloze ${ex.id} produced empty sentence`);
    } else {
      assert.fail(`Unknown exercise type "${ex.type}" on ${ex.id}`);
    }
  }
});

test('roleplay scenarios: every turn has a natural (score=2) option and non-empty feedback', () => {
  assert.ok(SCENARIOS.length >= 5);
  for (const sc of SCENARIOS) {
    assert.ok(sc.turns.length >= 2);
    for (const turn of sc.turns) {
      assert.ok(turn.npcFr && turn.npcOral && turn.npcEs);
      assert.ok(turn.options.some((o) => o.score === 2), `Scenario ${sc.id} turn missing score=2 option`);
      for (const opt of turn.options) {
        assert.ok(opt.fr && opt.feedback);
      }
    }
  }
});

test('lexicon: 100% of clickable French tokens resolve and provide >= 2 authentic bilingual examples', () => {
  const texts = [];
  for (const c of CARDS) texts.push(c.fr, c.audioFr || '', c.oral, c.exampleFr, c.example2Fr || '', c.tip);
  for (const e of EXERCISES) {
    texts.push(e.promptEs, e.answer, e.before, e.after, e.note, e.hint);
    for (const answer of e.accepted || []) texts.push(joinClozeSentence(e.before, answer, e.after));
  }
  for (const s of SCENARIOS) {
    texts.push(s.title, s.context);
    for (const t of s.turns) {
      texts.push(t.npcFr, t.npcOral);
      for (const o of t.options) texts.push(o.fr, o.feedback);
    }
  }
  for (const st of LISTENING_STORIES) {
    texts.push(st.title, st.summary);
    for (const l of st.lines) texts.push(l.fr, l.oralNote);
    for (const q of st.questions) texts.push(q.q, ...q.opts);
  }
  for (const m of DAILY_MISSIONS) texts.push(m.title, m.challenge);
  for (const p of SIX_MONTH_PHASES) texts.push(p.title, p.goal);
  for (const r of ORAL_DECODER) texts.push(r.written, r.spoken);

  const missing = new Set();
  const under2 = new Map();
  const checked = new Set();
  let clickableCount = 0;

  for (const txt of texts) {
    if (!txt) continue;
    const html = renderInteractiveFr(txt);
    // The renderer leaves unknown words as plain text, so checking links alone misses them.
    const plain = unescapeHtml(html.replace(/<span[^>]*>.*?<\/span>/g, ''));
    assert.doesNotMatch(plain, /\p{L}/u, `Unlinked text in "${txt}": ${plain}`);
    for (const match of html.matchAll(/data-lex="([^"]+)"/g)) {
      clickableCount += 1;
      const key = unescapeHtml(match[1]).toLowerCase();
      if (checked.has(key)) continue;
      checked.add(key);
      const hit = lookupLexicalItem(key);
      if (!hit) {
        missing.add(key);
      } else {
        const examples = getExamplesForLexicalItem(key);
        assert.ok(examples.every(ex => ex.es?.trim() && ex.es !== ex.fr), key);
        for (const example of examples) {
          const match = lexMatch(example.fr, key);
          assert.ok(match?.answer, key);
          assert.equal(match.before + match.answer + match.after, example.fr);
        }
        if (new Set(examples.map(ex => ex.fr)).size < 2) {
          under2.set(key, examples.length);
        }
      }
    }
  }

  assert.ok(clickableCount > 4000, `Unexpectedly low clickable token count: ${clickableCount}`);
  assert.deepEqual([...missing], [], `Missing lexicon lookups: ${[...missing].join(', ')}`);
  assert.deepEqual([...under2.entries()], [], `Lexicon items with < 2 examples: ${JSON.stringify([...under2.entries()])}`);
});

test('HTML & Firestore rules invariants: French lang, required anchors, 6-month bounds (3..365)', () => {
  const html = readFileSync(resolve(rootDir, 'public/index.html'), 'utf8');
  assert.match(html, /<html lang="fr">/);
  for (const id of [
    'view-root',
    'voice-modal-root',
    'audio-status-slot',
    'days-left-badge',
    'nav-day-pill',
    'nav-due-pill',
    'nav-audio-pill',
    'auth-slot'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `public/index.html missing required #${id}`);
  }

  const rules = readFileSync(resolve(rootDir, 'firestore.rules'), 'utf8');
  assert.ok(rules.startsWith("rules_version = '2';"), 'firestore.rules must start with rules_version = 2');
  assert.match(rules, /daysLeft\s*<=\s*365/);
  assert.match(rules, /currentDay\s*<=\s*365/);

  const fbSrc = readFileSync(resolve(rootDir, 'src/firebase.js'), 'utf8');
  assert.match(fbSrc, /365/);
  assert.match(fbSrc, /180/);
});

test('server.js HTTP smoke test: /healthz, / (HTML + security headers), and 404 on missing asset', async () => {
  const port = await getFreePort();
  const child = spawn(process.execPath, [resolve(rootDir, 'server.js')], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  try {
    await new Promise((resolveReady, rejectReady) => {
      const timer = setTimeout(() => rejectReady(new Error('server.js startup timeout')), 5000);
      child.stdout.on('data', (chunk) => {
        if (String(chunk).includes('Server listening')) {
          clearTimeout(timer);
          resolveReady();
        }
      });
      child.once('exit', (code) => {
        clearTimeout(timer);
        rejectReady(new Error(`server.js exited early with code ${code}`));
      });
    });

    const healthRes = await fetch(`http://127.0.0.1:${port}/healthz`);
    assert.equal(healthRes.status, 200);
    assert.deepEqual(await healthRes.json(), { ok: true });

    const homeRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(homeRes.status, 200);
    assert.equal(homeRes.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(homeRes.headers.get('content-security-policy'), 'Missing CSP header');
    assert.match(homeRes.headers.get('permissions-policy'), /camera=\(\), microphone=\(self\), geolocation=\(\)/);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /<html lang="fr">/);

    const missingRes = await fetch(`http://127.0.0.1:${port}/does-not-exist.js`);
    assert.equal(missingRes.status, 404);
  } finally {
    child.kill('SIGTERM');
  }
});
