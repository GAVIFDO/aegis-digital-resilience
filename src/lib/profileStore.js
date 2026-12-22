import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.js';

export const STORAGE_KEY = 'aegis_resilience_profile_v1';

export const DEFAULT_DIGITAL_RULES = [
  'Pause and verify before clicking urgent links or sharing codes.',
  'Use unique, high-entropy passphrases and strong 2FA on key accounts.',
  'Respond with calm dignity and stand up for targets of online cruelty.',
  'Protect deep focus with intentional offline resets and night curfews.',
];

export const DEFAULT_PROFILE = {
  threatScore: 0,
  sampleAnswers: {},
  urlInspected: false,
  chosenActionId: null,
  defenseScore: 0,
  completedDays: [],
  pledgeSigned: false,
  pledgeName: '',
  pledgeDate: '',
  digitalRules: DEFAULT_DIGITAL_RULES,
};

export function loadLocalProfile() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      sampleAnswers:
        parsed.sampleAnswers && typeof parsed.sampleAnswers === 'object'
          ? parsed.sampleAnswers
          : {},
      completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : [],
      digitalRules:
        Array.isArray(parsed.digitalRules) && parsed.digitalRules.length > 0
          ? parsed.digitalRules
          : DEFAULT_DIGITAL_RULES,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveLocalProfile(profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    return;
  }
}

export async function fetchCloudProfile(uid) {
  if (!isFirebaseConfigured || !db || !uid) return null;
  const ref = doc(db, 'profiles', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    ...DEFAULT_PROFILE,
    ...data,
    sampleAnswers:
      data.sampleAnswers && typeof data.sampleAnswers === 'object'
        ? data.sampleAnswers
        : {},
    completedDays: Array.isArray(data.completedDays) ? data.completedDays : [],
    digitalRules:
      Array.isArray(data.digitalRules) && data.digitalRules.length > 0
        ? data.digitalRules
        : DEFAULT_DIGITAL_RULES,
  };
}

export async function persistCloudProfile(uid, profile, userMeta = {}) {
  if (!isFirebaseConfigured || !db || !uid) return;
  const ref = doc(db, 'profiles', uid);
  await setDoc(
    ref,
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
      digitalRules: Array.isArray(profile.digitalRules)
        ? profile.digitalRules
        : DEFAULT_DIGITAL_RULES,
      resilienceScore: Number(profile.resilienceScore || 44),
      displayName: userMeta.displayName || '',
      email: userMeta.email || '',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
