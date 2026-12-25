import { SIX_MONTH_PHASES } from './data.js';

export const DEFAULT_COURSE_DAYS = 180;
export const MAX_COURSE_DAYS = 365;

export function getCurrentPhase(dayNum, totalDays) {
  const total = Math.min(MAX_COURSE_DAYS, Math.max(3, Math.round(Number(totalDays) || DEFAULT_COURSE_DAYS)));
  const day = Math.max(1, Math.floor(Number(dayNum) || 1));
  if (day >= total) return SIX_MONTH_PHASES.at(-1);
  return SIX_MONTH_PHASES[Math.floor((day - 1) * SIX_MONTH_PHASES.length / total)];
}

// Firestore stores the retry deadline, but not the local lapse counter.
export function isRetry(meta) {
  return meta?.reps === 0 && (meta.dueTs > 0 || meta.lapses > 0);
}

export function retriesFor(cards, srs, filter, now) {
  const ready = [];
  let next = Infinity;
  for (const card of cards) {
    if (filter !== 'all' && card.cat !== filter) continue;
    const meta = srs[card.id];
    if (!isRetry(meta)) continue;
    if (meta.dueTs <= now) ready.push(card);
    else next = Math.min(next, meta.dueTs);
  }
  return { ready, next };
}

/**
 * Pure spaced-repetition schedule calculation shared by grade button labels and rateCard().
 * Tuned for a 6-month (180-day) mastery horizon: intervals grow up to 60–90 days.
 * Mastery requires at least 2 successful reps AND an interval >= 3 days.
 */
export function computeNextSchedule(cardMeta, quality, now = Date.now()) {
  const s = {
    reps: 0,
    interval: 0,
    ease: 2.5,
    dueTs: 0,
    mastered: false,
    lapses: 0,
    ...(cardMeta || {})
  };
  const dayMs = 86400000;
  const q = Number(quality);
  if (![1, 2, 3, 4].includes(q)) throw new RangeError('Évaluation invalide');

  if (q === 1) {
    s.reps = 0;
    s.interval = 0;
    s.ease = Math.max(1.3, Number(((s.ease || 2.5) - 0.2).toFixed(2)));
    s.lapses = (s.lapses || 0) + 1;
    s.dueTs = now + 2 * 60 * 1000;
    s.mastered = false;
  } else if (q === 2) {
    s.reps = Math.max(1, s.reps || 0);
    s.interval = s.interval > 0 ? Math.min(45, Math.max(1, Math.round(s.interval * 1.2))) : 1;
    s.ease = Math.max(1.3, Number(((s.ease || 2.5) - 0.15).toFixed(2)));
    s.dueTs = now + s.interval * dayMs;
    s.mastered = s.reps >= 2 && s.interval >= 3;
  } else if (q === 3) {
    s.reps = (s.reps || 0) + 1;
    if (s.reps === 1) s.interval = 1;
    else if (s.reps === 2) s.interval = 3;
    else s.interval = Math.min(60, Math.round((s.interval || 3) * (s.ease || 2.5)));
    s.ease = Number((s.ease || 2.5).toFixed(2));
    s.dueTs = now + s.interval * dayMs;
    s.mastered = s.reps >= 2 && s.interval >= 3;
  } else {
    s.reps = (s.reps || 0) + 1;
    if (s.reps === 1) {
      s.interval = 3;
    } else {
      const scaled = Math.round(Math.max(2, s.interval || 2) * ((s.ease || 2.5) + 0.3));
      s.interval = Math.min(90, Math.max((s.interval || 2) + 2, scaled));
    }
    s.ease = Math.min(3.0, Number(((s.ease || 2.5) + 0.1).toFixed(2)));
    s.dueTs = now + s.interval * dayMs;
    s.mastered = s.reps >= 2 && s.interval >= 3;
  }

  s.updatedAt = new Date(now).toISOString();
  return s;
}

export function formatScheduleLabel(nextMeta, quality) {
  if (Number(quality) === 1) return '2 min';
  const days = Math.max(1, Math.round(Number(nextMeta?.interval) || 1));
  return days === 1 ? '1 jour' : `${days} jours`;
}

export function isQuizComplete(story, answers) {
  return story.questions.every(({ opts }, i) => {
    const answer = answers?.[i];
    return Number.isInteger(answer) && answer >= 0 && answer < opts.length;
  });
}

// Start with the month's material, then revisit the weakest earlier quiz.
export function suggestStory(stories, month, scores) {
  const available = stories.filter(story => story.month <= month);
  return available.find(story => story.month === month && scores[story.id] !== 100)
    ?? available.reduce((best, story) => {
      const score = scores[story.id] ?? -1;
      return !best || score < (scores[best.id] ?? -1) ? story : best;
    }, null);
}

// Partial counts stay on the device. Only completed tasks use the cloud schema.
export function dayPractice(log, day) {
  const row = log?.[day];
  const ids = values => Array.isArray(values) ? [...new Set(values.filter(id => typeof id === 'string'))] : [];
  return { cards: ids(row?.cards), exercises: ids(row?.exercises), introduced: ids(row?.introduced) };
}

export function registerPractice(log, day, group, id) {
  const row = dayPractice(log, day);
  if (!row[group].includes(id)) row[group].push(id);
  log[day] = row;
  return row[group].length;
}

export function newCardAllowance(cardsPerDay, introduced, extra = 0) {
  return Math.max(0, Math.min(12, Math.max(5, cardsPerDay)) + extra - introduced);
}

export function dailyPlan(minutes, completed = {}) {
  const listening = Math.round(minutes * 0.35);
  const srs = Math.round(minutes * 0.25);
  const builder = Math.round(minutes * 0.25);
  const durations = { listening, srs, builder, mission: minutes - listening - srs - builder };
  const pending = Object.keys(durations).filter(key => !completed[key]);
  return { durations, next: pending[0], done: 4 - pending.length,
    remaining: pending.reduce((sum, key) => sum + durations[key], 0) };
}
