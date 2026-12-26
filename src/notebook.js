import { lookupLexicalItem, getExamplesForLexicalItem, lexMatch, highlightLexTerm } from './lexicon.js';
import { computeNextSchedule, formatScheduleLabel } from './study.js';

export function termKey(text) {
  return text.normalize('NFC').trim().toLocaleLowerCase('fr').replace(/’/g, "'").replace(/\s+/g, ' ');
}

export function loadNotebook(rows) {
  const unique = new Map();
  if (!Array.isArray(rows)) return [];
  for (const row of rows) {
    if (typeof row?.term !== 'string' || row.term.length > 120) continue;
    const key = termKey(row.term);
    if (!/^[\p{L}\d '’-]+$/u.test(key) || unique.has(key) || !lookupLexicalItem(key)) continue;
    const meta = row.meta;
    const valid = Number.isSafeInteger(meta?.dueTs) && meta.dueTs >= 0 && meta.dueTs <= 8640000000000000 &&
      ['reps', 'interval', 'lapses', 'ease'].every(k => Number.isFinite(meta[k]) && meta[k] >= 0);
    unique.set(key, { term: row.term, meta: valid ? meta : null });
  }
  return [...unique.values()];
}

export function notebookQueue(rows, now) {
  const sorted = [...rows].sort((a, b) => (a.meta?.dueTs ?? 0) - (b.meta?.dueTs ?? 0));
  const due = sorted.filter(row => row.meta && row.meta.dueTs <= now);
  due.push(...sorted.filter(row => !row.meta));
  return { due, next: sorted[due.length]?.meta.dueTs };
}

// Test the actual inflected form from the corpus, even for an infinitive or alias.
export function notebookPrompt(row) {
  const examples = getExamplesForLexicalItem(row.term);
  const example = examples[(row.meta?.reps ?? 0) % examples.length];
  const match = example && lexMatch(example.fr, row.term);
  return match && { ...match, example };
}

export function checkTerm(answer, value) {
  const expected = termKey(answer);
  const typed = termKey(value);
  if (typed === expected) return 'correct';
  const fold = t => t.normalize('NFD').replace(/\p{M}/gu, '');
  return fold(expected) === fold(typed) ? 'accent' : 'retry';
}

const formatDate = ts => new Date(ts).toLocaleString('fr-FR', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
});

export function notebookSession(rows, now) {
  const { due, next } = notebookQueue(rows, now);
  return { now, due, next, prompt: due.length ? notebookPrompt(due[0]) : null };
}

export function notebookPanel(rows, { esc, session, schedule }) {
  const { now, due, next, prompt } = session;
  if (!rows.length) return `<div class="cream-panel stack-sm">
    <h2 class="section-title">Mon carnet</h2>
    <p>Dans une lecture, touche un mot ou une expression, puis choisis « Ajouter au carnet ». Tu le retrouveras ici dans une phrase à compléter.</p>
    <div><button type="button" class="btn btn-ink jump-tab-btn" data-goto="listening">Choisir une lecture</button></div>
  </div>`;
  if (!due.length) schedule(next - now);
  return `<section class="stack-md" id="notebook">
    <div class="row-between">
      <h2 class="section-title" tabindex="-1" id="book-title">Mon carnet</h2>
      <span class="mono text-xs muted">${due.length} à revoir · ${rows.length} au total</span>
    </div>
    <div class="cream-panel stack-md">
      ${prompt ? `
        <form id="book-form" class="stack-md">
          <label for="book-input">Complète la phrase de mémoire.</label>
          <div class="book-phrase" id="book-phrase">${esc(prompt.before)}<span class="book-gap" aria-label="à compléter">[…]</span>${esc(prompt.after)}</div>
          <input class="text-input" id="book-input" aria-describedby="book-phrase book-feedback" required maxlength="120" autocomplete="off" autocorrect="off" spellcheck="false" />
          <div class="row">
            <button type="submit" class="btn btn-ink">Vérifier</button>
            <button type="button" class="btn btn-secondary" id="book-hint">Un indice</button>
            <button type="button" class="text-link" id="book-show">Voir la réponse</button>
          </div>
        </form>
        <div id="book-feedback" class="text-sm" role="status"></div>
        <div id="book-result" hidden></div>` :
        next ? `<p>Prochaine révision le ${formatDate(next)}.</p>` :
        '<p>Exemple indisponible. Retire ce mot du carnet pour continuer.</p>'}
    </div>
    <details class="book-index">
      <summary>Feuilleter le carnet</summary>
      ${rows.map(({term, meta}, i) => `<div class="row-between book-line">
        <div class="row">
          <button type="button" class="lex-item" data-lex="${esc(term)}">${esc(term)}</button>
          <span class="mono text-xs muted">${meta?.dueTs > now ? formatDate(meta.dueTs) : 'À revoir'}</span>
        </div>
        <button class="text-link muted" type="button" data-remove="${i}" aria-label="Retirer ${esc(term)} du carnet">Retirer</button>
      </div>`).join('')}
    </details>
    <p class="text-xs muted">Ce carnet reste dans ce navigateur. Ces révisions sont indépendantes des cartes du programme.</p>
  </section>`;
}

export function bindNotebook(root, rows, { session, save, refresh, play, esc }) {
  root.querySelectorAll('[data-remove]').forEach(button => {
    button.onclick = () => {
      rows.splice(Number(button.dataset.remove), 1);
      save();
      refresh();
      const list = root.querySelector('.book-index');
      if (list) list.open = true;
      (list?.querySelector('summary') || root.querySelector('[data-srs-mode="book"]')).focus();
    };
  });
  const form = root.querySelector('#book-form');
  if (!form) return;
  const row = session.due[0];
  const { answer, example } = session.prompt;
  const feedback = root.querySelector('#book-feedback');
  const result = root.querySelector('#book-result');
  const input = root.querySelector('#book-input');
  let helped = false;
  function finish(quality) {
    if (form.hidden) return;
    form.hidden = true;
    row.meta = computeNextSchedule(row.meta, quality);
    save();
    feedback.textContent = (quality === 1 ? 'Répète la phrase à voix haute.' : 'Bravo !') +
      ' À revoir dans ' + formatScheduleLabel(row.meta, quality) + '.';
    result.innerHTML = `<div class="stack-md">
      <div class="book-phrase">${highlightLexTerm(example.fr, row.term)}</div>
      <details><summary>Traduction en espagnol</summary><p lang="es">${esc(example.es)}</p></details>
      <div class="row">
        <button type="button" class="btn btn-secondary" id="book-play">Écouter la phrase</button>
        <button type="button" class="btn btn-ink" id="book-next">Continuer</button>
      </div></div>`;
    result.hidden = false;
    root.querySelector('#book-play').onclick = e => play(example.fr, undefined, e.currentTarget);
    root.querySelector('#book-next').onclick = () => {
      refresh();
      (root.querySelector('#book-input') || root.querySelector('#book-title')).focus();
    };
    root.querySelector('#book-next').focus();
  }
  root.querySelector('#book-show').onclick = () => finish(1);
  root.querySelector('#book-hint').onclick = () => {
    helped = true;
    feedback.textContent = 'Indice · ' + answer.replace(/(?<=\p{L})\p{L}/gu, '·');
    input.focus();
  };
  form.onsubmit = e => {
    e.preventDefault();
    const kind = checkTerm(answer, input.value);
    if (kind === 'correct') return finish(helped ? 2 : 3);
    helped = true;
    feedback.textContent = kind === 'accent' ? 'Presque ! Vérifie les accents et la cédille.' : 'Essaie une autre forme ou demande un indice.';
    input.focus();
  };
}
