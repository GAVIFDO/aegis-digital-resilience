import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  SunMedium,
} from 'lucide-react';

const SCAM_SAMPLES = [
  {
    label: 'Urgent Bank SMS',
    text: 'URGENT: Your account is suspended! Verify your password immediately within 24 hours at http://secure-bank-verify.xyz/login or lose access.',
  },
  {
    label: 'Fake Cloud Alert',
    text: 'Final Notice: unusual sign-in detected. Confirm your OTP code and billing card now via bit.ly/reset-vault-now to avoid wire hold.',
  },
  {
    label: 'Verified Notice',
    text: 'Monthly digest: Your scheduled backup finished successfully. Review activity anytime directly from your official app settings.',
  },
];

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
];

const DETOX_PRESETS = [
  { id: 'reset', label: '20s Reset', seconds: 20 },
  { id: 'calm', label: '5m Calm', seconds: 300 },
  { id: 'deep', label: '25m Deep', seconds: 1500 },
];

const HABIT_ITEMS = [
  {
    id: 'notifications',
    title: 'Batch Notifications',
    detail: 'Check messages twice per block instead of reactive alerts.',
    points: 3,
  },
  {
    id: 'curfew',
    title: 'Screen Curfew · 22:00',
    detail: 'Power down high-glare feeds one hour before rest.',
    points: 4,
  },
  {
    id: 'pause',
    title: 'Kindness Pause',
    detail: 'Wait ten seconds before replying to heated threads.',
    points: 3,
  },
];

function analyzeThreatInput(raw) {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const flags = [];
  let risk = 0;

  if (/urgent|immediately|suspended|final notice|24 hours|locked|act now|last warning/.test(lower)) {
    risk += 26;
    flags.push({ label: 'Urgency coercion', detail: 'Pressures rapid action to bypass careful judgment.' });
  }
  if (/password|otp|pin|seed phrase|passcode|billing card|cvv|social security/.test(lower)) {
    risk += 30;
    flags.push({ label: 'Sensitive credential request', detail: 'Asks for private login or financial verification details.' });
  }
  if (/http:\/\/[^\s]+/.test(lower)) {
    risk += 18;
    flags.push({ label: 'Unencrypted HTTP link', detail: 'Lacks transport encryption and standard domain trust.' });
  }
  if (/bit\.ly|tinyurl|t\.co\/|shorturl|cutt\.ly/.test(lower)) {
    risk += 18;
    flags.push({ label: 'Obfuscated short link', detail: 'Masks the final destination URL from inspection.' });
  }
  if (/\.(xyz|top|click|zip|gq|tk|support-login|verify-account)(\/|\b)/.test(lower)) {
    risk += 22;
    flags.push({ label: 'High-risk domain pattern', detail: 'Matches domains frequently abused for phishing.' });
  }
  if (/gift card|crypto|wire transfer|bitcoin|usdt|refund fee|prize|won \$/.test(lower)) {
    risk += 24;
    flags.push({ label: 'Payment or reward lure', detail: 'Uses irreversible funds or windfall incentives.' });
  }
  if (/free.*nitro|verify.*account|confirm.*identity/.test(lower)) {
    risk += 14;
    flags.push({ label: 'Account spoofing phrasing', detail: 'Common impersonation template targeting trust.' });
  }

  const clamped = Math.min(98, risk);
  let verdict = 'LOW RISK';
  let tone = 'safe';
  if (clamped >= 55) {
    verdict = 'CRITICAL THREAT';
    tone = 'critical';
  } else if (clamped >= 24) {
    verdict = 'SUSPICIOUS';
    tone = 'warn';
  }

  return {
    score: clamped,
    verdict,
    tone,
    flags,
    summary:
      tone === 'critical'
        ? 'Multiple phishing indicators detected. Do not click links or reply — verify through the official app.'
        : tone === 'warn'
          ? 'Proceed cautiously. Confirm sender identity through an independent trusted channel.'
          : 'No obvious threat patterns matched. Remain attentive when opening external links.',
  };
}

