// A cached empty query or local echo must never start a guest upload.
// includeMetadataChanges delivers the server confirmation even for identical data.
export function confirmedSnapshot({ metadata }) {
  return !metadata.fromCache && !metadata.hasPendingWrites;
}

const DATE_KEY_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const DAILY_TASK_KEYS = ['listening', 'srs', 'builder', 'mission'];

export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const y = safe.getFullYear();
  const m = String(safe.getMonth() + 1).padStart(2, '0');
  const day = String(safe.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function normalizeDateKey(val) {
  const str = String(val || '').trim();
  return DATE_KEY_RE.test(str) ? str : getLocalDateKey();
}

export function parseActivitiesArray(logs) {
  const completedDays = {};
  const completedExercises = {};
  const completedScenarios = {};
  const completedListening = {};

  if (!Array.isArray(logs)) {
    return { completedDays, completedExercises, completedScenarios, completedListening };
  }

  for (const row of logs) {
    if (!row || !row.activityType || !row.itemId) continue;
    if (row.activityType === 'listening' && row.completed) {
      completedListening[row.itemId] = Math.max(completedListening[row.itemId] ?? 0, Number(row.score) || 0);
    } else if (row.activityType === 'exercise' && row.completed) {
      completedExercises[row.itemId] = true;
    } else if (row.activityType === 'scenario' && row.completed) {
      completedScenarios[row.itemId] = Math.max(completedScenarios[row.itemId] ?? 0, Number(row.score) || 0);
    } else if (row.activityType === 'daily_task') {
      const [dayStr, taskKey] = String(row.itemId).split('_');
      const dayNum = Number(dayStr);
      if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 365 && taskKey && DAILY_TASK_KEYS.includes(taskKey)) {
        if (!completedDays[dayNum]) {
          completedDays[dayNum] = { listening: false, srs: false, builder: false, mission: false };
        }
        completedDays[dayNum][taskKey] = Boolean(row.completed);
      }
    }
  }

  return { completedDays, completedExercises, completedScenarios, completedListening };
}

function parseTimestampMs(iso) {
  if (!iso) return 0;
  const ts = Date.parse(iso);
  return Number.isFinite(ts) ? ts : 0;
}

/**
 * Pure merge of local guest progress with Firestore cloud snapshots.
 * Returns merged client state plus lists of local records that should be uploaded to cloud.
 */
