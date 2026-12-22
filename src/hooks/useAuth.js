import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseReady } from '../lib/firebase.js';

function authErrMsg(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect email or password. Try again or reset your password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account already exists for that email. Switch to Sign In.';
  }
  if (code === 'auth/weak-password') {
    return 'Use a stronger password with at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Enter a valid email address.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in popup was closed before completing.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not listed under Firebase Authorized Domains.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while reaching Firebase Authentication.';
  }
  return err?.message || 'Authentication request failed.';
}

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseReady);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    if (!isFirebaseReady || !auth) {
      setLoading(false);
      return undefined;
    }
    return onAuthStateChanged(auth, (next) => {
      setUser(next || null);
      setLoading(false);
    });
  }, []);

  const clearFeedback = useCallback(() => {
    setAuthError('');
    setAuthMessage('');
  }, []);

  const ensureReady = useCallback(() => {
    if (!isFirebaseReady || !auth) {
      setAuthError('Add VITE_FIREBASE_* values in your .env file to enable Firebase Auth.');
      return false;
    }
    return true;
  }, []);

  const signUpEmail = useCallback(
    async (email, password, displayName) => {
      clearFeedback();
      if (!ensureReady()) return null;
      setBusy(true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const name = displayName?.trim();
        if (name) {
          await updateProfile(cred.user, { displayName: name });
          await cred.user.reload();
          setUser(auth.currentUser);
        }
        setAuthMessage('Account created. Cloud sync is active.');
        return auth.currentUser || cred.user;
      } catch (err) {
        setAuthError(authErrMsg(err));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, ensureReady]
  );

  const signInEmail = useCallback(
    async (email, password) => {
      clearFeedback();
      if (!ensureReady()) return null;
      setBusy(true);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        setAuthMessage('Signed in. Syncing your resilience profile.');
        return cred.user;
      } catch (err) {
        setAuthError(authErrMsg(err));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, ensureReady]
  );

  const signInGoogle = useCallback(async () => {
    clearFeedback();
    if (!ensureReady()) return null;
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setAuthMessage('Signed in with Google. Cloud sync active.');
      return cred.user;
    } catch (err) {
      setAuthError(authErrMsg(err));
      return null;
    } finally {
      setBusy(false);
    }
  }, [clearFeedback, ensureReady]);

  const resetPassword = useCallback(
    async (email) => {
      clearFeedback();
      if (!ensureReady()) return false;
      const clean = email.trim();
      if (!clean) {
        setAuthError('Enter your account email first.');
        return false;
      }
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, clean);
        setAuthMessage(`Password reset email sent to ${clean}.`);
        return true;
      } catch (err) {
        setAuthError(authErrMsg(err));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, ensureReady]
  );

  const logOut = useCallback(async () => {
    clearFeedback();
    if (!isFirebaseReady || !auth) return;
    setBusy(true);
    try {
      await signOut(auth);
      setAuthMessage('Signed out safely.');
    } catch (err) {
      setAuthError(authErrMsg(err));
    } finally {
      setBusy(false);
    }
  }, [clearFeedback]);

  return {
    user,
    loading,
    busy,
    authError,
    authMessage,
    isConfigured: isFirebaseReady,
    clearFeedback,
    signUpEmail,
    signInEmail,
    signInGoogle,
    resetPassword,
    logOut,
  };
}
