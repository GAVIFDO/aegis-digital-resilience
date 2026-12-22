import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowUp,
  Check,
  Cloud,
  Flame,
  Plus,
  Printer,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import ShieldMark from './ShieldMark.jsx';
import { CREATOR_EMAIL, db, isFirebaseConfigured } from '../lib/firebase.js';

const TIP_CATEGORIES = ['All', 'Scams', 'Passwords', 'Kindness', 'Detox'];
const POST_CATEGORIES = ['Scams', 'Passwords', 'Kindness', 'Detox'];

function formatRelativeTime(ts) {
  if (!ts) return 'Just now';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function PrismSeam() {
  const seamRef = useRef(null);
  const rawPct = useMotionValue(50);
  const smoothPct = useSpring(rawPct, { stiffness: 180, damping: 24, mass: 0.4 });
  const hairlineBg = useMotionTemplate`linear-gradient(90deg, transparent 0%, rgba(35,35,40,0.9) 12%, rgba(255,77,0,0.92) ${smoothPct}%, rgba(35,35,40,0.9) 88%, transparent 100%)`;
  const coreGlow = useMotionTemplate`radial-gradient(280px 36px at ${smoothPct}% 50%, rgba(255, 118, 56, 0.55), rgba(255, 77, 0, 0.14) 45%, transparent 78%)`;
  const flareLeft = useMotionTemplate`${smoothPct}%`;

  const handleMove = (event) => {
    const rect = seamRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = Math.max(6, Math.min(94, ((event.clientX - rect.left) / rect.width) * 100));
    rawPct.set(pct);
  };

  return (
    <div
      ref={seamRef}
      onPointerMove={handleMove}
      onPointerLeave={() => rawPct.set(50)}
      className="no-print relative z-10 w-full py-10 sm:py-12 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div className="relative w-full h-14 flex items-center justify-center">
        <motion.div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-14 pointer-events-none"
          style={{ background: coreGlow }}
        />
        <motion.div
          className="w-full h-px relative"
          style={{ background: hairlineBg }}
        />
        <motion.div
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-28 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#FFF0E6] to-transparent shadow-[0_0_22px_rgba(255,77,0,0.95)]"
          style={{ left: flareLeft }}
        />
      </div>
    </div>
  );
}

function MagneticButton({ children, onClick, className = '', type = 'button' }) {
  const ref = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 280, damping: 18, mass: 0.4 });

  const onMove = (event) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * 0.24);
    rawY.set(offsetY * 0.28);
  };

  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export default function CommunitySection({
  score,
  pledgeSigned,
  pledgeName,
  pledgeDate,
  digitalRules,
  onSavePledge,
  onUpdateRules,
  onChangePledgeName,
  user,
  syncStatus,
  onOpenAuth,
  onNotify,
  onJumpToSection,
}) {
  const [newRule, setNewRule] = useState('');
  const [tips, setTips] = useState([]);
  const [tipsLoading, setTipsLoading] = useState(isFirebaseConfigured);
  const [tipsError, setTipsError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [postCategory, setPostCategory] = useState('Scams');
  const [postText, setPostText] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setTipsLoading(false);
      return undefined;
    }

    setTipsLoading(true);
    setTipsError('');
    const tipsQuery = query(collection(db, 'tips'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      tipsQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTips(items);
        setTipsLoading(false);
      },
      (err) => {
        setTipsError(err?.message || 'Unable to load community feed.');
        setTipsLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const filteredTips = useMemo(() => {
    const base =
      categoryFilter === 'All'
        ? tips
        : tips.filter((item) => item.category === categoryFilter);
    const copy = [...base];
    if (sortBy === 'top') {
      copy.sort((a, b) => (Number(b.upvoteCount) || 0) - (Number(a.upvoteCount) || 0));
    }
    return copy;
  }, [tips, categoryFilter, sortBy]);

  const handleAddRule = (event) => {
    event.preventDefault();
    const clean = newRule.trim();
    if (!clean) return;
    if (digitalRules.length >= 8) {
      onNotify('Maximum 8 personal rules per certificate');
      return;
    }
    onUpdateRules([...digitalRules, clean]);
    setNewRule('');
  };

  const handleRemoveRule = (idx) => {
    if (digitalRules.length <= 1) return;
    onUpdateRules(digitalRules.filter((_, i) => i !== idx));
  };

  const handlePostTip = async (event) => {
    event.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!isFirebaseConfigured || !db) {
      onNotify('Add VITE_FIREBASE_* keys in .env to publish live tips');
      return;
    }
    const clean = postText.trim();
    if (clean.length < 8) {
      onNotify('Write at least 8 characters for your tip');
      return;
    }
    setPosting(true);
    try {
      await addDoc(collection(db, 'tips'), {
        text: clean,
        category: postCategory,
        authorUid: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Operator',
        authorEmail: user.email || '',
        upvotedBy: [],
        upvoteCount: 0,
        createdAt: serverTimestamp(),
      });
      setPostText('');
      onNotify('Tip published to Community Safety Board');
    } catch (err) {
      onNotify(err?.message || 'Could not publish tip');
    } finally {
      setPosting(false);
    }
  };

  const handleToggleUpvote = async (tip) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!isFirebaseConfigured || !db) return;
    const ref = doc(db, 'tips', tip.id);
    const already = Array.isArray(tip.upvotedBy) && tip.upvotedBy.includes(user.uid);
    try {
      await updateDoc(ref, {
        upvotedBy: already ? arrayRemove(user.uid) : arrayUnion(user.uid),
        upvoteCount: increment(already ? -1 : 1),
      });
    } catch (err) {
      onNotify(err?.message || 'Unable to update upvote');
    }
  };

  const handleDeleteTip = async (tip) => {
    if (!user || user.uid !== tip.authorUid || !db) return;
    try {
      await deleteDoc(doc(db, 'tips', tip.id));
      onNotify('Post removed');
    } catch (err) {
      onNotify(err?.message || 'Unable to delete post');
    }
  };

  const certificateHolder =
    pledgeName.trim() || user?.displayName || user?.email?.split('@')[0] || 'AEGIS Member';
  const certificateDate =
    pledgeDate ||
    new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <>
      <PrismSeam />

      <section
        id="community"
        className="no-print relative z-10 scroll-mt-24 mx-auto max-w-7xl px-5 sm:px-8 pb-20 sm:pb-24 space-y-14 sm:space-y-16"
      >
        <div className="mx-auto max-w-3xl">
          {!user && (
            <div className="mb-6 rounded-2xl bg-[#141416]/85 border border-[#232328] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[12.5px] text-[#8A8A93]">
                <Cloud className="w-4 h-4 text-[#FF4D00] shrink-0" />
                <span>
                  Guest mode saves progress locally on this browser. Sign in to sync across devices.
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3.5 py-1.5 rounded-full text-[12px] font-medium bg-[#0A0A0B] border border-[#FF4D00]/45 text-[#FF7A3D] hover:bg-[#FF4D00]/12 transition-colors whitespace-nowrap"
              >
                Sign In to Sync
              </button>
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55 }}
            className="relative overflow-hidden rounded-3xl aegis-glass border border-[#232328] p-7 sm:p-11 shadow-[0_30px_90px_rgba(0,0,0,0.7)] text-center"
          >
            <div
              className="pointer-events-none absolute left-1/2 -top-24 -translate-x-1/2 w-96 h-64 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255,77,0,0.2), transparent 70%)',
              }}
            />

            <div className="relative z-10 space-y-6">
              <div>
                <div className="font-mono text-[10.5px] tracking-[0.26em] text-[#FF4D00] uppercase mb-2.5">
                  Personal Commitment · My Digital Rules
                </div>
                <h2 className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-5xl text-[#F4F4F5] leading-[1.06]">
                  My Digital Rules
                </h2>
                <p className="mt-3 text-[14.5px] text-[#8A8A93] max-w-xl mx-auto leading-relaxed">
                  Customize your personal resilience charter, lock it in to earn +10 Resilience
                  Score points, and print your executive pledge certificate.
                </p>
              </div>

              <div className="max-w-md mx-auto">
                <label className="block font-mono text-[9.5px] tracking-[0.2em] text-[#8A8A93] uppercase mb-1.5 text-left">
                  Certificate Name
                </label>
                <input
                  type="text"
                  value={pledgeName}
                  onChange={(e) => onChangePledgeName(e.target.value)}
                  placeholder={user?.displayName || 'Enter your name for the certificate'}
                  className="w-full rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-2.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60 text-center"
                />
              </div>

              <ul className="space-y-2.5 text-left max-w-xl mx-auto">
                {digitalRules.map((rule, idx) => (
                  <li
                    key={`${idx}-${rule.slice(0, 12)}`}
                    className="rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="font-mono text-[10.5px] text-[#FF4D00] mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="text-[13.5px] text-[#F4F4F5]/92 leading-snug">{rule}</span>
                    </div>
                    {digitalRules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(idx)}
                        aria-label="Remove rule"
                        className="w-7 h-7 rounded-lg hover:bg-[#1A1A22] flex items-center justify-center text-[#8A8A93] hover:text-[#FF7A3D] shrink-0 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <form onSubmit={handleAddRule} className="max-w-xl mx-auto flex gap-2">
                <input
                  type="text"
                  maxLength={120}
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  placeholder="Add a personal rule (e.g. No screens during dinner)..."
                  className="flex-1 rounded-xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-2.5 text-[13.5px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#19191F] hover:bg-[#23232B] border border-[#232328] text-[13px] font-medium text-[#F4F4F5] inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <Plus className="w-4 h-4 text-[#FF4D00]" />
                  <span>Add</span>
                </button>
              </form>

              <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
                <MagneticButton
                  onClick={onSavePledge}
                  className={`px-7 py-3.5 rounded-full text-[14px] font-semibold inline-flex items-center gap-2.5 transition-colors ${
                    pledgeSigned
                      ? 'bg-[#0A0A0B] text-[#FF7A3D] border border-[#FF4D00]/60 shadow-[0_0_28px_rgba(255,77,0,0.22)]'
                      : 'bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] shadow-[0_0_32px_rgba(255,77,0,0.45)]'
                  }`}
                >
                  {pledgeSigned ? <Check className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>
                    {pledgeSigned ? 'Pledge Saved · +10 pts' : 'Sign & Save My Pledge'}
                  </span>
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-3.5 rounded-full text-[13.5px] font-medium bg-[#0A0A0B] hover:bg-[#19191F] border border-[#232328] hover:border-[#3A3A44] text-[#F4F4F5] inline-flex items-center gap-2 transition-colors"
                >
                  <Printer className="w-4 h-4 text-[#FF4D00]" />
                  <span>Print Certificate</span>
                </button>
              </div>

              <div className="font-mono text-[10.5px] tracking-[0.18em] text-[#8A8A93] uppercase tabular-nums">
                Score: <span className="text-[#F4F4F5]">{score}</span>/100 · {syncStatus}
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="rounded-3xl aegis-glass border border-[#232328] p-6 sm:p-10 shadow-[0_28px_80px_rgba(0,0,0,0.62)] space-y-7"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#232328]">
            <div>
              <div className="font-mono text-[10.5px] tracking-[0.24em] text-[#FF4D00] uppercase mb-2">
                Real-Time Firestore Feed
              </div>
              <h3 className="font-display font-bold tracking-[-0.025em] text-2xl sm:text-4xl text-[#F4F4F5]">
                Community Safety Tips &amp; Scam Alerts
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1.5">
                {TIP_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-full font-mono text-[10.5px] uppercase border transition-colors ${
                      categoryFilter === cat
                        ? 'bg-[#FF4D00]/16 border-[#FF4D00]/55 text-[#FF7A3D]'
                        : 'bg-[#0A0A0B] border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="h-5 w-px bg-[#232328] hidden sm:block" />
              <div className="flex gap-1 p-1 rounded-full bg-[#0A0A0B] border border-[#232328]">
                {[
                  ['newest', 'Newest'],
                  ['top', 'Top Upvoted'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSortBy(id)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors ${
                      sortBy === id ? 'bg-[#1F1F24] text-[#F4F4F5]' : 'text-[#8A8A93] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handlePostTip}
            className="rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {POST_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPostCategory(cat)}
                    className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase border transition-colors ${
                      postCategory === cat
                        ? 'bg-[#FF4D00] text-[#0A0A0B] border-[#FF4D00] font-semibold'
                        : 'bg-[#141416] text-[#8A8A93] border-[#232328] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[10px] text-[#8A8A93] tabular-nums">
                {postText.length}/280
              </span>
            </div>

            <textarea
              rows={2}
              maxLength={280}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder={
                user
                  ? 'Share a short safety tip or anonymized scam warning (never include real passwords or personal phone numbers)...'
                  : 'Sign in to post a safety tip or anonymized scam warning to the live board...'
              }
              className="w-full rounded-xl bg-[#141416] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none p-3.5 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60 resize-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#8A8A93] uppercase">
                {user
                  ? `Posting as ${user.displayName || user.email?.split('@')[0]}`
                  : 'Authentication required to post or upvote'}
              </span>
              <button
                type="submit"
                disabled={posting}
                className="px-5 py-2 rounded-full bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{user ? (posting ? 'Publishing...' : 'Post Alert') : 'Sign In to Post'}</span>
              </button>
            </div>
          </form>

          {!isFirebaseConfigured ? (
            <div className="rounded-2xl bg-[#0A0A0B]/80 border border-dashed border-[#232328] p-8 text-center space-y-2">
              <Flame className="w-6 h-6 text-[#FF4D00] mx-auto" />
              <div className="font-display font-semibold text-[#F4F4F5]">
                Connect Firebase to activate the live board
              </div>
              <p className="text-[13px] text-[#8A8A93] max-w-md mx-auto">
                Add your <span className="font-mono text-[#F4F4F5]">VITE_FIREBASE_*</span> keys to{' '}
                <span className="font-mono text-[#F4F4F5]">.env</span> to stream real-time posts,
                upvotes, and deletions from the Firestore <span className="font-mono">tips</span>{' '}
                collection.
              </p>
            </div>
          ) : tipsLoading ? (
            <div className="py-10 text-center font-mono text-[11px] tracking-[0.2em] text-[#8A8A93] uppercase">
              Streaming Firestore feed...
            </div>
          ) : tipsError ? (
            <div className="rounded-2xl bg-[#FF4D00]/10 border border-[#FF4D00]/40 p-5 text-[13px] text-[#FFAD87]">
              {tipsError}
            </div>
          ) : filteredTips.length === 0 ? (
            <div className="rounded-2xl bg-[#0A0A0B]/70 border border-[#232328] p-8 text-center text-[13.5px] text-[#8A8A93]">
              No posts in <span className="text-[#F4F4F5]">{categoryFilter}</span> yet. Be the
              first to share a verified tip or anonymized warning.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence initial={false}>
                {filteredTips.map((tip) => {
                  const isCreatorPost =
                    tip.authorEmail?.toLowerCase() === CREATOR_EMAIL;
                  const isOwner = Boolean(user && user.uid === tip.authorUid);
                  const hasUpvoted = Boolean(
                    user && Array.isArray(tip.upvotedBy) && tip.upvotedBy.includes(user.uid)
                  );
                  return (
                    <motion.article
                      key={tip.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.22 }}
                      className="rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] hover:border-[#383842] p-5 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <span className="font-display font-semibold text-[14.5px] text-[#F4F4F5] truncate">
                              {tip.authorName || 'Operator'}
                            </span>
                            {isCreatorPost && (
                              <span className="px-2 py-0.5 rounded-full font-mono text-[9px] tracking-[0.18em] uppercase bg-[#FF4D00]/18 border border-[#FF4D00]/75 text-[#FF8A4C] shadow-[0_0_14px_rgba(255,77,0,0.48)]">
                                Creator
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-[#8A8A93]">
                              · {formatRelativeTime(tip.createdAt)}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full font-mono text-[9.5px] uppercase tracking-[0.14em] bg-[#141416] border border-[#232328] text-[#FF7A3D] shrink-0">
                            {tip.category || 'Scams'}
                          </span>
                        </div>
                        <p className="text-[13.5px] leading-relaxed text-[#F4F4F5]/88 break-words">
                          {tip.text}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#232328]/80">
                        <button
                          type="button"
                          onClick={() => handleToggleUpvote(tip)}
                          className={`px-3 py-1.5 rounded-full font-mono text-[11px] inline-flex items-center gap-1.5 border transition-colors ${
                            hasUpvoted
                              ? 'bg-[#FF4D00]/16 border-[#FF4D00]/55 text-[#FF7A3D]'
                              : 'bg-[#141416] border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5]'
                          }`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{Number(tip.upvoteCount) || 0}</span>
                        </button>

                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTip(tip)}
                            aria-label="Delete post"
                            className="px-2.5 py-1.5 rounded-full text-[11.5px] text-[#8A8A93] hover:text-[#FF7A3D] hover:bg-[#141416] inline-flex items-center gap-1 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </section>

      <footer className="no-print relative z-10 border-t border-[#232328] bg-[#0A0A0B]/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onJumpToSection('overview')}
            className="flex items-center gap-3 group"
          >
            <ShieldMark className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
            <div className="text-left">
              <div className="font-display font-bold tracking-[0.2em] text-[13px] text-[#F4F4F5]">
                AEGIS
              </div>
              <div className="font-mono text-[9px] tracking-[0.22em] text-[#8A8A93] uppercase">
                Digital Resilience Lab
              </div>
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-6 text-[13px] text-[#8A8A93]">
            {['overview', 'threat-lab', 'defense', 'wellbeing', 'community'].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onJumpToSection(id)}
                className="hover:text-[#F4F4F5] capitalize transition-colors"
              >
                {id === 'threat-lab' ? 'Threat Lab' : id}
              </button>
            ))}
          </div>

          <div className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase">
            {isFirebaseConfigured ? 'Firebase Sync Ready' : 'Local-First Mode'}
          </div>
        </div>
      </footer>

      <div className="print-only-certificate">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #FF4D00', paddingBottom: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: '22px', letterSpacing: '0.2em' }}>
              AEGIS
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#52525B' }}>
              Digital Resilience Lab
            </div>
          </div>
          <div style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#52525B' }}>
            <div>RESILIENCE SCORE: {score}/100</div>
            <div>{certificateDate}</div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', letterSpacing: '0.28em', textTransform: 'uppercase', color: '#FF4D00', marginBottom: '8px' }}>
            Certificate of Digital Resilience
          </div>
          <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '36px', fontWeight: 700, margin: '0 0 8px' }}>
            {certificateHolder}
          </h1>
          <p style={{ fontSize: '13px', color: '#3F3F46', margin: 0 }}>
            Commits to practicing calm judgment, strong account defense, online kindness, and mindful digital balance.
          </p>
        </div>

        <div style={{ maxWidth: '640px', margin: '0 auto 28px' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#52525B', marginBottom: '10px' }}>
            My Digital Rules
          </div>
          <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.7', color: '#18181B' }}>
            {digitalRules.map((rule, idx) => (
              <li key={idx} style={{ marginBottom: '4px' }}>
                {rule}
              </li>
            ))}
          </ol>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #D4D4D8', paddingTop: '16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#52525B', letterSpacing: '0.16em', textTransform: 'uppercase' }}>
          <span>Status: {pledgeSigned ? 'Verified Pledge Signed' : 'Draft Commitment'}</span>
          <span>AEGIS Digital Resilience Charter</span>
        </div>
      </div>
    </>
  );
}
