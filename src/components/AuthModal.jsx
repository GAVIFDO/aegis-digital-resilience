import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import ShieldMark from './ShieldMark.jsx';
import { CREATOR_EMAIL } from '../lib/firebase.js';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"
      />
      <path
        fill="#34A853"
        d="M3.5 7.4l3.2 2.3C7.5 7.8 9.6 6.4 12 6.4c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4c-3.7 0-6.9 2.1-8.5 5Z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.6c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-3.8 0-5.2-2.6-5.5-3.8l-3.2 2.5c1.6 3.1 4.9 5.2 8.7 5.2Z"
      />
      <path
        fill="#4285F4"
        d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.8l3 2.5c1.7-1.6 2.8-4 2.8-7.6Z"
      />
    </svg>
  );
}

export default function AuthModal({
  open,
  onClose,
  authState,
  onSignedInNotify,
}) {
  const {
    user,
    busy,
    authError,
    authMessage,
    isConfigured,
    clearFeedback,
    signUpEmail,
    signInEmail,
    signInGoogle,
    resetPassword,
    logOut,
  } = authState;

  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    clearFeedback();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, clearFeedback]);

  const switchMode = (nextMode) => {
    clearFeedback();
    setMode(nextMode);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (mode === 'forgot') {
      await resetPassword(email);
      return;
    }

    if (mode === 'signup') {
      const created = await signUpEmail(email, password, name);
      if (created) {
        onSignedInNotify(`Welcome, ${created.displayName || created.email?.split('@')[0]}`);
        setPassword('');
        onClose();
      }
      return;
    }

    const signed = await signInEmail(email, password);
    if (signed) {
      onSignedInNotify(`Signed in as ${signed.displayName || signed.email?.split('@')[0]}`);
      setPassword('');
      onClose();
    }
  };

  const handleGoogle = async () => {
    const signed = await signInGoogle();
    if (signed) {
      onSignedInNotify(`Synced with ${signed.displayName || signed.email}`);
      onClose();
    }
  };

  const isCreator = user?.email?.toLowerCase() === CREATOR_EMAIL;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-[80] bg-[#0A0A0B]/80 backdrop-blur-md flex items-center justify-center p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl aegis-glass border border-[#232328] p-7 shadow-[0_32px_90px_rgba(0,0,0,0.85)] relative overflow-hidden"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF4D00]/75 to-transparent" />

            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <ShieldMark className="w-9 h-9" />
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#FF4D00] uppercase">
                    AEGIS Cloud Auth
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#F4F4F5]">
                    {user
                      ? 'Operator Profile'
                      : mode === 'signup'
                        ? 'Create Account'
                        : mode === 'forgot'
                          ? 'Reset Password'
                          : 'Sign In to Sync'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[#0A0A0B] border border-[#232328] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isConfigured && (
              <div className="mb-4 rounded-2xl bg-[#FF4D00]/10 border border-[#FF4D00]/40 p-3.5 text-[12px] text-[#FFAD87] leading-relaxed">
                Add <span className="font-mono text-[#F4F4F5]">VITE_FIREBASE_*</span> keys to your{' '}
                <span className="font-mono text-[#F4F4F5]">.env</span> file to activate live auth
                and Firestore sync. Guest progress stays saved in local storage.
              </div>
            )}

            {authError && (
              <div className="mb-4 rounded-2xl bg-[#FF4D00]/12 border border-[#FF4D00]/50 p-3 flex items-start gap-2.5 text-[12.5px] text-[#FFAD87]">
                <AlertCircle className="w-4 h-4 text-[#FF4D00] shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authMessage && (
              <div className="mb-4 rounded-2xl bg-[#141416] border border-[#FF4D00]/40 p-3 flex items-start gap-2.5 text-[12.5px] text-[#F4F4F5]">
                <CheckCircle2 className="w-4 h-4 text-[#FF7A3D] shrink-0 mt-0.5" />
                <span>{authMessage}</span>
              </div>
            )}

            {user ? (
              <div className="space-y-5">
                <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-4 flex items-center gap-3.5">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="w-11 h-11 rounded-full border border-[#FF4D00]/45 object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#141416] border border-[#FF4D00]/45 flex items-center justify-center font-display font-bold text-[#FF7A3D] shrink-0">
                      {(user.displayName || user.email || 'A').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-semibold text-[16px] text-[#F4F4F5] truncate">
                        {user.displayName || user.email?.split('@')[0] || 'Operator'}
                      </span>
                      {isCreator && (
                        <span className="px-2 py-0.5 rounded-full font-mono text-[9px] tracking-[0.18em] uppercase bg-[#FF4D00]/18 border border-[#FF4D00]/70 text-[#FF8A4C] shadow-[0_0_12px_rgba(255,77,0,0.45)]">
                          Creator
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11.5px] text-[#8A8A93] truncate mt-0.5">
                      {user.email}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] px-4 py-3 flex items-center gap-2.5 text-[12.5px] text-[#8A8A93]">
                  <Cloud className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>Firestore profile sync active across devices and refreshes.</span>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await logOut();
                    onSignedInNotify('Signed out — local guest mode');
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-full border border-[#232328] bg-[#0A0A0B] hover:border-[#FF4D00]/50 text-[#F4F4F5] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#FF4D00]" />
                  ) : (
                    <LogOut className="w-4 h-4 text-[#FF4D00]" />
                  )}
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {mode !== 'forgot' && (
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#0A0A0B] border border-[#232328]">
                    {[
                      ['signin', 'Sign In'],
                      ['signup', 'Sign Up'],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => switchMode(id)}
                        className={`py-1.5 rounded-full text-[12.5px] font-medium transition-colors ${
                          mode === id
                            ? 'bg-[#1F1F24] text-[#F4F4F5] border border-[#FF4D00]/45'
                            : 'text-[#8A8A93] hover:text-[#F4F4F5]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                {mode !== 'forgot' && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleGoogle}
                      className="w-full py-2.5 px-4 rounded-full bg-[#0A0A0B] hover:bg-[#19191F] border border-[#232328] hover:border-[#3A3A44] text-[#F4F4F5] text-[13.5px] font-medium inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
                    >
                      <GoogleMark />
                      <span>Continue with Google</span>
                    </button>

                    <div className="flex items-center gap-3 text-[10px] font-mono tracking-[0.2em] text-[#8A8A93] uppercase">
                      <span className="h-px flex-1 bg-[#232328]" />
                      <span>Or Email</span>
                      <span className="h-px flex-1 bg-[#232328]" />
                    </div>
                  </>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {mode === 'signup' && (
                    <div>
                      <label className="block font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-1.5">
                        Display Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Sentinel"
                        className="w-full rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-2.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/75"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-2.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/75"
                    />
                  </div>

                  {mode !== 'forgot' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase">
                          Password
                        </label>
                        {mode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => switchMode('forgot')}
                            className="text-[11.5px] text-[#FF7A3D] hover:text-[#FF9E70] transition-colors"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showPw ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className="w-full rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none pl-4 pr-11 py-2.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/75"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw((prev) => !prev)}
                          aria-label={showPw ? 'Hide password' : 'Show password'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg hover:bg-[#1A1A22] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5]"
                        >
                          {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="aegis-shimmer w-full py-2.5 rounded-full bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(255,77,0,0.34)] transition-colors disabled:opacity-65"
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : mode === 'forgot' ? (
                      <Mail className="w-4 h-4" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                    <span>
                      {mode === 'signup'
                        ? 'Create Account'
                        : mode === 'forgot'
                          ? 'Send Reset Link'
                          : 'Sign In'}
                    </span>
                  </button>

                  {mode === 'forgot' && (
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="w-full py-2 text-[12.5px] text-[#8A8A93] hover:text-[#F4F4F5] inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </button>
                  )}
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
