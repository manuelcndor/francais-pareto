# AGENTS.md — Parlez (Français Pareto 80/20)

Instructions for coding agents (OpenAI Codex, Claude Code, Antigravity, etc.) working on `manuelcndor/francais-pareto`.

## Quick Start & Verification Commands

Requires **Node.js >= 20** (Node 22 recommended; see `.nvmrc`). No Bun installation is required.

```bash
npm ci                 # Install dependencies (express + devDependencies esbuild, firebase)
npm run verify         # Full gate: syntax check + unit/smoke tests + browser bundle build
npm run check          # Syntax check (`node --check`) across server.js, src/, scripts/, tests/
npm test               # Fast Node built-in test runner (`node --test tests/*.test.mjs`)
npm run build          # Bundle src/main.js -> public/app.js via esbuild (IIFE, minified)
npm start              # Serve public/ via Express on http://127.0.0.1:8080 (or $PORT)
```

**Before finishing any change**, run `npm run verify` and confirm every check passes with zero failures.

## Architecture & File Map

Single-page web app served by a tiny Express server (`server.js`), bundled from ES modules in `src/` into `public/app.js` (gitignored build artifact).

| Path | Responsibility |
| --- | --- |
| `public/index.html` | App shell (`<html lang="fr">`), desktop sidebar, mobile header/tabbar, audio toast & modal mount points. |
| `public/styles.css` | Editorial Parisian design system (`Newsreader`, `Inter`, `JetBrains Mono`), light ("Papier") & dark ("Nuit") themes, responsive layout, `.lex-popover`, `.phase-strip`. |
| `src/main.js` | Application state (local-first `localStorage` + optional Firestore merge), 6 views (`Aujourd'hui`, `Lecture & Audio`, `Cartes SRS`, `Phrases`, `Dialogues`, `Oral vs. Livre`), event bindings, keyboard shortcuts, Gemini voice modal. |
| `src/data.js` | Curriculum content: `CATEGORIES`, `SIX_MONTH_PHASES` (6 months A2→B2), `CARDS` (70 SRS cards × 2 bilingual examples), `EXERCISES` (20 tile & cloze prompts), `SCENARIOS` (5 interactive roleplays), `DAILY_MISSIONS` (12), `ORAL_DECODER`, `LISTENING_STORIES` (6 stories × 3 French quiz questions). |
| `src/lexicon.js` | French→Spanish click-to-translate engine (`LEXICAL_CHUNKS`, `WORD_LEXICON`, `EXTRA_EXAMPLES`, `TERM_ALIASES`, `renderInteractiveFr`, `lookupLexicalItem`, `getExamplesForLexicalItem`, `joinClozeSentence`). |
| `src/audio.js` | Dual audio engine: Browser Web Speech API (`fr-FR` neural voice ranking) + optional client-side **Gemini 3.8 Flash TTS** (user API key kept only in browser `localStorage`, in-memory WAV cache, prefetch, pause/resume, live playback rate). |
| `src/firebase.js` | Firebase Auth (Google Sign-In) + Firestore Enterprise (`francais-pareto-db`) realtime listeners, profile/SRS/activity persistence, and guest-to-cloud merge logic. |
| `firestore.rules` | Per-user Firestore security rules with strict schema & range validation (`daysLeft` `3..365`, `currentDay` `1..365`, `srsReviews.interval` `0..365`). |
| `server.js` | CommonJS Express static server with CSP, security headers, `/healthz`, `no-cache` ETag revalidation for HTML/JS/CSS, and 404 for missing static assets. |
| `scripts/build.mjs` | Node-native `esbuild` bundler (`src/main.js` → `public/app.js`). |
| `scripts/check.mjs` | Syntax checker (`node --check`) across all `.js`/`.mjs` files. |
| `tests/app.test.mjs` | Automated `node:test` suite verifying curriculum integrity, quiz balance, 100% lexicon coverage (`>= 2` examples/item), HTML anchors, Firestore bounds, and live `server.js` HTTP smoke tests. |

## Non-Negotiable Product Invariants

1. **French immersion UI & questions:**
   - All visible UI labels, navigation, audio console copy, modal copy, exercise instructions, roleplay contexts/feedbacks, daily missions, and comprehension quiz questions/options MUST be written in clear, natural **French** (leveraging Spanish-French cognates).
   - **Spanish is strictly an on-demand learning bridge:** click-to-translate popover meanings (`#lex-popover`), bilingual example translations, SRS card Spanish meanings, the optional `3. Bilingue (FR + ES)` reading tab, and the toggleable `Traduction ES` button in Dialogues (which defaults to hidden / `Masquée`).
2. **100% clickable French lexicon with `>= 2` examples:**
   - Whenever you add or edit French text rendered through `renderInteractiveFr(...)` in `src/data.js` or `src/main.js`, ensure every new French word exists in `WORD_LEXICON` (or `LEXICAL_CHUNKS`) in `src/lexicon.js` and returns at least 2 authentic French-Spanish examples from `getExamplesForLexicalItem(...)`.
   - Do **not** feed French-only strings into `getCorpus()`'s `es` slot.
   - `npm test` enforces this invariant automatically.
3. **6-month course horizon (default 180 days, range 3..365):**
   - Keep `daysLeft` defaulting to `180` (`DEFAULT_COURSE_DAYS = 180`), clamped to `3..365` across `src/main.js`, `src/firebase.js`, and `firestore.rules`.
   - Never break existing `localStorage` guest migration or cloud merge when adding state fields.
4. **Tactile interactive design language (Speak / Duolingo refined):**
   - Preserve the crisp studio canvas (`#f5f7fb` light / `#0f131a` dark), dynamic per-module color accents (`body[data-module="..."]` across `sprint`, `listening`, `srs`, `builder`, `roleplay`, `guide`), tactile 3D push-buttons (`border-bottom-width` press physics), SVG progress rings, Plus Jakarta Sans + Newsreader + JetBrains Mono typography, and Lucide inline SVGs.
   - Respect `prefers-reduced-motion` on all micro-animations and celebration bursts; do **not** introduce emojis or purple-on-dark neon clichés.
5. **Accessibility & DOM rules:**
   - Never nest interactive elements (e.g., never put `.lex-item` clickable spans inside a `<button>`). Use `role="radio" tabindex="0"` on `<div>` containers (as done for `.rl-quiz-opt` and `.rp-option-card`) and ignore `e.target.closest('.lex-item')` in parent click/keydown handlers.
   - Never attach full-page re-renders on text input typing (use targeted DOM updates like `guide-search-results`).

## Technical & Deployment Constraints

- **Module format:** `package.json` intentionally omits `"type": "module"` because `server.js` uses CommonJS (`require('express')`). Client modules in `src/` are bundled by `esbuild`; Node tooling uses `.mjs`.
- **Keep production `node_modules` minimal:** Keep `firebase` and `esbuild` in `devDependencies` (they are bundled into `public/app.js` at build time). Production Cloud Run installs only `dependencies` (`express`, ~5 MB).
- **Never commit build artifacts or secrets:** `public/app.js` and `.env*` are gitignored. Never hardcode Gemini API keys or service-account credentials. (`firebase-applet-config.json` contains only public client-side Firebase Web SDK identifiers protected by `firestore.rules`.)
- **If you change `firestore.rules`:** Keep bounds aligned with `src/firebase.js` and note in the PR description that `firestore.rules` must be released to `cloud.firestore/francais-pareto-db`.

## High-Value Next Improvements (Backlog for Codex)

- Split `src/main.js` into focused ES modules (`src/state.js`, `src/views/sprint.js`, `src/views/listening.js`, `src/views/srs.js`, `src/views/builder.js`, `src/views/roleplay.js`, `src/views/guide.js`) while keeping `npm run verify` green.
- Add B1/B2 listening stories (`rl7`–`rl10`) and roleplay scenarios for Months 4–6 of the 6-month roadmap (with 100% French quizzes and lexicon coverage).
- Add SRS scheduling unit tests (`computeNextSchedule`, `getCurrentPhase`, `mergeGuestWithCloudState`) by exporting pure helpers.
- Add optional PWA manifest + offline service worker for mobile study on the metro.
