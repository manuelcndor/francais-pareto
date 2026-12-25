import { renderInteractiveFr } from './lexicon.js';

function words(text) {
  return text.normalize('NFC').toLocaleLowerCase('fr')
    .replace(/œ/g, 'oe').match(/[\p{L}\p{N}]+/gu) || [];
}

const fold = word => word.normalize('NFD').replace(/\p{M}/gu, '');

export function checkDictation(expected, typed) {
  const target = words(expected);
  const answer = words(typed);
  if (!answer.length) return { kind: 'empty' };
  for (let i = 0; i < target.length; i++) {
    if (!answer[i]) return { kind: 'incomplete', position: i + 1 };
    if (fold(target[i]) !== fold(answer[i])) return { kind: 'word', position: i + 1 };
  }
  if (answer.length > target.length) return { kind: 'extra', position: target.length + 1 };
  const accent = target.findIndex((word, i) => word !== answer[i]);
  return accent < 0 ? { kind: 'correct' } : { kind: 'accent', position: accent + 1 };
}

function feedback({ kind, position }) {
  switch (kind) {
    case 'empty': return 'Écris ce que tu entends, même si tu hésites.';
    case 'incomplete': return 'Bon début ! Réécoute la fin de la phrase.';
    case 'extra': return 'Tu as ajouté quelque chose à la fin. Réécoute les derniers mots.';
    case 'word': return `Réécoute à partir du mot nº ${position}. Les apostrophes et les traits d’union séparent les mots.`;
    case 'accent': return `Tu as trouvé tous les mots ! Vérifie les accents ou la cédille au mot nº ${position}.`;
    case 'correct': return 'Bravo ! Répète la phrase à voix haute sans regarder le texte.';
  }
}

export function dictationPanel(story, index, completed) {
  return `<section class="dictation stack-md" aria-labelledby="dictation-title">
    <div class="row-between">
      <h2 class="section-title" id="dictation-title">Dictée · Phrase ${index + 1} sur ${story.lines.length}</h2>
      <span class="mono text-xs muted">Réussites · ${completed.length}/${story.lines.length}</span>
    </div>
    <div class="row">
      <button type="button" class="btn btn-ink" id="dict-play">Écouter la phrase</button>
      <button type="button" class="btn btn-secondary" id="dict-slow">Au ralenti</button>
    </div>
    <form class="stack-sm" id="dict-form">
      <label for="dict-input" class="text-sm">Écris ce que tu entends. La ponctuation est facultative.</label>
      <textarea class="text-input" id="dict-input" rows="3" maxlength="500" spellcheck="false" autocorrect="off" autocomplete="off"></textarea>
      <div class="row">
        <button type="submit" class="btn btn-ink">Vérifier</button>
        <button type="button" class="btn btn-secondary" id="dict-hint">Un indice</button>
        <button type="button" class="text-link" id="dict-show">Voir la réponse</button>
      </div>
    </form>
    <div role="status" id="dict-feedback" class="text-sm"></div>
    <div id="dict-answer" class="french-prose" hidden></div>
    <div class="row-between">
      <button type="button" class="btn btn-secondary" id="dict-prev" ${index ? '' : 'disabled'}>Précédente</button>
      <button type="button" class="btn btn-secondary" id="dict-next">${index + 1 === story.lines.length ? 'Retour au début' : 'Suivante'}</button>
    </div>
  </section>`;
}

export function bindDictation(root, { text, draft, play, move, complete }) {
  const input = root.querySelector('#dict-input');
  const status = root.querySelector('#dict-feedback');
  const answer = root.querySelector('#dict-answer');
  const reveal = () => {
    answer.innerHTML = renderInteractiveFr(text);
    answer.hidden = false;
  };
  input.value = draft.value;
  if (draft.revealed) root.querySelector('#dict-show').textContent = 'Réessayer sans modèle';
  input.oninput = () => {
    draft.value = input.value;
    status.textContent = '';
    answer.hidden = true;
  };
  root.querySelector('#dict-play').onclick = e => play(text, undefined, e.currentTarget);
  root.querySelector('#dict-slow').onclick = e => play(text, 0.72, e.currentTarget);
  root.querySelector('#dict-prev').onclick = () => move(-1);
  root.querySelector('#dict-next').onclick = () => move(1);
  root.querySelector('#dict-hint').onclick = () => {
    const result = checkDictation(text, input.value);
    const token = words(text)[(result.position || 1) - 1];
    status.textContent = token && result.kind !== 'correct'
      ? `Mot nº ${result.position || 1} · ${token[0]}${'·'.repeat(token.length - 1)}`
      : feedback(result);
    input.focus();
  };
  root.querySelector('#dict-show').onclick = () => {
    if (draft.revealed) {
      draft.revealed = false;
      input.value = draft.value = '';
      answer.hidden = true;
      status.textContent = 'Réécoute la phrase et écris-la de mémoire.';
      root.querySelector('#dict-show').textContent = 'Voir la réponse';
      input.focus();
      return;
    }
    draft.revealed = true;
    root.querySelector('#dict-show').textContent = 'Réessayer sans modèle';
    status.textContent = 'Lis la phrase, puis réessaie sans le modèle.';
    reveal();
  };
  root.querySelector('#dict-form').onsubmit = e => {
    e.preventDefault();
    const result = checkDictation(text, input.value);
    status.textContent = feedback(result);
    if (result.kind === 'correct') {
      if (!draft.revealed) complete();
      else status.textContent = 'Bien recopié ! Reviens sur cette phrase pour la réussir sans modèle.';
      reveal();
    } else {
      answer.hidden = true;
      input.focus();
    }
  };
}
