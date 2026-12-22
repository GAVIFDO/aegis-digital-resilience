import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SpotlightCard from './SpotlightCard.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import SectionPill from './SectionPill.jsx';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const WORD_POOL = [
  'obsidian',
  'citadel',
  'beacon',
  'cinder',
  'falcon',
  'vector',
  'quartz',
  'harbor',
  'prism',
  'summit',
  'granite',
  'kestrel',
  'solstice',
  'anchor',
  'signal',
  'horizon',
  'cipher',
  'cobalt',
  'marble',
  'vertex',
  'timber',
  'lantern',
  'meridian',
  'ember',
  'copper',
  'canyon',
  'shield',
  'orbit',
  'atlas',
  'zenith',
];

const SYMBOLS = ['!', '#', '$', '%', '&', '*', '+', '?'];

function fmtCrackTime(bits) {
  if (bits <= 0) return '—';
  const secs = Math.pow(2, bits) / 1e10;
  if (secs < 1) return 'Instant';
  if (secs < 60) return `${Math.round(secs)} seconds`;
  const mins = secs / 60;
  if (mins < 60) return `${Math.round(mins)} minutes`;
  const hrs = mins / 60;
  if (hrs < 24) return `${Math.round(hrs)} hours`;
  const days = hrs / 24;
  if (days < 365) return `${Math.round(days)} days`;
  const yrs = days / 365.25;
  if (yrs < 100) return `${Math.round(yrs)} years`;
  if (yrs < 1000) return `${Math.round(yrs / 10) * 10} years`;
  if (yrs < 1e6) return `${Math.round(yrs / 1000)}k years`;
  if (yrs < 1e9) return `${Math.round(yrs / 1e6)}M years`;
  return 'Millennia+';
}

function calcEntropy(pw) {
  const length = pw.length;
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSymbol = /[^a-zA-Z0-9]/.test(pw);

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 33;

  const warnings = [];
  if (/(.)\1{2,}/.test(pw)) warnings.push('Repeated character run');
  if (/012|123|234|345|456|567|678|789|abc|bcd|cde|qwer|asdf|zxcv/i.test(pw)) {
    warnings.push('Keyboard or sequential pattern');
  }
  if (/password|admin|welcome|letmein|qwerty|dragon|iloveyou|aegis/i.test(pw)) {
    warnings.push('Common dictionary phrase');
  }
  if (/(19|20)\d{2}/.test(pw)) {
    warnings.push('Year pattern reduces search space');
  }
  if (length > 0 && length < 12) {
    warnings.push('Shorter than 12 characters');
  }

  let entropy = pool > 0 && length > 0 ? Math.round(length * Math.log2(pool)) : 0;
  if (warnings.length > 0) {
    entropy = Math.max(4, entropy - warnings.length * 10);
  }

  let tier = 'AWAITING INPUT';
  let scoreAward = 0;
  if (length > 0) {
    if (entropy >= 88) {
      tier = 'FORTRESS GRADE';
      scoreAward = 18;
    } else if (entropy >= 64) {
      tier = 'STRONG DEFENSE';
      scoreAward = 18;
    } else if (entropy >= 45) {
      tier = 'MODERATE';
      scoreAward = 11;
    } else {
      tier = 'VULNERABLE';
      scoreAward = 4;
    }
  }

  const gaugePct = Math.min(100, Math.round((entropy / 128) * 100));

  return {
    length,
    pool,
    entropy,
    tier,
    crackTime: fmtCrackTime(entropy),
    scoreAward,
    gaugePct,
    warnings,
    checks: [
      { key: 'lower', label: 'Lowercase', ok: hasLower },
      { key: 'upper', label: 'Uppercase', ok: hasUpper },
      { key: 'digit', label: 'Digits', ok: hasDigit },
      { key: 'symbol', label: 'Symbols', ok: hasSymbol },
      { key: 'length', label: '14+ Chars', ok: length >= 14 },
    ],
  };
}

function buildPassphrase({ wordCount, separator, capitalize, includeNumber, includeSymbol }) {
  const bytes = new Uint32Array(wordCount + 2);
  window.crypto.getRandomValues(bytes);

  const chosen = [];
  for (let i = 0; i < wordCount; i += 1) {
    let w = WORD_POOL[bytes[i] % WORD_POOL.length];
    if (capitalize) {
      w = w.charAt(0).toUpperCase() + w.slice(1);
    }
    chosen.push(w);
  }

  let output = chosen.join(separator);
  if (includeNumber) {
    output += `${separator}${(bytes[wordCount] % 90) + 10}`;
  }
  if (includeSymbol) {
    output += SYMBOLS[bytes[wordCount + 1] % SYMBOLS.length];
  }
  return output;
}

