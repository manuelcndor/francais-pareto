// Only normalize variants that commonly occur in the course. Keep vowel contrasts
// (e.g. "tu"/"tout", "dessus"/"dessous") and do not use fuzzy spelling scores.
const numbers = ('zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize ' +
  'dix-sept dix-huit dix-neuf vingt vingt-et-un vingt-deux vingt-trois vingt-quatre vingt-cinq vingt-six ' +
  'vingt-sept vingt-huit vingt-neuf trente').split(' ');

function words(text) {
  return text.slice(0, 1500).normalize('NFC').toLocaleLowerCase('fr')
    .replace(/[’ʼ]/g, "'").replace(/œ/g, 'oe')
    .replace(/\b(\d{1,2})\s*[h:]\s*(\d{2})\b/g, (_, h, m) => h + ' heures ' + (Number(m) || ''))
    .replace(/\b6215\b/g, 'six mille deux cent quinze')
    .replace(/\d+/g, n => numbers[Number(n)] ?? n)
    .replace(/\bchuis\b/g, 'je suis').replace(/\bt'es\b/g, 'tu es')
    .replace(/\bj'(?=viens|pensais|te\b)/g, 'je ')
    .replace(/\by'a\b/g, 'y a')
    .replace(/\b(aujourd|qu|[cdjlmnst])\s*'\s*/g, "$1'")
    .match(/[\p{L}\d]+(?:'[\p{L}\d]+)*/gu)?.slice(0, 120) ?? [];
}

const equivalents = new Map([
  ['à', 'a'], ['où', 'ou'], ['ça', 'sa'], ['ces', 'ses'],
  ['sûr', 'sur'], ['prêts', 'prêt'], ['plaît', 'plait'], ['voie', 'voix']
]);
const key = word => equivalents.get(word) ?? word;

// Minimum edit alignment: one missing word must not shift the entire correction.
export function compareSpeech(target, transcript) {
  const expected = words(target);
  const heard = words(transcript);
  if (!expected.length || !heard.length) return null;
  let i = expected.length;
  let j = heard.length;
  const d = Array.from({ length: i + 1 }, (_, a) =>
    Array.from({ length: j + 1 }, (_, b) => a || b));
  for (let a = 1; a <= i; a++) {
    for (let b = 1; b <= j; b++) {
      const cost = key(expected[a - 1]) === key(heard[b - 1]) ? 0 : 1;
      d[a][b] = Math.min(d[a - 1][b] + 1, d[a][b - 1] + 1, d[a - 1][b - 1] + cost);
    }
  }
  const changes = [];
  let hits = 0;
  while (i || j) {
    const same = i && j && key(expected[i - 1]) === key(heard[j - 1]);
    if (same) {
      hits++;
      i--;
      j--;
    } else if (i && j && d[i][j] === d[i - 1][j - 1] + 1) {
      changes.push({ index: --i, target: expected[i], heard: heard[--j] });
    } else if (i && d[i][j] === d[i - 1][j] + 1) {
      changes.push({ index: --i, target: expected[i], heard: '' });
    } else {
      changes.push({ index: i, target: '', heard: heard[--j] });
    }
  }
  changes.reverse();
  const focus = changes[0]?.index ?? 0;
  const phrase = expected.slice(Math.max(0, focus - 2), focus + 3).join(' ');
  return { hits, total: expected.length, changes, phrase };
}

export function recognitionMessage(code) {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed': return 'Accès refusé. Vérifie les autorisations du micro et de la reconnaissance vocale.';
    case 'network': return 'Service vocal inaccessible. Vérifie ta connexion ou utilise le mode « Ma voix ».';
    case 'audio-capture': return 'Micro indisponible. Vérifie le micro sélectionné dans ton navigateur.';
    case 'language-not-supported': return 'Le français est indisponible ici. Essaie le mode « Ma voix ».';
    case 'no-speech': return 'Aucune parole reconnue. Réessaie dans un endroit calme.';
    default: return 'Analyse interrompue. Réessaie ou utilise le mode « Ma voix ».';
  }
}

// The browser listens to a separate utterance only after an explicit user action.
// Neither the recording nor any model text is supplied to the recognizer.
export function listenOnce(Recognition, { ready, finish }) {
  let engine, timeout;
  let done = false;
  function cancel() {
    if (done) return;
    done = true;
    clearTimeout(timeout);
    try { engine?.abort(); } catch {}
  }
  function complete(text, error) {
    if (done) return;
    cancel();
    finish(text, error);
  }
  try {
    engine = new Recognition();
    engine.lang = 'fr-FR';
    engine.continuous = false;
    engine.interimResults = false;
    engine.onstart = () => { if (!done) ready(); };
    engine.onresult = e => {
      const text = Array.from(e.results).filter(result => result.isFinal)
        .map(result => result[0].transcript).join(' ').trim();
      if (text) complete(text);
    };
    engine.onerror = e => complete('', e.error);
    engine.onend = engine.onnomatch = () => complete('', 'no-speech');
    timeout = setTimeout(() => complete('', 'no-speech'), 25000);
    engine.start();
  } catch {
    complete('', 'unavailable');
  }
  return cancel;
}

// Practice cues are based on the written model, never a diagnosis of the speaker.
export function articulationCue(text) {
  const tokens = words(text);
  if (tokens.some(w => ['tu', 'du', 'rue', 'sur', 'vu', 'plus'].includes(w))) {
    return 'Pour le « u », garde la langue en position de « i » et arrondis les lèvres. Compare « tu » et « tout ».';
  }
  if (tokens.some(w => ['vous', 'nous', 'pour', 'tout', 'sous', 'coup'].includes(w))) {
    return 'Pour « ou », arrondis les lèvres et recule la langue. Compare « sous » et « su ».';
  }
  if (tokens.some(w => ['bon', 'bonjour', 'on', 'mon', 'sont', 'maison', 'confirmation'].includes(w))) {
    return 'Dans « bon » ou « maison », laisse résonner la voyelle « on » sans ajouter un son « n » à la fin.';
  }
  if (tokens.some(w => ['pain', 'train', 'demain', 'matin', 'bien', 'main'].includes(w))) {
    return 'Dans « pain » ou « matin », fais résonner la dernière voyelle sans articuler le « n » final.';
  }
  return 'Répète par groupes de sens. Allonge légèrement la dernière syllabe de chaque groupe.';
}
