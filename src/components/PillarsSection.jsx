import { useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { ArrowUpRight, KeyRound, ShieldAlert, SunMedium } from 'lucide-react';
import SectionPill from './SectionPill.jsx';

const MARQUEE_ITEMS = [
  'THINK BEFORE YOU CLICK',
  'STRONG PASSWORDS',
  'KIND ONLINE',
  'DIGITAL DETOX',
];

function wrapValue(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

function MarqueeTrack({ baseVelocity, outlined = false }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 380,
  });
  const velocityFactor = useTransform(smoothVelocity, [-1200, 0, 1200], [-3.2, 0, 3.2], {
    clamp: true,
  });
  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 48) / 1000;
    const vf = velocityFactor.get();
    if (vf < -0.05) {
      directionRef.current = -1;
    } else if (vf > 0.05) {
      directionRef.current = 1;
    }
    const baseSign = baseVelocity >= 0 ? 1 : -1;
    const moveBy =
      baseVelocity * dt +
      baseSign * directionRef.current * Math.abs(vf) * 3.8 * dt;
    baseX.set(wrapValue(-50, 0, baseX.get() + moveBy));
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  const copies = [0, 1];

  return (
    <div className="flex overflow-hidden select-none whitespace-nowrap">
      <motion.div className="flex shrink-0 items-center will-change-transform" style={{ x }}>
        {copies.map((copyIdx) => (
          <div key={copyIdx} className="flex shrink-0 items-center">
            {MARQUEE_ITEMS.map((item, idx) => (
              <span key={`${copyIdx}-${idx}`} className="inline-flex items-center">
                <span
                  className={`font-display font-bold uppercase tracking-[0.06em] text-[30px] sm:text-[42px] lg:text-[52px] leading-none px-5 sm:px-7 ${
                    outlined ? 'marquee-outline' : 'text-[#F4F4F5]'
                  }`}
                >
                  {item}
                </span>
                <span
                  className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${
                    outlined
                      ? 'border border-[#FF4D00]/75 bg-transparent'
                      : 'bg-[#FF4D00] shadow-[0_0_12px_rgba(255,77,0,0.85)]'
                  }`}
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function TiltPillarCard({ pillar, scoreValue, maxScore, onAction, index }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.45 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.45 });

  const rotateX = useTransform(smoothY, [0, 1], [10, -10]);
  const rotateY = useTransform(smoothX, [0, 1], [-12, 12]);
  const sheenStart = useTransform(smoothX, [0, 1], [-56, 104]);
  const sheenMid = useTransform(smoothX, [0, 1], [-30, 130]);
  const sheenWarm = useTransform(smoothX, [0, 1], [-22, 138]);
  const sheenEnd = useTransform(smoothX, [0, 1], [-2, 158]);
  const sheenY = useTransform(smoothY, [0, 1], [10, 90]);

  const diagonalSheen = useMotionTemplate`linear-gradient(125deg, transparent ${sheenStart}%, rgba(255, 255, 255, 0.13) ${sheenMid}%, rgba(255, 77, 0, 0.1) ${sheenWarm}%, transparent ${sheenEnd}%)`;
  const spotGlow = useMotionTemplate`radial-gradient(280px circle at ${sheenMid}% ${sheenY}%, rgba(255, 77, 0, 0.16), transparent 68%)`;

  const Icon = pillar.icon;
  const pct = Math.round((scoreValue / maxScore) * 100);

  const onMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    el.style.setProperty('--mx', `${px}px`);
    el.style.setProperty('--my', `${py}px`);
    mouseX.set(px / rect.width);
    mouseY.set(py / rect.height);
  };

  const onLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.58, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <motion.article
        ref={cardRef}
        onPointerMove={onMove}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={onLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="spotlight-card group relative h-full rounded-3xl aegis-glass transition-colors duration-300 p-7 sm:p-8 flex flex-col justify-between overflow-hidden"
      >
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
          style={{ background: diagonalSheen, opacity: hovered ? 1 : 0 }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
          style={{ background: spotGlow, opacity: hovered ? 1 : 0 }}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F4F4F5]/20 to-transparent" />

        <div className="relative z-10" style={{ transform: 'translateZ(26px)' }}>
          <div className="flex items-start justify-between gap-4 mb-7">
            <div className="w-12 h-12 rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] group-hover:border-[#FF4D00]/55 flex items-center justify-center transition-colors duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <Icon className="w-5 h-5 text-[#FF4D00]" />
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#8A8A93] uppercase">
                Pillar {pillar.number}
              </div>
              <div className="font-mono text-[12px] text-[#F4F4F5] mt-1 tabular-nums">
                {scoreValue}
                <span className="text-[#8A8A93]">/{maxScore}</span>
              </div>
            </div>
          </div>

          <h3 className="font-display font-bold text-[24px] tracking-[-0.02em] text-[#F4F4F5]">
            {pillar.title}
          </h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#8A8A93]">
            {pillar.description}
          </p>

          <ul className="mt-6 space-y-2.5 border-t border-[#232328]/80 pt-5">
            {pillar.metrics.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-[13px] text-[#F4F4F5]/82"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 mt-8 pt-5 border-t border-[#232328]/80" style={{ transform: 'translateZ(20px)' }}>
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#8A8A93] uppercase mb-2.5">
            <span>Readiness</span>
            <span className={pct >= 100 ? 'text-[#FF7A3D]' : 'text-[#F4F4F5]'}>{pct}%</span>
          </div>
          <div className="h-[3px] w-full rounded-full bg-[#232328] overflow-hidden mb-5">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#FF4D00] to-[#FF8A4C]"
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.max(8, pct)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ boxShadow: '0 0 10px rgba(255, 77, 0, 0.65)' }}
            />
          </div>

          <button
            type="button"
            onClick={() => onAction(pillar.targetId)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0A0A0B]/75 border border-[#232328] group-hover:border-[#FF4D00]/45 text-[13px] font-medium text-[#F4F4F5] hover:bg-[#1A1A20] transition-all duration-200"
          >
            <span>{pillar.cta}</span>
            <ArrowUpRight className="w-4 h-4 text-[#8A8A93] group-hover:text-[#FF4D00] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function PillarsSection({ pillarScores, onJumpToLab }) {
  const pillars = [
    {
      number: '01',
      title: 'Threat Detection',
      description:
        'Decode phishing lures, spoofed domains, and urgent social-engineering traps in seconds before trust is compromised.',
      metrics: ['Real-time lure heuristics', 'URL & homoglyph checks', 'Zero-upload local analysis'],
      icon: ShieldAlert,
      cta: 'Open Scam Check',
      targetId: 'threat-lab',
      score: pillarScores.threat,
      max: 18,
    },
    {
      number: '02',
      title: 'Account Defense',
      description:
        'Measure real passphrase entropy, spot weak reuse patterns, and forge high-resistance credentials directly in memory.',
      metrics: ['Live entropy telemetry', 'Brute-force horizon model', 'Passphrase forge engine'],
      icon: KeyRound,
      cta: 'Open Password Lab',
      targetId: 'defense',
      score: pillarScores.defense,
      max: 18,
    },
    {
      number: '03',
      title: 'Healthy Habits',
      description:
        'Protect attention and cognitive clarity with intentional focus cycles, respectful conduct, and mindful evening boundaries.',
      metrics: ['Guided 20-20-20 reset', 'Screen curfew checkpoints', 'Daily focus rituals'],
      icon: SunMedium,
      cta: 'Open Digital Detox',
      targetId: 'wellbeing',
      score: pillarScores.wellbeing,
      max: 10,
    },
  ];

  return (
    <section className="relative z-10 py-10 sm:py-16 overflow-x-clip">
      <div className="relative border-y border-[#232328]/80 bg-[#0A0A0B]/70 backdrop-blur-sm py-7 sm:py-9 space-y-4 sm:space-y-5 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-36 z-10"
          style={{
            background: 'linear-gradient(to right, #0A0A0B, rgba(10, 10, 11, 0))',
          }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-36 z-10"
          style={{
            background: 'linear-gradient(to left, #0A0A0B, rgba(10, 10, 11, 0))',
          }}
        />

        <MarqueeTrack baseVelocity={-2.8} outlined={false} />
        <MarqueeTrack baseVelocity={2.4} outlined />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-16 sm:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -left-24 w-[420px] h-[420px] rounded-full aegis-blob-orange"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -right-24 w-[380px] h-[380px] rounded-full aegis-blob-slate"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <SectionPill label="Core Architecture" className="mb-4" />
            <h2 className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-5xl text-[#F4F4F5] leading-[1.08]">
              Three Pillars of Digital Resilience
            </h2>
          </div>
          <p className="text-[14.5px] sm:text-[15px] text-[#8A8A93] max-w-md leading-relaxed">
            Move across each glass module to inspect its defense readiness. Completing the live
            checks below elevates your AEGIS Resilience Score toward 100.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {pillars.map((pillar, index) => (
            <TiltPillarCard
              key={pillar.number}
              pillar={pillar}
              scoreValue={pillar.score}
              maxScore={pillar.max}
              onAction={onJumpToLab}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