export default function DefenseSection({ defenseScore, onDefenseUpdate }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPw, setCopiedPw] = useState(false);

  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState(true);
  const [includeNumber, setIncludeNumber] = useState(true);
  const [includeSymbol, setIncludeSymbol] = useState(true);
  const [passphrase, setPassphrase] = useState(() =>
    buildPassphrase({
      wordCount: 4,
      separator: '-',
      capitalize: true,
      includeNumber: true,
      includeSymbol: true,
    })
  );
  const [copiedPhrase, setCopiedPhrase] = useState(false);

  const stats = useMemo(() => calcEntropy(password), [password]);

  useEffect(() => {
    if (stats.scoreAward > defenseScore) {
      onDefenseUpdate(stats.scoreAward);
    }
  }, [stats.scoreAward, defenseScore, onDefenseUpdate]);

  const regenPhrase = (overrides = {}) => {
    const cfg = {
      wordCount,
      separator,
      capitalize,
      includeNumber,
      includeSymbol,
      ...overrides,
    };
    setPassphrase(buildPassphrase(cfg));
  };

  const copyText = async (value, setter) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setter(true);
      window.setTimeout(() => setter(false), 1600);
    } catch {
      setter(false);
    }
  };

  const applyToAnalyzer = () => {
    setPassword(passphrase);
    setShowPassword(true);
  };

  return (
    <section
      id="defense"
      className="relative z-10 scroll-mt-24 mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -right-24 top-10 w-[460px] h-[460px] rounded-full aegis-blob-orange" />
        <div className="absolute -left-24 bottom-0 w-[400px] h-[400px] rounded-full aegis-blob-slate" />
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <SectionPill label="Account Defense · Entropy Studio" className="mb-4" />
          <h2 className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-5xl text-[#F4F4F5] leading-[1.08]">
            Measure resistance in pure entropy.
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] px-4 py-2 rounded-full bg-[#141416] border border-[#232328] text-[#8A8A93] uppercase self-start md:self-auto">
          <Lock className="w-3.5 h-3.5 text-[#FF4D00]" />
          Local Memory Only · {defenseScore}/18 pts
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <SpotlightCard
          as="motion"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7 rounded-3xl aegis-glass p-6 sm:p-9 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center">
                  <KeyRound className="w-4.5 h-4.5 text-[#FF4D00]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#F4F4F5]">
                    Live Entropy Analyzer
                  </h3>
                  <p className="text-[12.5px] text-[#8A8A93]">
                    Never leaves your browser memory or hits any server.
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                {[
                  ['Weak', 'summer2024'],
                  ['Reuse', 'Passw0rd123!'],
                  ['Strong', 'V3ctor-Quartz#91-Orbit'],
                ].map(([label, sample]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setPassword(sample)}
                    className="px-2.5 py-1 rounded-full bg-[#0A0A0B] border border-[#232328] hover:border-[#FF4D00]/45 font-mono text-[10px] uppercase text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                spellCheck="false"
                placeholder="Type or apply a passphrase to compute real-time entropy..."
                className="w-full rounded-2xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none py-4 pl-4 pr-24 font-mono text-[15px] text-[#F4F4F5] placeholder:text-[#8A8A93]/75 placeholder:font-sans"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-9 h-9 rounded-xl hover:bg-[#1B1B22] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => copyText(password, setCopiedPw)}
                  aria-label="Copy password"
                  className="w-9 h-9 rounded-xl hover:bg-[#1B1B22] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                >
                  {copiedPw ? <Check className="w-4 h-4 text-[#FF4D00]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#FF7A3D] uppercase">
                  {stats.tier}
                </span>
                <span className="font-mono text-[11px] text-[#8A8A93] tabular-nums">
                  {stats.entropy} / 128 bits benchmark
                </span>
              </div>

              <div className="relative h-3 w-full rounded-full bg-[#18181D] border border-[#232328] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#B83500] via-[#FF4D00] to-[#FF9B66]"
                  animate={{ width: `${stats.gaugePct}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                  style={{
                    boxShadow: stats.entropy > 0 ? '0 0 18px rgba(255, 77, 0, 0.7)' : 'none',
                  }}
                />
                <div className="pointer-events-none absolute inset-0 flex justify-evenly">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className="w-px h-full bg-[#0A0A0B]/70" />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-xl bg-[#141416] border border-[#232328] p-3">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#9A9AA3] uppercase">
                    Length
                  </div>
                  <div className="font-mono text-xl font-semibold text-[#F4F4F5] tabular-nums mt-0.5">
                    <AnimatedNumber value={stats.length} />
                  </div>
                </div>
                <div className="rounded-xl bg-[#141416] border border-[#232328] p-3">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#9A9AA3] uppercase">
                    Char Pool
                  </div>
                  <div className="font-mono text-xl font-semibold text-[#F4F4F5] tabular-nums mt-0.5">
                    <AnimatedNumber value={stats.pool} />
                  </div>
                </div>
                <div className="rounded-xl bg-[#141416] border border-[#232328] p-3">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#9A9AA3] uppercase">
                    Entropy
                  </div>
                  <div className="font-mono text-xl font-semibold text-[#FF7A3D] tabular-nums mt-0.5">
                    <AnimatedNumber value={stats.entropy} suffix="b" />
                  </div>
                </div>
                <div className="rounded-xl bg-[#141416] border border-[#232328] p-3 overflow-hidden">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#9A9AA3] uppercase">
                    Crack Time
                  </div>
                  <div className="font-mono text-[14px] font-semibold text-[#F4F4F5] mt-1.5 min-h-[20px]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={stats.crackTime}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="block truncate"
                      >
                        {stats.crackTime}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {stats.checks.map((c) => (
                <span
                  key={c.key}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] uppercase border transition-colors ${
                    c.ok
                      ? 'border-[#FF4D00]/50 bg-[#FF4D00]/12 text-[#FF7A3D]'
                      : 'border-[#232328] bg-[#0A0A0B] text-[#8A8A93]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${c.ok ? 'bg-[#FF4D00]' : 'bg-[#383842]'}`}
                  />
                  {c.label}
                </span>
              ))}
            </div>

            <div className="rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] p-4">
              {stats.length === 0 ? (
                <div className="text-[12.5px] text-[#8A8A93] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8A8A93] shrink-0" />
                  <span>Test any password or click Apply on the Passphrase Builder to score 18/18.</span>
                </div>
              ) : stats.warnings.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="font-mono text-[9.5px] tracking-[0.18em] text-[#FF7A3D] uppercase inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Pattern Warnings
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stats.warnings.map((w) => (
                      <span
                        key={w}
                        className="text-[12px] px-2.5 py-1 rounded-lg bg-[#FF4D00]/10 border border-[#FF4D00]/30 text-[#FFAD87]"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-[12.5px] text-[#F4F4F5] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>Zero predictable patterns detected — high resistance against automated cracking.</span>
                </div>
              )}
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard
          as="motion"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="lg:col-span-5 rounded-3xl aegis-glass p-6 sm:p-9 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            <div>
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                Passphrase Builder
              </div>
              <h3 className="font-display font-bold text-xl text-[#F4F4F5] mt-1">
                One-click memorable entropy
              </h3>
              <p className="text-[13px] text-[#8A8A93] mt-1">
                Powered by Web Crypto CSPRNG randomness directly inside your browser.
              </p>
            </div>

            <div className="rounded-2xl bg-[#0A0A0B] border border-[#FF4D00]/40 p-5 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="font-mono text-[15px] sm:text-[16px] text-[#F4F4F5] break-all leading-relaxed min-h-[52px] flex items-center">
                {passphrase}
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[#232328]">
                <button
                  type="button"
                  onClick={() => regenPhrase()}
                  className="aegis-shimmer flex-1 py-2 px-3 rounded-xl bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Generate</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(passphrase, setCopiedPhrase)}
                  className="py-2 px-3.5 rounded-xl bg-[#141416] border border-[#232328] hover:border-[#FF4D00]/45 text-[13px] font-medium text-[#F4F4F5] inline-flex items-center gap-1.5 transition-colors"
                >
                  {copiedPhrase ? (
                    <Check className="w-3.5 h-3.5 text-[#FF4D00]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedPhrase ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-2">
                  <span>Word Count</span>
                  <span className="text-[#F4F4F5]">{wordCount} words</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setWordCount(n);
                        regenPhrase({ wordCount: n });
                      }}
                      className={`py-2 rounded-xl font-mono text-[12px] border transition-colors ${
                        wordCount === n
                          ? 'bg-[#FF4D00]/16 border-[#FF4D00]/55 text-[#FF7A3D]'
                          : 'bg-[#0A0A0B] border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-2">
                  Separator
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    ['-', 'Dash'],
                    ['.', 'Dot'],
                    ['_', 'Under'],
                    [' ', 'Space'],
                  ].map(([sep, label]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setSeparator(sep);
                        regenPhrase({ separator: sep });
                      }}
                      className={`py-2 rounded-xl font-mono text-[11px] border transition-colors ${
                        separator === sep
                          ? 'bg-[#FF4D00]/16 border-[#FF4D00]/55 text-[#FF7A3D]'
                          : 'bg-[#0A0A0B] border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  [
                    'Caps',
                    capitalize,
                    () => {
                      const next = !capitalize;
                      setCapitalize(next);
                      regenPhrase({ capitalize: next });
                    },
                  ],
                  [
                    'Number',
                    includeNumber,
                    () => {
                      const next = !includeNumber;
                      setIncludeNumber(next);
                      regenPhrase({ includeNumber: next });
                    },
                  ],
                  [
                    'Symbol',
                    includeSymbol,
                    () => {
                      const next = !includeSymbol;
                      setIncludeSymbol(next);
                      regenPhrase({ includeSymbol: next });
                    },
                  ],
                ].map(([label, active, toggle]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={toggle}
                    className={`py-2 rounded-xl font-mono text-[10.5px] uppercase border transition-colors ${
                      active
                        ? 'bg-[#FF4D00]/14 border-[#FF4D00]/50 text-[#FF7A3D]'
                        : 'bg-[#0A0A0B] border-[#232328] text-[#8A8A93]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={applyToAnalyzer}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0A0A0B] border border-[#232328] hover:border-[#FF4D00]/55 text-[13px] font-medium text-[#F4F4F5] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
            <span>Send to Entropy Analyzer</span>
          </button>
        </SpotlightCard>
      </div>
    </section>
  );
}
