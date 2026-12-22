import { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import SectionPill from './SectionPill.jsx';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Link2,
  MessageSquareWarning,
  RotateCcw,
  ScanEye,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';

const PHISHING_SAMPLES = [
  {
    id: 'bank-sms',
    channel: 'SMS · Unknown Sender',
    sender: '+1 (833) 555-0194',
    subject: 'Account Suspension Notice',
    segments: [
      { text: 'SECURITY ALERT: Your debit card is ' },
      { text: 'locked within 2 hours', flag: 'Artificial urgency forces quick clicks before verification.' },
      { text: '. Confirm your PIN and online banking password at ' },
      { text: 'http://chase-verify-portal.xyz/unlock', flag: 'Unencrypted HTTP link on an unrelated .xyz lookalike domain.' },
      { text: ' to restore access.' },
    ],
    answer: 'scam',
    verdictTitle: 'Classic Smishing Attack',
    explanation:
      'Real banks never request PINs or passwords by SMS, never use unencrypted .xyz verification domains, and never threaten sudden 2-hour lockouts via random toll-free texts.',
  },
  {
    id: 'giveaway-dm',
    channel: 'Direct Message',
    sender: '@aegis_reward_drop',
    subject: 'Verified Member Giveaway',
    segments: [
      { text: 'Congrats! You were selected for a ' },
      { text: '$1,500 hardware grant', flag: 'Unsolicited high-value prize is a classic bait trigger.' },
      { text: '. Claim inside 15 minutes by paying a ' },
      { text: '$19 refundable shipping fee via gift card', flag: 'Irreversible gift-card fees always expose giveaway scams.' },
      { text: ' at ' },
      { text: 'bit.ly/claim-grant-99', flag: 'Shortened link hides the true destination server.' },
      { text: '.' },
    ],
    answer: 'scam',
    verdictTitle: 'Advance-Fee Giveaway Lure',
    explanation:
      'Legitimate giveaways never ask winners to pay shipping with gift cards, hide behind shortened links, or impose 15-minute panic countdowns from brand-new handles.',
  },
  {
    id: 'courier-link',
    channel: 'SMS · Parcel Dispatch',
    sender: 'parcel-desk@delivery-fix.top',
    subject: 'Incomplete Address Fee',
    segments: [
      { text: 'Courier Update: Your parcel could not be delivered due to a ' },
      { text: 'missing apartment digit', flag: 'Vague generic pretext sent blindly to thousands of targets.' },
      { text: '. Update delivery info and pay $1.40 redelivery at ' },
      { text: 'https://ups.com.parcel-reschedule.top/pay', flag: 'Deceptive subdomain spoofs ups.com while true root domain is parcel-reschedule.top.' },
      { text: '.' },
    ],
    answer: 'scam',
    verdictTitle: 'Subdomain-Spoofed Courier Scam',
    explanation:
      'The tiny $1.40 fee is designed to capture your full card details on a phishing site whose real owner is parcel-reschedule.top, not the real carrier.',
  },
  {
    id: 'legit-notice',
    channel: 'Email · Security Digest',
    sender: 'security@github.com',
    subject: 'Monthly backup codes reminder',
    segments: [
      { text: 'Hi there — your scheduled security review is ready. ' },
      { text: 'No action is required right now.', flag: null },
      { text: ' If you wish to check passkeys or 2FA backup codes, open your saved bookmark or navigate directly to your account settings inside the official app. ' },
      { text: 'We will never ask for your password by email.', flag: null },
    ],
    answer: 'safe',
    verdictTitle: 'Legitimate Advisory Notice',
    explanation:
      'Calm tone, authentic sender domain, zero urgency threats, no embedded login link, and direct advice to visit account settings through your own trusted bookmark.',
  },
];

const URL_PRESETS = [
  {
    label: 'Spoofed PayPal',
    url: 'http://paypal.com.account-verify-now.xyz/login?otp=reset&session=urgent',
  },
  {
    label: 'Clean Official',
    url: 'https://docs.github.com/en/authentication/securing-your-account',
  },
  {
    label: 'Redirect Trap',
    url: 'https://secure-notice.top/wallet/confirm?redirect=claim&verify=password',
  },
  {
    label: 'At-Sign Spoof',
    url: 'https://bank.com@192.168.44.12/verify-card',
  },
];

const RISKY_TLDS = new Set(['xyz', 'top', 'click', 'zip', 'gq', 'tk', 'ml', 'cf', 'work', 'support']);
const RISKY_KEYWORDS = ['login', 'verify', 'otp', 'reset', 'password', 'urgent', 'unlock', 'confirm', 'wallet', 'card', 'claim', 'signin'];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'shorturl.at', 'is.gd'];
const BRAND_BAITS = ['paypal', 'chase', 'apple', 'google', 'microsoft', 'amazon', 'bank', 'ups', 'fedex', 'dhl', 'netflix'];

