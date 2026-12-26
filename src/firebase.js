import { normalizeDateKey, confirmedSnapshot } from './sync.js';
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
      { includeMetadataChanges: true },
      (snap) => {
        if (!confirmedSnapshot(snap)) return;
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
      { includeMetadataChanges: true },
      (snap) => {
        if (!confirmedSnapshot(snap)) return;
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
      { includeMetadataChanges: true },
      (snap) => {
        if (!confirmedSnapshot(snap)) return;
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
