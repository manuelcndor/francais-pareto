import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  getDocs
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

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

function normalizeDateKey(val) {
  const str = String(val || '').trim();
  return DATE_KEY_RE.test(str) ? str : getLocalDateKey();
}

function buildFirestoreErrorInfo(error, operationType, path) {
  const u = auth.currentUser;
  return {
    error: error instanceof Error ? error.message : String(error),
    code: error?.code || '',
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo: u?.providerData?.map((p) => ({
        providerId: p.providerId,
        email: p.email
      })) || []
    }
  };
}

export function handleFirestoreError(error, operationType, path) {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getStandaloneUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export function normalizeLocalhostGuard() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
    window.location.replace(url.toString());
    return true;
  }
  return false;
}

export function isEmbeddedPreview() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export async function signInWithGoogle() {
  if (normalizeLocalhostGuard()) return { redirected: true };
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return { user: cred.user };
}

export async function signOutUser() {
  await signOut(auth);
}

export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export function subscribeUserData(uid, handlers = {}) {
  const unsubs = [];

  const reportError = (err, operationType, path) => {
    const errInfo = buildFirestoreErrorInfo(err, operationType, path);
    console.error('Firestore Snapshot Error: ', JSON.stringify(errInfo));
    if (typeof handlers.onError === 'function') {
      try {
        handlers.onError(errInfo);
      } catch {}
    }
  };

  const profileRef = doc(db, 'studyProfiles', uid);
  unsubs.push(
    onSnapshot(
      profileRef,
      (snap) => {
        if (typeof handlers.onProfile === 'function') {
          handlers.onProfile(snap.exists() ? snap.data() : null);
        }
      },
      (err) => reportError(err, OperationType.GET, `studyProfiles/${uid}`)
    )
  );

  const srsQuery = query(collection(db, 'srsReviews'), where('ownerId', '==', uid));
  unsubs.push(
    onSnapshot(
      srsQuery,
      (snap) => {
        const map = {};
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          if (data && data.cardId) map[data.cardId] = data;
        });
        if (typeof handlers.onSrs === 'function') {
          handlers.onSrs(map);
        }
      },
      (err) => reportError(err, OperationType.LIST, 'srsReviews')
    )
  );

  const actQuery = query(collection(db, 'activityLogs'), where('ownerId', '==', uid));
  unsubs.push(
    onSnapshot(
      actQuery,
      (snap) => {
        const list = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data());
        });
        if (typeof handlers.onActivities === 'function') {
          handlers.onActivities(list);
        }
      },
      (err) => reportError(err, OperationType.LIST, 'activityLogs')
    )
  );

  return () => {
    unsubs.forEach((u) => {
      try { u(); } catch {}
    });
  };
}

function parseActivitiesArray(logs) {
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
      const dayNum = parseInt(dayStr, 10);
      if (!Number.isNaN(dayNum) && taskKey && DAILY_TASK_KEYS.includes(taskKey)) {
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
        if (lTs > 0 && cTs > 0 && lTs !== cTs) {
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

  if (!hasCloudProfile) {
    daysLeft = local.daysLeft ?? 180;
    dailyMinutes = local.dailyMinutes ?? 30;
    currentDay = local.currentDay ?? 1;
    speechRate = local.speechRate ?? 1.0;
    voiceName = local.voiceName ?? '';
    streak = local.streak ?? 1;
    lastActiveDate = normalizeDateKey(local.lastActiveDate);
    profileChanged = false;
  } else if (!cloudProfile) {
    daysLeft = local.daysLeft ?? 180;
    dailyMinutes = local.dailyMinutes ?? 30;
    currentDay = local.currentDay ?? 1;
    speechRate = local.speechRate ?? 1.0;
    voiceName = local.voiceName ?? '';
    streak = local.streak ?? 1;
    lastActiveDate = normalizeDateKey(local.lastActiveDate);
    profileChanged = true;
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

function clampFiniteInt(val, min, max, fallback) {
  const num = Number(val);
  const safe = Number.isFinite(num) ? Math.round(num) : fallback;
  return Math.min(max, Math.max(min, safe));
}

function clampFiniteNum(val, min, max, fallback) {
  const num = Number(val);
  const safe = Number.isFinite(num) ? num : fallback;
  return Math.min(max, Math.max(min, safe));
}

export async function saveProfileDoc(uid, profile) {
  const path = `studyProfiles/${uid}`;
  try {
    const payload = {
      ownerId: uid,
      daysLeft: clampFiniteInt(profile.daysLeft, 3, 365, 180),
      dailyMinutes: clampFiniteInt(profile.dailyMinutes, 15, 120, 30),
      currentDay: clampFiniteInt(profile.currentDay, 1, 365, 1),
      speechRate: clampFiniteNum(profile.speechRate, 0.5, 1.5, 1.0),
      voiceName: String(profile.voiceName || '').slice(0, 120),
      streak: clampFiniteInt(profile.streak, 0, 10000, 1),
      lastActiveDate: normalizeDateKey(profile.lastActiveDate),
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'studyProfiles', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveSrsReviewDoc(uid, cardId, srs) {
  const docId = `${uid}_${cardId}`;
  const path = `srsReviews/${docId}`;
  try {
    const payload = {
      ownerId: uid,
      cardId: String(cardId).slice(0, 20),
      reps: clampFiniteInt(srs.reps, 0, 1000, 0),
      interval: clampFiniteInt(srs.interval, 0, 365, 0),
      ease: clampFiniteNum(srs.ease, 1.0, 4.0, 2.5),
      dueTs: Math.max(0, Number.isFinite(Number(srs.dueTs)) ? Math.round(Number(srs.dueTs)) : 0),
      mastered: Boolean(srs.mastered),
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'srsReviews', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveActivityLogDoc(uid, activityType, itemId, score, completed) {
  const safeItem = String(itemId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  const docId = `${uid}_${activityType}_${safeItem}`;
  const path = `activityLogs/${docId}`;
  try {
    const payload = {
      ownerId: uid,
      activityType,
      itemId: safeItem,
      score: clampFiniteInt(score, 0, 100, 0),
      completed: Boolean(completed),
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'activityLogs', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function resetUserCloudProgress(uid) {
  try {
    const srsSnap = await getDocs(query(collection(db, 'srsReviews'), where('ownerId', '==', uid)));
    await Promise.all(srsSnap.docs.map((d) => deleteDoc(d.ref)));

    const actSnap = await getDocs(query(collection(db, 'activityLogs'), where('ownerId', '==', uid)));
    await Promise.all(actSnap.docs.map((d) => deleteDoc(d.ref)));

    await deleteDoc(doc(db, 'studyProfiles', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `studyProfiles/${uid}`);
  }
}