function parseUrlAnatomy(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    const protocol = parsed.protocol.replace(':', '');
    const host = parsed.hostname.toLowerCase();
    const hasAtTrick = Boolean(parsed.username || parsed.password || trimmed.includes('@'));
    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

    const parts = host.split('.').filter(Boolean);
    let subdomain = '';
    let rootDomain = host;
    let tld = '';

    if (isIp) {
      rootDomain = host;
    } else if (parts.length >= 2) {
      tld = parts[parts.length - 1];
      rootDomain = parts.slice(-2).join('.');
      if (parts.length > 2) {
        subdomain = parts.slice(0, -2).join('.');
      }
    }

    const pathAndQuery = `${parsed.pathname === '/' ? '' : parsed.pathname}${parsed.search}${parsed.hash}`;
    const lowerPath = pathAndQuery.toLowerCase();
    const matchedKeywords = RISKY_KEYWORDS.filter((kw) => lowerPath.includes(kw));

    const flags = [];
    if (protocol === 'http') flags.push('Unencrypted HTTP protocol exposes traffic.');
    if (hasAtTrick) flags.push('Contains "@" authority trick that masks the actual destination host.');
    if (isIp) flags.push('Raw IP address used instead of a verified registered domain.');
    if (tld && RISKY_TLDS.has(tld)) flags.push(`High-abuse top-level domain (.${tld}) detected.`);
    if (SHORTENERS.includes(rootDomain)) flags.push('URL shortener conceals the final landing page.');
    if (host.includes('xn--')) flags.push('Punycode prefix detected — possible homoglyph lookalike.');
    if (subdomain && BRAND_BAITS.some((b) => subdomain.includes(b)) && !BRAND_BAITS.some((b) => rootDomain.startsWith(b))) {
      flags.push(`Brand name stuffed in subdomain while real root domain is ${rootDomain}.`);
    }
    if (matchedKeywords.length > 0) {
      flags.push(`Sensitive action terms in path/query: ${matchedKeywords.join(', ')}.`);
    }

    let verdict = 'CLEAN STRUCTURE';
    let tone = 'safe';
    if (flags.length >= 2 || hasAtTrick || isIp || (protocol === 'http' && matchedKeywords.length > 0)) {
      verdict = 'PHISHING TRAP';
      tone = 'critical';
    } else if (flags.length === 1) {
      verdict = 'INSPECT CLOSELY';
      tone = 'warn';
    }

    return {
      protocol,
      subdomain,
      rootDomain,
      tld,
      pathAndQuery,
      matchedKeywords,
      hasAtTrick,
      isIp,
      flags,
      verdict,
      tone,
    };
  } catch {
    return { error: 'Enter a valid URL such as https://example.com/path' };
  }
}

