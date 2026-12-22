import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import ShieldMark from './ShieldMark.jsx';

export default function AuthModal({ open, onClose, user, onSignIn, onSignOut }) {
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = handle.trim() || email.split('@')[0] || 'Operator';
    onSignIn({
      handle: cleaned.slice(0, 18),
      email: email.trim() || 'operator@aegis.local',
    });
    setHandle('');
    setEmail('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-[#0A0A0B]/78 backdrop-blur-md flex items-center justify-center p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl aegis-glass border border-[#232328] p-7 shadow-[0_32px_90px_rgba(0,0,0,0.8)] relative overflow-hidden"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF4D00]/70 to-transparent" />

            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <ShieldMark className="w-9 h-9" />
                <div>
                  <div className="font-mono text-[9.5px] tracking-[0.22em] text-[#FF4D00] uppercase">
                    AEGIS Access
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#F4F4F5]">
                    {user ? 'Operator Session' : 'Sign In to Lab'}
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

            {user ? (
              <div className="space-y-5">
                <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-4 space-y-1">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase">
                    Active Identity
                  </div>
                  <div className="font-display font-semibold text-lg text-[#F4F4F5]">
                    {user.handle}
                  </div>
                  <div className="font-mono text-[12px] text-[#8A8A93]">{user.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-full border border-[#232328] bg-[#0A0A0B] hover:border-[#FF4D00]/50 text-[#F4F4F5] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-[#FF4D00]" />
                  <span>End Local Session</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-1.5">
                    Callsign / Name
                  </label>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="e.g. Sentinel"
                    className="w-full rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-2.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-2.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60"
                  />
                </div>
                <p className="text-[12px] text-[#8A8A93]">
                  Local preview session only — no credentials are transmitted or stored remotely.
                </p>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(255,77,0,0.34)] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Enter AEGIS Lab</span>
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