export function mergeGuestWithCloudState(localState = {}, cloudData = {}) {
  const local = localState || {};
  const cloud = cloudData || {};

  // 1. Merge SRS cards
  const localSrs = local.srs && typeof local.srs === 'object' ? local.srs : {};
  const hasCloudSrs = cloud.srs !== undefined;
  const cloudSrs = hasCloudSrs && cloud.srs && typeof cloud.srs === 'object' ? cloud.srs : {};
  const mergedSrs = {};
  const dirtySrsIds = [];

  if (!hasCloudSrs) {
    for (const [cardId, card] of Object.entries(localSrs)) {
      mergedSrs[cardId] = { ...card };
    }
  } else {
    const allCardIds = new Set([...Object.keys(cloudSrs), ...Object.keys(localSrs)]);
    for (const cardId of allCardIds) {
      const l = localSrs[cardId];
      const c = cloudSrs[cardId];
      if (l && !c) {
        mergedSrs[cardId] = { ...l };
        dirtySrsIds.push(cardId);
      } else if (c && !l) {
        mergedSrs[cardId] = { ...c };
      } else if (l && c) {
        const lTs = parseTimestampMs(l.updatedAt);
        const cTs = parseTimestampMs(c.updatedAt);
        let pickLocal = false;
        if (lTs !== cTs) {
          pickLocal = lTs > cTs;
        } else {
          const lReps = Number(l.reps) || 0;
          const cReps = Number(c.reps) || 0;
          const lDue = Number(l.dueTs) || 0;
          const cDue = Number(c.dueTs) || 0;
          if (lReps !== cReps) pickLocal = lReps > cReps;
          else if (Boolean(l.mastered) !== Boolean(c.mastered)) pickLocal = Boolean(l.mastered);
          else pickLocal = lDue > cDue;
        }

        if (pickLocal) {
          mergedSrs[cardId] = { ...c, ...l };
          dirtySrsIds.push(cardId);
        } else {
          const mergedCard = { ...c };
          if (typeof l.lapses === 'number' && mergedCard.lapses === undefined) {
            mergedCard.lapses = l.lapses;
          }
          mergedSrs[cardId] = mergedCard;
        }
      }
    }
  }

  // 2. Merge Activities (listening, exercises, scenarios, daily tasks)
  const hasCloudActs =
    cloud.activities !== undefined ||
    cloud.completedDays !== undefined ||
    cloud.completedExercises !== undefined ||
    cloud.completedScenarios !== undefined ||
    cloud.completedListening !== undefined;

  const dirtyActivities = [];
  let mergedListening;
  let mergedScenarios;
  let mergedExercises;
  let mergedDays;

  if (!hasCloudActs) {
    mergedListening = { ...(local.completedListening || {}) };
    mergedScenarios = { ...(local.completedScenarios || {}) };
    mergedExercises = { ...(local.completedExercises || {}) };
    mergedDays = {};
    for (const [dayKey, tasks] of Object.entries(local.completedDays || {})) {
      mergedDays[dayKey] = { listening: false, srs: false, builder: false, mission: false, ...(tasks || {}) };
    }
  } else {
    const parsedCloudActs = Array.isArray(cloud.activities)
      ? parseActivitiesArray(cloud.activities)
      : {
          completedDays: cloud.completedDays || {},
          completedExercises: cloud.completedExercises || {},
          completedScenarios: cloud.completedScenarios || {},
          completedListening: cloud.completedListening || {}
        };

    const localListening = local.completedListening || {};
    const cloudListening = parsedCloudActs.completedListening;
    mergedListening = { ...cloudListening };
    for (const [id, rawScore] of Object.entries(localListening)) {
      const localScore = Math.min(100, Math.max(0, Math.round(Number(rawScore) || 0)));
      const cloudScore = cloudListening[id];
      if (cloudScore === undefined || localScore > cloudScore) {
        mergedListening[id] = localScore;
        dirtyActivities.push({ activityType: 'listening', itemId: id, score: localScore, completed: true });
      }
    }

    const localScenarios = local.completedScenarios || {};
    const cloudScenarios = parsedCloudActs.completedScenarios;
    mergedScenarios = { ...cloudScenarios };
    for (const [id, rawScore] of Object.entries(localScenarios)) {
      const localScore = Math.min(100, Math.max(0, Math.round(Number(rawScore) || 0)));
      const cloudScore = cloudScenarios[id];
      if (cloudScore === undefined || localScore > cloudScore) {
        mergedScenarios[id] = localScore;
        dirtyActivities.push({ activityType: 'scenario', itemId: id, score: localScore, completed: true });
      }
    }

    const localExercises = local.completedExercises || {};
    const cloudExercises = parsedCloudActs.completedExercises;
    mergedExercises = { ...cloudExercises };
    for (const [id, done] of Object.entries(localExercises)) {
      if (done && !cloudExercises[id]) {
        mergedExercises[id] = true;
        dirtyActivities.push({ activityType: 'exercise', itemId: id, score: 100, completed: true });
      }
    }

    const localDays = local.completedDays || {};
    const cloudDays = parsedCloudActs.completedDays;
    mergedDays = {};
    const allDays = new Set([...Object.keys(cloudDays), ...Object.keys(localDays)]);
    for (const dayKey of allDays) {
      const cDay = cloudDays[dayKey] || { listening: false, srs: false, builder: false, mission: false };
      const lDay = localDays[dayKey] || { listening: false, srs: false, builder: false, mission: false };
      const row = { listening: false, srs: false, builder: false, mission: false };
      for (const taskKey of DAILY_TASK_KEYS) {
        row[taskKey] = Boolean(cDay[taskKey] || lDay[taskKey]);
        if (lDay[taskKey] && !cDay[taskKey]) {
          dirtyActivities.push({
            activityType: 'daily_task',
            itemId: `${dayKey}_${taskKey}`,
            score: 100,
            completed: true
          });
        }
      }
      mergedDays[dayKey] = row;
    }
  }

  // 3. Merge Profile
  const hasCloudProfile = Object.prototype.hasOwnProperty.call(cloud, 'profile') && cloud.profile !== undefined;
  const cloudProfile = hasCloudProfile ? cloud.profile : null;
  let profileChanged = false;
  let daysLeft;
  let dailyMinutes;
  let currentDay;
  let speechRate;
  let voiceName;
  let streak;
  let lastActiveDate;

  if (!cloudProfile) {
    daysLeft = local.daysLeft ?? 180;
    dailyMinutes = local.dailyMinutes ?? 30;
    currentDay = local.currentDay ?? 1;
    speechRate = local.speechRate ?? 1.0;
    voiceName = local.voiceName ?? '';
    streak = local.streak ?? 1;
    lastActiveDate = normalizeDateKey(local.lastActiveDate);
    profileChanged = hasCloudProfile;
  } else {
    const localHasProgress =
      dirtySrsIds.length > 0 ||
      dirtyActivities.length > 0 ||
      parseTimestampMs(local.updatedAt) > parseTimestampMs(cloudProfile.updatedAt);

    daysLeft = localHasProgress && local.daysLeft
      ? local.daysLeft
      : (cloudProfile.daysLeft ?? local.daysLeft ?? 180);
    dailyMinutes = cloudProfile.dailyMinutes ?? local.dailyMinutes ?? 30;
    speechRate = cloudProfile.speechRate ?? local.speechRate ?? 1.0;
    voiceName = cloudProfile.voiceName || local.voiceName || '';

    const cloudDay = cloudProfile.currentDay ?? 1;
    const localDay = local.currentDay ?? 1;
    currentDay = localHasProgress ? Math.max(cloudDay, localDay) : cloudDay;
    if (currentDay > daysLeft) currentDay = daysLeft;

    const cloudStreak = cloudProfile.streak ?? 1;
    const localStreak = local.streak ?? 1;
    streak = localHasProgress ? Math.max(cloudStreak, localStreak) : cloudStreak;

    const cloudDate = normalizeDateKey(cloudProfile.lastActiveDate);
    const localDate = DATE_KEY_RE.test(String(local.lastActiveDate || ''))
      ? String(local.lastActiveDate)
      : cloudDate;
    lastActiveDate = localHasProgress && localDate > cloudDate ? localDate : cloudDate;

    profileChanged =
      daysLeft !== cloudProfile.daysLeft ||
      dailyMinutes !== cloudProfile.dailyMinutes ||
      currentDay !== cloudProfile.currentDay ||
      speechRate !== cloudProfile.speechRate ||
      voiceName !== (cloudProfile.voiceName ?? '') ||
      streak !== cloudProfile.streak ||
      lastActiveDate !== cloudProfile.lastActiveDate;
  }

  return {
    mergedState: {
      ...local,
      updatedAt: parseTimestampMs(cloudProfile?.updatedAt) > parseTimestampMs(local.updatedAt)
        ? cloudProfile.updatedAt : local.updatedAt,
      daysLeft,
      dailyMinutes,
      currentDay,
      speechRate,
      voiceName,
      streak,
      lastActiveDate,
      srs: mergedSrs,
      completedDays: mergedDays,
      completedExercises: mergedExercises,
      completedScenarios: mergedScenarios,
      completedListening: mergedListening
    },
    dirtySrsIds,
    dirtyActivities,
    profileChanged
  };
}