const CHAT_SCENARIO = {
  intro: [
    { sender: 'Maya', role: 'other', time: '20:14', text: 'Did anyone see the screenshot of Sam stumbling in presentation today?' },
    { sender: 'Devon', role: 'bully', time: '20:15', text: 'Forwarding it to the whole grade chat lol, Sam shouldn’t even sign up next time.' },
    { sender: 'You', role: 'prompt', time: '20:15', text: 'Choose your upstander response below.' },
  ],
  choices: [
    {
      id: 'mute',
      label: 'Mute & Block',
      badge: 'Boundary Control',
      reply: 'You mute the dogpile thread and block Devon from sending unsolicited DMs.',
      outcome: 'Immediate noise and exposure drop, though the screenshot may still circulate unless documented and reported.',
      followUpPrompt: 'Devon moves the joke to a public story. Next step?',
      followUps: [
        { id: 'save-report', label: 'Screenshot & Report', result: 'Best recovery move: preserved evidence stops repeat harassment without feeding attention.' },
        { id: 'ignore-only', label: 'Leave It Alone', result: 'Protects your calm short-term, but Sam remains exposed without platform intervention.' },
      ],
      metrics: { containment: 72, empathy: 55, safety: 84 },
    },
    {
      id: 'report',
      label: 'Report Harassment',
      badge: 'Platform Action',
      reply: 'You capture timestamps and submit a targeted harassment report before leaving the reply thread.',
      outcome: 'Moderators remove the screenshot and throttle Devon’s forwarding privileges without starting a flame war.',
      followUpPrompt: 'How do you close the loop with Sam?',
      followUps: [
        { id: 'dm-check', label: 'Send Quiet Check-In', result: 'Outstanding upstander arc: platform action paired with private kindness cuts isolation in half.' },
        { id: 'public-tag', label: 'Call Out Devon Publicly', result: 'Public callouts often escalate bystanders into retaliation — private support stays safer.' },
      ],
      metrics: { containment: 92, empathy: 78, safety: 90 },
    },
    {
      id: 'support',
      label: 'Support Privately',
      badge: 'Empathy First',
      reply: 'Hey Sam — that chat was completely unfair. I’m here if you want to report it together, no pressure.',
      outcome: 'Sam feels backed instead of isolated. Knowing one peer disagrees breaks the silence effect immediately.',
      followUpPrompt: 'Sam asks what to do about the grade chat.',
      followUps: [
        { id: 'joint-report', label: 'Report Together & Mute', result: 'Strongest resilience outcome: emotional backing plus documented moderation stops escalation.' },
        { id: 'clap-back', label: 'Roast Devon Back', result: 'Retaliation fuels the thread and can expose Sam to more unwanted attention.' },
      ],
      metrics: { containment: 80, empathy: 98, safety: 86 },
    },
    {
      id: 'escalate',
      label: 'Escalate Safely',
      badge: 'Trusted Adult',
      reply: 'You save the messages calmly and notify a counselor/moderator about targeted redistribution.',
      outcome: 'A trusted adult steps in offline and restores safety before the group pile-on spreads across classes.',
      followUpPrompt: 'Want to let Sam know support is underway?',
      followUps: [
        { id: 'reassure', label: 'Send Reassuring Note', result: 'Gold-standard response: calm documentation, adult intervention, and clear reassurance.' },
        { id: 'stay-silent', label: 'Stay Anonymous Only', result: 'Keeps you low-profile while still triggering meaningful protection for Sam.' },
      ],
      metrics: { containment: 95, empathy: 86, safety: 98 },
    },
  ],
};

function StickyDeckCard({ index, total, containerRef, topOffset, children }) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const targetScale = 1 - (total - 1 - index) * 0.045;
  const startRange = index * 0.3;
  const scale = useTransform(scrollYProgress, [startRange, 1], [1, targetScale]);
  const veilOpacity = useTransform(
    scrollYProgress,
    [startRange, Math.min(1, startRange + 0.45)],
    [0, index === total - 1 ? 0 : 0.42]
  );

  const onMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      className="sticky mb-12 sm:mb-16 last:mb-0"
      style={{ top: `${topOffset}px`, zIndex: 10 + index }}
    >
      <motion.div
        ref={cardRef}
        onPointerMove={onMove}
        style={{
          scale,
          transformOrigin: 'top center',
        }}
        className="spotlight-card aegis-glass-sticky relative rounded-3xl overflow-hidden will-change-transform"
      >
        <div className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[#FF4D00]/55 to-transparent" />
        {children}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#0A0A0B]"
          style={{ opacity: veilOpacity }}
        />
      </motion.div>
    </div>
  );
}

