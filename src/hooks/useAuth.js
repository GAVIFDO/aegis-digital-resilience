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
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase.js';

function mapAuthError(err) {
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
    return 'This domain is not yet listed under Firebase Authorized Domains.';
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
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser || null);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const clearFeedback = useCallback(() => {
    setAuthError('');
    setAuthMessage('');
  }, []);

  const requireConfig = useCallback(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthError(
        'Firebase keys are not configured yet. Add VITE_FIREBASE_* values in your .env file.'
      );
      return false;
    }
    return true;
  }, []);

  const signUpEmail = useCallback(
    async (email, password, displayName) => {
      clearFeedback();
      if (!requireConfig()) return null;
      setBusy(true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const cleanName = displayName?.trim();
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
          await cred.user.reload();
          setUser(auth.currentUser);
        }
        setAuthMessage('Account created. Cloud sync is now active.');
        return auth.currentUser || cred.user;
      } catch (err) {
        setAuthError(mapAuthError(err));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, requireConfig]
  );

  const signInEmail = useCallback(
    async (email, password) => {
      clearFeedback();
      if (!requireConfig()) return null;
      setBusy(true);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        setAuthMessage('Signed in. Syncing your resilience profile.');
        return cred.user;
      } catch (err) {
        setAuthError(mapAuthError(err));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, requireConfig]
  );

  const signInGoogle = useCallback(async () => {
    clearFeedback();
    if (!requireConfig()) return null;
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setAuthMessage('Signed in with Google. Cloud sync active.');
      return cred.user;
    } catch (err) {
      setAuthError(mapAuthError(err));
      return null;
    } finally {
      setBusy(false);
    }
  }, [clearFeedback, requireConfig]);

  const resetPassword = useCallback(
    async (email) => {
      clearFeedback();
      if (!requireConfig()) return false;
      const clean = email.trim();
      if (!clean) {
        setAuthError('Enter your account email first.');
        return false;
      }
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, clean);
        setAuthMessage(`Password reset email sent to ${clean}. Check your inbox.`);
        return true;
      } catch (err) {
        setAuthError(mapAuthError(err));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, requireConfig]
  );

  const logOut = useCallback(async () => {
    clearFeedback();
    if (!isFirebaseConfigured || !auth) return;
    setBusy(true);
    try {
      await signOut(auth);
      setAuthMessage('Signed out safely.');
    } catch (err) {
      setAuthError(mapAuthError(err));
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
    isConfigured: isFirebaseConfigured,
    clearFeedback,
    signUpEmail,
    signInEmail,
    signInGoogle,
    resetPassword,
    logOut,
  };
}