function evaluatePassword(pw) {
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
  if (/(.)\1{2,}/.test(pw)) warnings.push('Repeated character sequence');
  if (/1234|abcd|qwerty|password|admin|letmein/i.test(pw)) warnings.push('Predictable dictionary pattern');
  if (length > 0 && length < 12) warnings.push('Under 12 characters');

  let entropy = pool > 0 && length > 0 ? Math.round(length * Math.log2(pool)) : 0;
  if (warnings.length > 0) entropy = Math.max(0, entropy - warnings.length * 10);

  let strength = 'IDLE';
  let horizon = '—';
  let scoreAward = 0;
  if (length > 0) {
    if (entropy >= 80) {
      strength = 'FORTRESS';
      horizon = 'Millennia+';
      scoreAward = 18;
    } else if (entropy >= 64) {
      strength = 'STRONG';
      horizon = 'Centuries';
      scoreAward = 18;
    } else if (entropy >= 45) {
      strength = 'MODERATE';
      horizon = 'Months – Years';
      scoreAward = 11;
    } else {
      strength = 'VULNERABLE';
      horizon = 'Seconds – Hours';
      scoreAward = 4;
    }
  }

  return {
    length,
    entropy,
    strength,
    horizon,
    scoreAward,
    warnings,
    checks: {
      lower: hasLower,
      upper: hasUpper,
      digit: hasDigit,
      symbol: hasSymbol,
      long: length >= 14,
    },
  };
}

