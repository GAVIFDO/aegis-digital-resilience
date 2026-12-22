import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseReady } from './firebase.js';

export const STORAGE_KEY = 'aegis_resilience_profile_v1';

export const DEFAULT_RULES = [
  'Pause and verify before clicking urgent links or sharing codes.',
  'Use unique, high-entropy passphrases and strong 2FA on key accounts.',
  'Respond with calm dignity and stand up for targets of online cruelty.',
  'Protect deep focus with intentional offline resets and night curfews.',
];

export const EMPTY_PROFILE = {
  threatScore: 0,
  sampleAnswers: {},
  urlInspected: false,
  chosenActionId: null,
  defenseScore: 0,
  completedDays: [],
  pledgeSigned: false,
  pledgeName: '',
  pledgeDate: '',
  digitalRules: DEFAULT_RULES,
};

function normalizeProfile(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    ...EMPTY_PROFILE,
    ...data,
    sampleAnswers:
      data.sampleAnswers && typeof data.sampleAnswers === 'object'
        ? data.sampleAnswers
        : {},
    completedDays: Array.isArray(data.completedDays) ? data.completedDays : [],
    digitalRules:
      Array.isArray(data.digitalRules) && data.digitalRules.length > 0
        ? data.digitalRules
        : DEFAULT_RULES,
  };
}

export function loadLocal() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeProfile(JSON.parse(raw)) : { ...EMPTY_PROFILE };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export function saveLocal(profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    return;
  }
}

export async function getCloud(uid) {
  if (!isFirebaseReady || !db || !uid) return null;
  const snap = await getDoc(doc(db, 'profiles', uid));
  return snap.exists() ? normalizeProfile(snap.data()) : null;
}

export async function saveCloud(uid, profile, meta = {}) {
  if (!isFirebaseReady || !db || !uid) return;
  await setDoc(
    doc(db, 'profiles', uid),
    {
      threatScore: Number(profile.threatScore || 0),
      sampleAnswers: profile.sampleAnswers || {},
      urlInspected: Boolean(profile.urlInspected),
      chosenActionId: profile.chosenActionId || null,
      defenseScore: Number(profile.defenseScore || 0),
      completedDays: Array.isArray(profile.completedDays) ? profile.completedDays : [],
      pledgeSigned: Boolean(profile.pledgeSigned),
      pledgeName: profile.pledgeName || '',
      pledgeDate: profile.pledgeDate || '',
      digitalRules: Array.isArray(profile.digitalRules) ? profile.digitalRules : DEFAULT_RULES,
      resilienceScore: Number(profile.resilienceScore || 44),
      displayName: meta.displayName || '',
      email: meta.email || '',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
