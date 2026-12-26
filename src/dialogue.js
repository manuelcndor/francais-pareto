// Introduce the current month's scenes first. Every third day revisit an earlier one.
export function suggestDialogue(scenarios, month, day, scores) {
  const current = scenarios.filter(sc => sc.month === month);
  const unseen = current.find(sc => scores[sc.id] == null);
  if (unseen) return unseen;
  const earlier = scenarios.filter(sc => sc.month < month);
  const pool = day % 3 === 0 && earlier.length ? earlier : current;
  const low = Math.min(...pool.map(sc => scores[sc.id] ?? -1));
  const weak = pool.filter(sc => (scores[sc.id] ?? -1) === low);
  return weak[Math.floor(day / 3) % weak.length];
}

// A review is a separate rehearsal. Only an entire dialogue updates the course.
export function startDialogue(scenario, shuffle, reviewTurns = null) {
  const turns = reviewTurns ?? scenario.turns;
  return {
    scenario, review: reviewTurns !== null, turns,
    choices: turns.map(turn => shuffle(turn.options)),
    history: [], pending: null, oral: false, translated: false,
    draft: '', revealed: false
  };
}

export function currentLine(session) {
  const turn = session.turns[session.history.length];
  return turn && (session.oral ? turn.npcOral : turn.npcFr);
}

export function pickResponse(session, index) {
  if (session.pending || !session.revealed) return false;
  const i = session.history.length;
  const turn = session.turns[i];
  const choice = session.choices[i]?.[index];
  if (!choice) return false;
  session.pending = { turn, choice, draft: session.draft.trim(), model: turn.options.find(option => option.score === 2) };
  return true;
}

export function advanceDialogue(session) {
  if (!session.pending) return false;
  session.history.push(session.pending);
  session.pending = null;
  session.draft = '';
  session.revealed = false;
  return true;
}

export function dialogueResult(session) {
  if (session.history.length !== session.turns.length) return null;
  const score = session.history.reduce((sum, item) => sum + item.choice.score, 0);
  const total = session.turns.length * 2;
  return {
    score, total,
    percent: Math.round(100 * score / total),
    credit: !session.review,
    missed: session.history.filter(item => item.choice.score < 2).map(item => item.turn)
  };
}