function forgePassphrase() {
  const bytes = new Uint32Array(5);
  window.crypto.getRandomValues(bytes);
  const picks = [];
  for (let i = 0; i < 4; i += 1) {
    const word = WORD_POOL[bytes[i] % WORD_POOL.length];
    picks.push(i === 1 ? word.charAt(0).toUpperCase() + word.slice(1) : word);
  }
  const num = (bytes[4] % 90) + 10;
  return `${picks.join('-')}#${num}`;
}

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function LabsSection({
  scamDone,
  onScamComplete,
  defenseScore,
  onDefenseUpdate,
  selectedHabits,
  onToggleHabit,
}) {
  const [scamInput, setScamInput] = useState(SCAM_SAMPLES[0].text);
  const [scamResult, setScamResult] = useState(null);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const [presetId, setPresetId] = useState('reset');
  const activePreset = DETOX_PRESETS.find((p) => p.id === presetId) || DETOX_PRESETS[0];
  const [secondsLeft, setSecondsLeft] = useState(activePreset.seconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const [cycleFinished, setCycleFinished] = useState(false);

  const pwStats = useMemo(() => evaluatePassword(password), [password]);

  useEffect(() => {
    if (pwStats.scoreAward > defenseScore) {
      onDefenseUpdate(pwStats.scoreAward);
    }
  }, [pwStats.scoreAward, defenseScore, onDefenseUpdate]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          setCycleFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleAnalyze = () => {
    if (!scamInput.trim()) return;
    const result = analyzeThreatInput(scamInput);
    setScamResult(result);
    if (!scamDone) {
      onScamComplete(18);
    }
  };

  const handleForge = () => {
    const generated = forgePassphrase();
    setPassword(generated);
    setShowPassword(true);
  };

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const selectPreset = (preset) => {
    setPresetId(preset.id);
    setSecondsLeft(preset.seconds);
    setTimerRunning(false);
    setCycleFinished(false);
  };

  const timerProgress = 1 - secondsLeft / activePreset.seconds;
  const timerCircumference = 2 * Math.PI * 52;
  const timerOffset = timerCircumference * (1 - timerProgress);

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-20 space-y-12 sm:space-y-16">
      <motion.section
        id="threat-lab"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5 }}
        className="scroll-mt-28 rounded-3xl bg-[#141416]/85 border border-[#232328] backdrop-blur-xl p-6 sm:p-10 shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-7 border-b border-[#232328]">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#FF4D00]" />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                Threat Lab · Scam Check
              </div>
              <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#F4F4F5] mt-1">
                Inspect suspicious messages & links
              </h3>
            </div>
          </div>
          <span
            className={`self-start lg:self-center font-mono text-[11px] tracking-[0.18em] px-3 py-1.5 rounded-full border uppercase ${
              scamDone
                ? 'border-[#FF4D00]/50 bg-[#FF4D00]/12 text-[#FF7A3D]'
                : 'border-[#232328] bg-[#0A0A0B] text-[#8A8A93]'
            }`}
          >
            {scamDone ? 'Verified · +18 pts' : 'Local Scan · +18 pts'}
          </span>
        </div>

        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {SCAM_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setScamInput(sample.text)}
                  className="px-3 py-1.5 rounded-full text-[12px] font-medium border border-[#232328] bg-[#0A0A0B] text-[#8A8A93] hover:text-[#F4F4F5] hover:border-[#FF4D00]/45 transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <textarea
              value={scamInput}
              onChange={(e) => setScamInput(e.target.value)}
              rows={4}
              placeholder="Paste a suspicious SMS, email excerpt, or URL to run local heuristic inspection..."
              className="w-full rounded-2xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none p-4 text-[14px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60 resize-none leading-relaxed font-sans"
            />

            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10.5px] tracking-[0.14em] text-[#8A8A93] uppercase">
                Client-side heuristic engine
              </span>
              <button
                type="button"
                onClick={handleAnalyze}
                className="px-5 py-2.5 rounded-full bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] font-semibold text-[13.5px] inline-flex items-center gap-2 shadow-[0_0_24px_rgba(255,77,0,0.34)] transition-all"
              >
                <ScanSearch className="w-4 h-4" />
                <span>Analyze Threat</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] p-5 flex flex-col justify-between min-h-[210px]">
            {scamResult ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.2em] text-[#8A8A93] uppercase">
                      Risk Index
                    </div>
                    <div
                      className={`font-mono text-3xl font-semibold tabular-nums mt-0.5 ${
                        scamResult.tone === 'critical'
                          ? 'text-[#FF4D00]'
                          : scamResult.tone === 'warn'
                            ? 'text-[#FFB347]'
                            : 'text-[#F4F4F5]'
                      }`}
                    >
                      {scamResult.score}
                      <span className="text-sm text-[#8A8A93]">/100</span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] tracking-[0.14em] uppercase border ${
                      scamResult.tone === 'critical'
                        ? 'border-[#FF4D00]/60 bg-[#FF4D00]/14 text-[#FF7A3D]'
                        : scamResult.tone === 'warn'
                          ? 'border-[#FFB347]/45 bg-[#FFB347]/10 text-[#FFB347]'
                          : 'border-[#232328] bg-[#141416] text-[#F4F4F5]'
                    }`}
                  >
                    {scamResult.tone === 'safe' ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {scamResult.verdict}
                  </span>
                </div>

                <p className="text-[13px] text-[#8A8A93] leading-relaxed">{scamResult.summary}</p>

                {scamResult.flags.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-[#232328]">
                    {scamResult.flags.map((flag) => (
                      <li key={flag.label} className="text-[12.5px] flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] mt-1.5 shrink-0" />
                        <span>
                          <span className="text-[#F4F4F5] font-medium">{flag.label}:</span>{' '}
                          <span className="text-[#8A8A93]">{flag.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="my-auto text-center py-6 space-y-2.5">
                <ScanSearch className="w-7 h-7 text-[#8A8A93]/70 mx-auto" />
                <div className="font-display font-medium text-[#F4F4F5]">Awaiting payload</div>
                <p className="text-[12.5px] text-[#8A8A93] max-w-xs mx-auto">
                  Run a scan on a sample alert or paste your own message to surface hidden threat cues.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <motion.section
          id="defense"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="scroll-mt-28 lg:col-span-7 rounded-3xl bg-[#141416]/85 border border-[#232328] backdrop-blur-xl p-6 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.55)] flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#232328]">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5 text-[#FF4D00]" />
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                    Account Defense · Password Lab
                  </div>
                  <h3 className="font-display font-bold text-2xl tracking-[-0.025em] text-[#F4F4F5] mt-1">
                    Entropy & Passphrase Forge
                  </h3>
                </div>
              </div>
              <span className="font-mono text-[10.5px] tracking-[0.16em] px-3 py-1 rounded-full border border-[#232328] bg-[#0A0A0B] text-[#8A8A93] uppercase">
                {defenseScore}/18 pts
              </span>
            </div>

            <div className="mt-6 space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Type a candidate passphrase (stays strictly in memory)"
                  autoComplete="off"
                  className="w-full rounded-2xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none py-3.5 pl-4 pr-24 text-[14.5px] font-mono text-[#F4F4F5] placeholder:text-[#8A8A93]/60 placeholder:font-sans"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="w-9 h-9 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy passphrase"
                    className="w-9 h-9 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#FF4D00]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleForge}
                  className="px-4 py-2 rounded-full bg-[#1F1F24] hover:bg-[#2A2A32] border border-[#FF4D00]/40 text-[12.5px] font-medium text-[#F4F4F5] inline-flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#FF4D00]" />
                  <span>Forge Passphrase</span>
                </button>
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#8A8A93] uppercase">
                  Uses CSPRNG crypto randomness
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-3.5">
                  <div className="font-mono text-[9.5px] tracking-[0.18em] text-[#8A8A93] uppercase">
                    Entropy
                  </div>
                  <div className="font-mono text-xl font-semibold text-[#F4F4F5] tabular-nums mt-1">
                    {pwStats.entropy}
                    <span className="text-[11px] text-[#8A8A93] ml-1">bits</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-3.5">
                  <div className="font-mono text-[9.5px] tracking-[0.18em] text-[#8A8A93] uppercase">
                    Tier
                  </div>
                  <div className="font-mono text-[15px] font-semibold text-[#FF7A3D] mt-1.5 truncate">
                    {pwStats.strength}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-3.5">
                  <div className="font-mono text-[9.5px] tracking-[0.18em] text-[#8A8A93] uppercase">
                    Horizon
                  </div>
                  <div className="font-mono text-[13px] font-medium text-[#F4F4F5] mt-1.5 truncate">
                    {pwStats.horizon}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0A0A0B]/80 border border-[#232328] p-4 space-y-3">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                  <span className="text-[#8A8A93]">Resistance Profile</span>
                  <span className="text-[#F4F4F5] tabular-nums">
                    {pwStats.length} chars · {Math.min(100, Math.round((pwStats.entropy / 96) * 100))}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#1C1C22] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF4D00] to-[#FF8A4C] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((pwStats.entropy / 96) * 100))}%`,
                      boxShadow: pwStats.entropy > 0 ? '0 0 12px rgba(255, 77, 0, 0.55)' : 'none',
                    }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="text-[#8A8A93]">
                    {pwStats.length === 0
                      ? 'Enter a phrase or forge one above to inspect weak patterns.'
                      : pwStats.warnings.length > 0
                        ? `Signals: ${pwStats.warnings.join(' · ')}`
                        : 'Clean profile — no dictionary runs or repetition detected.'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#232328] flex flex-wrap gap-2">
            {[
              ['lower', 'Lowercase'],
              ['upper', 'Uppercase'],
              ['digit', 'Number'],
              ['symbol', 'Symbol'],
              ['long', '14+ Chars'],
            ].map(([key, label]) => {
              const active = pwStats.checks[key];
              return (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] uppercase border transition-colors ${
                    active
                      ? 'border-[#FF4D00]/45 bg-[#FF4D00]/12 text-[#FF7A3D]'
                      : 'border-[#232328] bg-[#0A0A0B] text-[#8A8A93]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      active ? 'bg-[#FF4D00]' : 'bg-[#3A3A44]'
                    }`}
                  />
                  {label}
                </span>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          id="wellbeing"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="scroll-mt-28 lg:col-span-5 rounded-3xl bg-[#141416]/85 border border-[#232328] backdrop-blur-xl p-6 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.55)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#232328]">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center shrink-0">
                  <SunMedium className="w-5 h-5 text-[#FF4D00]" />
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                    Wellbeing · Digital Detox
                  </div>
                  <h3 className="font-display font-bold text-2xl tracking-[-0.025em] text-[#F4F4F5] mt-1">
                    Calm Reset Timer
                  </h3>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-5">
              <div className="relative w-[124px] h-[124px] shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 124 124" className="w-full h-full -rotate-90">
                  <circle cx="62" cy="62" r="52" fill="none" stroke="#232328" strokeWidth="5" />
                  <circle
                    cx="62"
                    cy="62"
                    r="52"
                    fill="none"
                    stroke="#FF4D00"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={timerCircumference}
                    strokeDashoffset={timerOffset}
                    style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-semibold text-[#F4F4F5] tabular-nums">
                    {formatClock(secondsLeft)}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.2em] text-[#8A8A93] uppercase mt-0.5">
                    {cycleFinished ? 'Complete' : timerRunning ? 'Active' : 'Ready'}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {DETOX_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset)}
                      className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase border transition-colors ${
                        presetId === preset.id
                          ? 'border-[#FF4D00]/55 bg-[#FF4D00]/14 text-[#FF7A3D]'
                          : 'border-[#232328] bg-[#0A0A0B] text-[#8A8A93] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (secondsLeft === 0) setSecondsLeft(activePreset.seconds);
                      setCycleFinished(false);
                      setTimerRunning((prev) => !prev);
                    }}
                    className="flex-1 py-2 px-3.5 rounded-xl bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] font-semibold text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerRunning ? 'Pause' : 'Start'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setCycleFinished(false);
                      setSecondsLeft(activePreset.seconds);
                    }}
                    aria-label="Reset timer"
                    className="w-9 h-9 rounded-xl bg-[#0A0A0B] border border-[#232328] hover:border-[#3A3A44] flex items-center justify-center text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#232328] space-y-2.5">
            {HABIT_ITEMS.map((habit) => {
              const checked = selectedHabits.includes(habit.id);
              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => onToggleHabit(habit.id)}
                  className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all ${
                    checked
                      ? 'bg-[#FF4D00]/10 border-[#FF4D00]/45'
                      : 'bg-[#0A0A0B]/80 border-[#232328] hover:border-[#3A3A44]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                        checked
                          ? 'bg-[#FF4D00] border-[#FF4D00] text-[#0A0A0B]'
                          : 'border-[#3A3A44] bg-transparent'
                      }`}
                    >
                      {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#F4F4F5]">
                        {habit.title}
                      </div>
                      <div className="text-[11.5px] text-[#8A8A93] leading-snug mt-0.5">
                        {habit.detail}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#FF7A3D] shrink-0">
                    +{habit.points}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