export default function ThreatLab({
  threatScore,
  sampleAnswers,
  urlInspected,
  chosenActionId,
  onThreatStateChange,
}) {
  const deckRef = useRef(null);

  const [sampleIndex, setSampleIndex] = useState(0);
  const [xrayOn, setXrayOn] = useState(true);
  const [urlInput, setUrlInput] = useState(URL_PRESETS[0].url);
  const [chosenFollowUpId, setChosenFollowUpId] = useState(null);

  const activeSample = PHISHING_SAMPLES[sampleIndex];
  const activeAnswer = sampleAnswers[activeSample.id];

  const correctCount = useMemo(
    () =>
      PHISHING_SAMPLES.filter((s) => sampleAnswers[s.id]?.picked === s.answer).length,
    [sampleAnswers]
  );

  const urlAnatomy = useMemo(() => parseUrlAnatomy(urlInput), [urlInput]);
  const activeChatChoice = CHAT_SCENARIO.choices.find((c) => c.id === chosenActionId);
  const activeFollowUp = activeChatChoice?.followUps.find((f) => f.id === chosenFollowUpId);

  const syncScore = (nextAnswers, nextUrlDone, nextKindId) => {
    const phishPts = PHISHING_SAMPLES.reduce(
      (sum, s) => sum + (nextAnswers[s.id]?.picked ? 3 : 0),
      0
    );
    const urlPts = nextUrlDone ? 3 : 0;
    const kindPts = nextKindId ? 3 : 0;
    onThreatStateChange({
      threatScore: Math.min(18, phishPts + urlPts + kindPts),
      sampleAnswers: nextAnswers,
      urlInspected: nextUrlDone,
      chosenActionId: nextKindId,
    });
  };

  const handleSampleVote = (picked) => {
    const isCorrect = picked === activeSample.answer;
    const next = {
      ...sampleAnswers,
      [activeSample.id]: { picked, isCorrect },
    };
    syncScore(next, urlInspected, chosenActionId);
  };

  const handlePresetUrl = (presetUrl) => {
    setUrlInput(presetUrl);
    if (!urlInspected) {
      syncScore(sampleAnswers, true, chosenActionId);
    }
  };

  const handleUrlChange = (val) => {
    setUrlInput(val);
    if (val.trim().length > 6 && !urlInspected) {
      syncScore(sampleAnswers, true, chosenActionId);
    }
  };

  const handleSelectChoice = (choiceId) => {
    setChosenFollowUpId(null);
    syncScore(sampleAnswers, urlInspected, choiceId);
  };

  return (
    <section
      id="threat-lab"
      className="relative z-10 scroll-mt-24 mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -left-32 top-24 w-[480px] h-[480px] rounded-full aegis-blob-orange" />
        <div className="absolute -right-28 top-[38%] w-[440px] h-[440px] rounded-full aegis-blob-slate" />
        <div className="absolute left-1/3 bottom-16 w-[420px] h-[420px] rounded-full aegis-blob-amber" />
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <SectionPill label="Threat Lab · Sticky Card Deck" className="mb-4" />
          <h2 className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-5xl text-[#F4F4F5] leading-[1.08]">
            Train instincts before impact.
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.18em] px-4 py-2 rounded-full bg-[#141416] border border-[#232328] text-[#8A8A93] uppercase tabular-nums">
            Lab Score: <span className="text-[#FF7A3D] font-semibold">{threatScore}</span>/18
          </span>
        </div>
      </div>

      <div ref={deckRef} className="relative pb-6">
        <StickyDeckCard index={0} total={3} containerRef={deckRef} topOffset={96}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#232328]">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5 text-[#FF4D00]" />
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                    Card 01 · Think Before You Click
                  </div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#F4F4F5] mt-1">
                    Scam &amp; Phishing X-Ray Simulator
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setXrayOn((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-[10.5px] tracking-[0.14em] uppercase border inline-flex items-center gap-2 transition-colors ${
                    xrayOn
                      ? 'border-[#FF4D00]/55 bg-[#FF4D00]/14 text-[#FF7A3D]'
                      : 'border-[#232328] bg-[#0A0A0B] text-[#8A8A93]'
                  }`}
                >
                  <ScanEye className="w-3.5 h-3.5" />
                  <span>X-Ray {xrayOn ? 'On' : 'Off'}</span>
                </button>
                <span className="font-mono text-[10.5px] tracking-[0.14em] px-3 py-1.5 rounded-full bg-[#0A0A0B] border border-[#232328] text-[#8A8A93] uppercase tabular-nums">
                  {correctCount}/4 Accurate
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {PHISHING_SAMPLES.map((sample, idx) => {
                const answered = sampleAnswers[sample.id];
                const isSelected = idx === sampleIndex;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSampleIndex(idx)}
                    className={`px-3.5 py-2 rounded-xl text-[12.5px] font-medium border inline-flex items-center gap-2 transition-all ${
                      isSelected
                        ? 'bg-[#1F1F24] border-[#FF4D00]/55 text-[#F4F4F5]'
                        : 'bg-[#0A0A0B]/75 border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5]'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-[#FF4D00]">0{idx + 1}</span>
                    <span>{sample.subject}</span>
                    {answered && (
                      answered.isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A3D]" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-[#8A8A93]" />
                      )
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="relative overflow-hidden lg:col-span-7 rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] p-5 sm:p-6 flex flex-col justify-between gap-5">
                {xrayOn && (
                  <div
                    key={`${sampleIndex}-${xrayOn}`}
                    aria-hidden="true"
                    className="aegis-scanline pointer-events-none absolute inset-x-0 top-0 h-28 z-20"
                  />
                )}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#232328]/80">
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase">
                        {activeSample.channel}
                      </div>
                      <div className="font-mono text-[12.5px] text-[#F4F4F5] mt-0.5 break-all">
                        From: {activeSample.sender}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-[#141416] border border-[#232328] text-[#8A8A93] uppercase">
                      Sample 0{sampleIndex + 1}
                    </span>
                  </div>

                  <p className="text-[15px] leading-relaxed text-[#F4F4F5]/92">
                    {activeSample.segments.map((seg, i) =>
                      seg.flag && xrayOn ? (
                        <span
                          key={i}
                          title={seg.flag}
                          className="bg-[#FF4D00]/16 border-b border-[#FF4D00] text-[#FFAD87] px-1 rounded-[4px] mx-0.5"
                        >
                          {seg.text}
                        </span>
                      ) : (
                        <span key={i}>{seg.text}</span>
                      )
                    )}
                  </p>

                  {xrayOn && activeSample.segments.some((s) => s.flag) && (
                    <div className="rounded-xl bg-[#141416]/90 border border-[#FF4D00]/25 p-3.5 space-y-1.5">
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#FF7A3D] uppercase inline-flex items-center gap-1.5">
                        <Eye className="w-3 h-3" />
                        Highlighted Signals
                      </div>
                      {activeSample.segments
                        .filter((s) => s.flag)
                        .map((s, i) => (
                          <div key={i} className="text-[12px] text-[#9A9AA3] flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] mt-1.5 shrink-0" />
                            <span>{s.flag}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSampleVote('safe')}
                    className={`py-2.5 px-4 rounded-xl text-[13.5px] font-semibold border inline-flex items-center justify-center gap-2 transition-all ${
                      activeAnswer?.picked === 'safe'
                        ? 'bg-[#F4F4F5] text-[#0A0A0B] border-[#F4F4F5]'
                        : 'bg-[#141416] text-[#F4F4F5] border-[#232328] hover:border-[#F4F4F5]/55'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Mark Safe</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSampleVote('scam')}
                    className={`py-2.5 px-4 rounded-xl text-[13.5px] font-semibold border inline-flex items-center justify-center gap-2 transition-all ${
                      activeAnswer?.picked === 'scam'
                        ? 'bg-[#FF4D00] text-[#0A0A0B] border-[#FF4D00] shadow-[0_0_24px_rgba(255,77,0,0.4)]'
                        : 'bg-[#FF4D00]/14 text-[#FF7A3D] border-[#FF4D00]/45 hover:bg-[#FF4D00] hover:text-[#0A0A0B]'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Mark Scam</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] p-5 sm:p-6 flex flex-col justify-between min-h-[240px]">
                {activeAnswer ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10.5px] tracking-[0.18em] uppercase px-3 py-1 rounded-full border ${
                          activeAnswer.isCorrect
                            ? 'border-[#FF4D00]/55 bg-[#FF4D00]/14 text-[#FF7A3D]'
                            : 'border-[#3A3A44] bg-[#141416] text-[#F4F4F5]'
                        }`}
                      >
                        {activeAnswer.isCorrect ? 'Correct Verdict' : 'Review Signal'}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#8A8A93] uppercase">
                        +3 Lab Pts
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-xl text-[#F4F4F5]">
                      {activeSample.verdictTitle}
                    </h4>
                    <p className="text-[13.5px] text-[#8A8A93] leading-relaxed">
                      {activeSample.explanation}
                    </p>
                    <div className="pt-2 border-t border-[#232328] flex items-center justify-between">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-[#8A8A93] uppercase">
                        Truth: <span className="text-[#F4F4F5]">{activeSample.answer}</span>
                      </span>
                      {sampleIndex < PHISHING_SAMPLES.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setSampleIndex((prev) => prev + 1)}
                          className="text-[12.5px] font-medium text-[#FF7A3D] inline-flex items-center gap-1 hover:text-[#FF9E70]"
                        >
                          <span>Next sample</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="my-auto text-center space-y-2.5 py-6">
                    <ScanEye className="w-7 h-7 text-[#8A8A93]/70 mx-auto" />
                    <div className="font-display font-medium text-[#F4F4F5]">
                      Inspect &amp; classify
                    </div>
                    <p className="text-[13px] text-[#8A8A93] max-w-xs mx-auto leading-relaxed">
                      Toggle X-Ray highlights to spot urgency traps, sender spoofing, and link
                      deception, then decide Safe or Scam.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </StickyDeckCard>

        <StickyDeckCard index={1} total={3} containerRef={deckRef} topOffset={114}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#232328]">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center shrink-0">
                  <Link2 className="w-5 h-5 text-[#FF4D00]" />
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                    Card 02 · URL Anatomy Dissector
                  </div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#F4F4F5] mt-1">
                    Expose the true destination domain
                  </h3>
                </div>
              </div>
              <span
                className={`self-start lg:self-center font-mono text-[10.5px] tracking-[0.16em] px-3 py-1.5 rounded-full border uppercase ${
                  urlAnatomy?.tone === 'critical'
                    ? 'border-[#FF4D00]/55 bg-[#FF4D00]/14 text-[#FF7A3D]'
                    : urlAnatomy?.tone === 'warn'
                      ? 'border-[#FFB347]/50 bg-[#FFB347]/10 text-[#FFB347]'
                      : 'border-[#232328] bg-[#0A0A0B] text-[#F4F4F5]'
                }`}
              >
                {urlAnatomy?.error ? 'Invalid Syntax' : urlAnatomy?.verdict || 'Ready'}
              </span>
            </div>

            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap gap-2">
                {URL_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePresetUrl(preset.url)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                      urlInput === preset.url
                        ? 'bg-[#1F1F24] border-[#FF4D00]/55 text-[#F4F4F5]'
                        : 'bg-[#0A0A0B] border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={urlInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="Paste any URL to dissect its protocol, subdomain, root domain, and risky path..."
                className="w-full rounded-2xl bg-[#0A0A0B] border border-[#232328] focus:border-[#FF4D00]/65 focus:outline-none px-4 py-3.5 font-mono text-[13.5px] text-[#F4F4F5] placeholder:text-[#8A8A93]/60"
              />

              {urlAnatomy && !urlAnatomy.error ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div
                      className={`rounded-2xl border p-4 ${
                        urlAnatomy.protocol === 'http'
                          ? 'bg-[#FF4D00]/10 border-[#FF4D00]/45'
                          : 'bg-[#0A0A0B] border-[#232328]'
                      }`}
                    >
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#9A9AA3] uppercase">
                        Protocol
                      </div>
                      <div
                        className={`font-mono text-[15px] font-semibold mt-1.5 ${
                          urlAnatomy.protocol === 'http' ? 'text-[#FF7A3D]' : 'text-[#F4F4F5]'
                        }`}
                      >
                        {urlAnatomy.protocol}://
                      </div>
                      <div className="text-[11.5px] text-[#8A8A93] mt-1">
                        {urlAnatomy.protocol === 'http' ? 'Insecure plain transport' : 'Encrypted TLS session'}
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 ${
                        urlAnatomy.subdomain && BRAND_BAITS.some((b) => urlAnatomy.subdomain.includes(b))
                          ? 'bg-[#FF4D00]/10 border-[#FF4D00]/45'
                          : 'bg-[#0A0A0B] border-[#232328]'
                      }`}
                    >
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#9A9AA3] uppercase">
                        Subdomain
                      </div>
                      <div className="font-mono text-[14px] font-semibold text-[#F4F4F5] mt-1.5 break-all">
                        {urlAnatomy.subdomain || 'none'}
                      </div>
                      <div className="text-[11.5px] text-[#8A8A93] mt-1">
                        Controlled by root owner
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#FF4D00]/12 border border-[#FF4D00]/55 p-4">
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#FF7A3D] uppercase">
                        True Root Domain
                      </div>
                      <div className="font-mono text-[15px] font-bold text-[#F4F4F5] mt-1.5 break-all">
                        {urlAnatomy.rootDomain}
                      </div>
                      <div className="text-[11.5px] text-[#F4F4F5]/75 mt-1">
                        Real server receiving data
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-4">
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#9A9AA3] uppercase">
                        Path &amp; Parameters
                      </div>
                      <div className="font-mono text-[12px] text-[#F4F4F5] mt-1.5 break-words leading-snug">
                        {urlAnatomy.pathAndQuery || '/'}
                      </div>
                      <div className="text-[11.5px] text-[#8A8A93] mt-1">
                        {urlAnatomy.matchedKeywords.length > 0
                          ? `Flags: ${urlAnatomy.matchedKeywords.join(', ')}`
                          : 'No high-risk keywords'}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] p-4 sm:p-5">
                    {urlAnatomy.flags.length > 0 ? (
                      <div className="space-y-2">
                        <div className="font-mono text-[10px] tracking-[0.2em] text-[#FF7A3D] uppercase">
                          Anatomical Risk Findings
                        </div>
                        <ul className="space-y-1.5">
                          {urlAnatomy.flags.map((flag) => (
                            <li key={flag} className="text-[13px] text-[#F4F4F5]/88 flex items-start gap-2.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] mt-1.5 shrink-0" />
                              <span>{flag}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 text-[13.5px] text-[#F4F4F5]">
                        <ShieldCheck className="w-4 h-4 text-[#FF4D00] shrink-0" />
                        <span>
                          Clean URL hierarchy with encrypted transport and zero deceptive subdomain tricks.
                        </span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-5 text-[13px] text-[#8A8A93]">
                  {urlAnatomy?.error || 'Paste a URL above to begin live structural dissection.'}
                </div>
              )}
            </div>
          </div>
        </StickyDeckCard>

        <StickyDeckCard index={2} total={3} containerRef={deckRef} topOffset={132}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#232328]">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-5 h-5 text-[#FF4D00]" />
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-[#FF4D00] uppercase">
                    Card 03 · Be Kind Online
                  </div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#F4F4F5] mt-1">
                    Upstander Chat Simulator
                  </h3>
                </div>
              </div>
              {chosenActionId && (
                <button
                  type="button"
                  onClick={() => {
                    setChosenFollowUpId(null);
                    syncScore(sampleAnswers, urlInspected, null);
                  }}
                  className="self-start lg:self-center px-3.5 py-1.5 rounded-full bg-[#0A0A0B] border border-[#232328] text-[12px] text-[#8A8A93] hover:text-[#F4F4F5] inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Scenario</span>
                </button>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] p-5 space-y-3.5">
                <div className="flex items-center justify-between pb-3 border-b border-[#232328]/80">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase inline-flex items-center gap-1.5">
                    <MessageSquareWarning className="w-3.5 h-3.5 text-[#FF4D00]" />
                    #grade-group-chat
                  </span>
                  <span className="font-mono text-[10px] text-[#8A8A93]">Live Simulation</span>
                </div>

                <div className="space-y-3">
                  {CHAT_SCENARIO.intro.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl p-3.5 text-[13.5px] leading-relaxed border ${
                        msg.role === 'bully'
                          ? 'bg-[#FF4D00]/10 border-[#FF4D00]/35 text-[#F4F4F5]'
                          : msg.role === 'prompt'
                            ? 'bg-transparent border-dashed border-[#232328] text-[#8A8A93] text-[12px] font-mono text-center'
                            : 'bg-[#141416] border-[#232328] text-[#F4F4F5]/90'
                      }`}
                    >
                      {msg.role !== 'prompt' && (
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10.5px] font-semibold text-[#F4F4F5]">
                            {msg.sender}
                          </span>
                          <span className="font-mono text-[10px] text-[#8A8A93]">{msg.time}</span>
                        </div>
                      )}
                      <div>{msg.text}</div>
                    </div>
                  ))}

                  {activeChatChoice && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl p-3.5 text-[13.5px] bg-[#1F1F24] border border-[#FF4D00]/50 text-[#F4F4F5] ml-4"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[10.5px] font-semibold text-[#FF7A3D]">
                          You · {activeChatChoice.label}
                        </span>
                        <span className="font-mono text-[10px] text-[#8A8A93]">Now</span>
                      </div>
                      <div>{activeChatChoice.reply}</div>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CHAT_SCENARIO.choices.map((choice) => {
                    const active = chosenActionId === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleSelectChoice(choice.id)}
                        className={`rounded-2xl p-4 border text-left transition-all ${
                          active
                            ? 'bg-[#FF4D00]/14 border-[#FF4D00]/60'
                            : 'bg-[#0A0A0B]/90 border-[#232328] hover:border-[#FF4D00]/45'
                        }`}
                      >
                        <div className="font-mono text-[9.5px] tracking-[0.2em] text-[#FF7A3D] uppercase">
                          {choice.badge}
                        </div>
                        <div className="font-display font-semibold text-[16px] text-[#F4F4F5] mt-1">
                          {choice.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeChatChoice ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl bg-[#0A0A0B]/92 border border-[#232328] p-5 space-y-4"
                  >
                    <p className="text-[13.5px] text-[#F4F4F5]/90 leading-relaxed">
                      {activeChatChoice.outcome}
                    </p>

                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        ['Containment', activeChatChoice.metrics.containment],
                        ['Empathy', activeChatChoice.metrics.empathy],
                        ['Safety', activeChatChoice.metrics.safety],
                      ].map(([label, val]) => (
                        <div key={label} className="rounded-xl bg-[#141416] border border-[#232328] p-2.5">
                          <div className="font-mono text-[10px] tracking-[0.14em] text-[#9A9AA3] uppercase">
                            {label}
                          </div>
                          <div className="font-mono text-lg font-semibold text-[#FF7A3D] tabular-nums">
                            {val}%
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#232328] space-y-2.5">
                      <div className="font-mono text-[10px] tracking-[0.16em] text-[#8A8A93] uppercase">
                        Branch: {activeChatChoice.followUpPrompt}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeChatChoice.followUps.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setChosenFollowUpId(f.id)}
                            className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                              chosenFollowUpId === f.id
                                ? 'bg-[#FF4D00] text-[#0A0A0B] border-[#FF4D00]'
                                : 'bg-[#141416] text-[#F4F4F5] border-[#232328] hover:border-[#FF4D00]/45'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                      {activeFollowUp && (
                        <div className="text-[12.5px] text-[#FFAD87] flex items-start gap-2 pt-1">
                          <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#FF4D00]" />
                          <span>{activeFollowUp.result}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <div className="rounded-2xl bg-[#0A0A0B]/80 border border-[#232328] p-5 text-[13px] text-[#8A8A93] leading-relaxed">
                    Select any upstander response above to unlock its outcome metrics and next
                    branching decision (+3 Threat Lab points).
                  </div>
                )}
              </div>
            </div>
          </div>
        </StickyDeckCard>
      </div>
    </section>
  );
}
