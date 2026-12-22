import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, CheckCircle2, KeyRound, ShieldAlert, SunMedium } from 'lucide-react';

const RING_RADIUS = 138;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TICK_COUNT = 48;

const ORBIT_NODES = [
  { id: 'phishing', label: 'PHISHING', pos: 'right-[calc(100%+26px)] top-[20%]', layer: 'near' },
  { id: 'entropy', label: 'ENTROPY', pos: 'left-[calc(100%+26px)] top-[20%]', layer: 'near' },
  { id: 'kindness', label: 'KINDNESS', pos: 'right-[calc(100%+26px)] bottom-[20%]', layer: 'far' },
  { id: 'detox', label: 'DETOX', pos: 'left-[calc(100%+26px)] bottom-[20%]', layer: 'far' },
];

function getTier(score) {
  if (score >= 90) return 'AEGIS GRADE';
  if (score >= 75) return 'FORTIFIED';
  if (score >= 55) return 'HARDENED';
  return 'CALIBRATING';
}

export default function Hero({ score, completedLabs, onJumpToLab }) {
  const stageRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [displayScore, setDisplayScore] = useState(score);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 190, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 190, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [14, -14]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const innerX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const innerY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const orbitNearX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const orbitNearY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const orbitFarX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const orbitFarY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const glintX = useTransform(smoothX, [-0.5, 0.5], [18, 82]);
  const glintY = useTransform(smoothY, [-0.5, 0.5], [16, 84]);
  const radialGlint = useMotionTemplate`radial-gradient(280px circle at ${glintX}% ${glintY}%, rgba(255, 77, 0, 0.24), transparent 65%)`;

  const scoreValue = useMotionValue(score);
  const smoothScore = useSpring(scoreValue, { stiffness: 90, damping: 20, mass: 0.8 });
  const dashOffset = useTransform(smoothScore, [0, 100], [RING_CIRCUMFERENCE, 0]);
  const orbAngle = useTransform(smoothScore, [0, 100], [-90, 270]);
  const orbX = useTransform(orbAngle, (deg) => 180 + Math.cos((deg * Math.PI) / 180) * RING_RADIUS);
  const orbY = useTransform(orbAngle, (deg) => 180 + Math.sin((deg * Math.PI) / 180) * RING_RADIUS);

  useEffect(() => {
    scoreValue.set(score);
  }, [score, scoreValue]);

  useEffect(() => {
    return smoothScore.on('change', (latest) => {
      setDisplayScore(Math.round(Math.max(0, Math.min(100, latest))));
    });
  }, [smoothScore]);

  const ticks = useMemo(
    () =>
      Array.from({ length: TICK_COUNT }, (_, idx) => {
        const angle = (idx / TICK_COUNT) * Math.PI * 2 - Math.PI / 2;
        const isMajor = idx % 6 === 0;
        const innerR = isMajor ? 153 : 158;
        const outerR = isMajor ? 166 : 163;
        return {
          idx,
          threshold: (idx / TICK_COUNT) * 100,
          isMajor,
          x1: 180 + Math.cos(angle) * innerR,
          y1: 180 + Math.sin(angle) * innerR,
          x2: 180 + Math.cos(angle) * outerR,
          y2: 180 + Math.sin(angle) * outerR,
        };
      }),
    []
  );

  const handlePointerMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const quickControls = [
    {
      id: 'threat-lab',
      label: 'Scam Check',
      meta: completedLabs.scam ? 'VERIFIED' : '+18 PTS',
      icon: ShieldAlert,
      done: completedLabs.scam,
    },
    {
      id: 'defense',
      label: 'Password Lab',
      meta: completedLabs.password ? 'HARDENED' : '+18 PTS',
      icon: KeyRound,
      done: completedLabs.password,
    },
    {
      id: 'wellbeing',
      label: 'Digital Detox',
      meta: completedLabs.detox ? 'BALANCED' : '+10 PTS',
      icon: SunMedium,
      done: completedLabs.detox,
    },
  ];

  const tierLabel = getTier(displayScore);

  return (
    <section
      id="overview"
      className="relative z-10 pt-24 pb-10 sm:pt-[94px] sm:pb-12 px-5 sm:px-8 overflow-x-clip"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-blueprint-dots opacity-65"
      />

      <div className="relative z-10 mx-auto max-w-5xl flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#141416]/90 border border-[#232328] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] mb-4 sm:mb-5"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4D00] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4D00]" />
          </span>
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#A2A2AC] uppercase">
            AEGIS · Digital Resilience Lab
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-bold tracking-[-0.035em] text-[#F4F4F5] text-4xl sm:text-[54px] lg:text-[62px] leading-[1.03] max-w-4xl"
        >
          Calm precision in a{' '}
          <span className="bg-gradient-to-b from-[#F4F4F5] via-[#F4F4F5] to-[#8A8A93] bg-clip-text text-transparent">
            hostile
          </span>{' '}
          <span className="text-[#FF4D00] drop-shadow-[0_0_28px_rgba(255,77,0,0.32)]">
            digital
          </span>{' '}
          world.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3.5 text-[14.5px] sm:text-[15.5px] text-[#9A9AA3] max-w-2xl leading-relaxed font-normal"
        >
          Inspect threats before you click, harden every credential locally, and reclaim intentional
          screen habits inside one obsidian command lab.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-5 sm:mt-6 flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto w-[344px] h-[344px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,77,0,0.22) 0%, rgba(255,77,0,0.06) 44%, rgba(10,10,11,0) 74%)',
            }}
          />

          <div
            aria-hidden="true"
            className="aegis-sonar pointer-events-none absolute inset-0 m-auto w-[306px] h-[306px] sm:w-[322px] sm:h-[322px] rounded-full border border-[#FF4D00]/45"
          />
          <div
            aria-hidden="true"
            className="aegis-sonar-delay pointer-events-none absolute inset-0 m-auto w-[306px] h-[306px] sm:w-[322px] sm:h-[322px] rounded-full border border-[#FF4D00]/35"
          />

          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={handlePointerLeave}
            data-cursor="interactive"
            className="relative w-[276px] h-[276px] sm:w-[316px] sm:h-[316px] xl:w-[332px] xl:h-[332px] flex items-center justify-center select-none"
            style={{ perspective: 1100 }}
          >
            {ORBIT_NODES.map((node) => (
              <motion.div
                key={node.id}
                aria-hidden="true"
                style={{
                  x: node.layer === 'near' ? orbitNearX : orbitFarX,
                  y: node.layer === 'near' ? orbitNearY : orbitFarY,
                }}
                className={`hidden md:inline-flex aegis-glass-pill absolute ${node.pos} z-20 items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] shadow-[0_0_8px_rgba(255,77,0,0.9)] shrink-0" />
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#D4D4DC] uppercase">
                  {node.label}
                </span>
              </motion.div>
            ))}

            <motion.div
              style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative w-full h-full rounded-full flex items-center justify-center"
            >
              <div className="absolute inset-[16px] rounded-full border border-white/10 bg-[#141418]/42 backdrop-blur-xl shadow-[0_30px_90px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.14)]" />

              <motion.div
                className="absolute inset-[16px] rounded-full pointer-events-none transition-opacity duration-300"
                style={{
                  background: radialGlint,
                  opacity: isHovered ? 1 : 0.48,
                }}
              />

              <svg
                viewBox="0 0 360 360"
                className="absolute inset-0 m-auto w-full h-full z-10 overflow-visible"
                role="img"
                aria-label={`Resilience Score ${displayScore} out of 100`}
              >
                <defs>
                  <linearGradient id="hero-ring-grad" x1="0" y1="0" x2="360" y2="360" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF9A68" />
                    <stop offset="48%" stopColor="#FF4D00" />
                    <stop offset="100%" stopColor="#B83500" />
                  </linearGradient>
                  <linearGradient id="hero-shield-shell" x1="180" y1="84" x2="180" y2="276" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="rgba(48, 48, 58, 0.72)" />
                    <stop offset="48%" stopColor="rgba(20, 20, 26, 0.56)" />
                    <stop offset="100%" stopColor="rgba(10, 10, 13, 0.78)" />
                  </linearGradient>
                  <linearGradient id="hero-shield-sheen" x1="115" y1="88" x2="235" y2="205" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.22)" />
                    <stop offset="38%" stopColor="rgba(255, 255, 255, 0.06)" />
                    <stop offset="62%" stopColor="rgba(255, 255, 255, 0)" />
                  </linearGradient>
                  <linearGradient id="hero-shield-edge" x1="108" y1="88" x2="252" y2="268" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="rgba(255, 138, 76, 0.9)" />
                    <stop offset="50%" stopColor="rgba(255, 77, 0, 0.45)" />
                    <stop offset="100%" stopColor="rgba(255, 255, 255, 0.16)" />
                  </linearGradient>
                  <filter id="hero-signal-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="4.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <g>
                  <circle
                    cx="180"
                    cy="180"
                    r="174"
                    fill="none"
                    stroke="#FF4D00"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                    strokeDasharray="16 14 4 14"
                  />
                  {!reducedMotion && (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0 180 180"
                      to="360 180 180"
                      dur="48s"
                      repeatCount="indefinite"
                    />
                  )}
                </g>

                <g>
                  <circle
                    cx="180"
                    cy="180"
                    r="116"
                    fill="none"
                    stroke="#F4F4F5"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                    strokeDasharray="3 9"
                  />
                  {!reducedMotion && (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="360 180 180"
                      to="0 180 180"
                      dur="34s"
                      repeatCount="indefinite"
                    />
                  )}
                </g>

                {ticks.map((t) => {
                  const lit = t.threshold <= displayScore;
                  return (
                    <line
                      key={t.idx}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={lit ? '#FF4D00' : t.isMajor ? '#383842' : '#232328'}
                      strokeOpacity={lit ? (t.isMajor ? 0.95 : 0.65) : 1}
                      strokeWidth={t.isMajor ? 2 : 1.15}
                      strokeLinecap="round"
                    />
                  );
                })}

                <circle
                  cx="180"
                  cy="180"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#232328"
                  strokeWidth="8"
                />

                <motion.circle
                  cx="180"
                  cy="180"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="url(#hero-ring-grad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  style={{ strokeDashoffset: dashOffset }}
                  transform="rotate(-90 180 180)"
                  filter="url(#hero-signal-glow)"
                />

                <motion.circle cx={orbX} cy={orbY} r="11" fill="rgba(255, 77, 0, 0.3)" />
                <motion.circle
                  cx={orbX}
                  cy={orbY}
                  r="4.5"
                  fill="#FFF2EB"
                  stroke="#FF4D00"
                  strokeWidth="2"
                />

                <motion.g style={{ x: innerX, y: innerY }}>
                  <path
                    d="M180 84L254 113V176C254 225.5 221.8 263.2 180 278C138.2 263.2 106 225.5 106 176V113L180 84Z"
                    fill="url(#hero-shield-shell)"
                    stroke="url(#hero-shield-edge)"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M180 86L252 114V162L108 192V114L180 86Z"
                    fill="url(#hero-shield-sheen)"
                  />
                  <path
                    d="M180 96L242 121V174.5C242 216.2 215.2 248.6 180 262.4V96Z"
                    fill="rgba(255, 77, 0, 0.06)"
                  />
                  <path
                    d="M180 96L242 121V174.5C242 216.2 215.2 248.6 180 262.4C144.8 248.6 118 216.2 118 174.5V121L180 96Z"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.14)"
                    strokeWidth="1"
                  />
                </motion.g>
              </svg>

              <motion.div
                style={{
                  x: innerX,
                  y: innerY,
                  transform: 'translateZ(36px)',
                }}
                className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center pb-2"
              >
                <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.22em] text-[#9A9AA3] uppercase leading-none mb-1.5">
                  Resilience
                </span>
                <div className="flex items-baseline justify-center gap-0.5 leading-none">
                  <span className="font-mono font-semibold text-[42px] sm:text-[48px] leading-none tracking-[-0.04em] text-[#F4F4F5] tabular-nums">
                    {displayScore}
                  </span>
                  <span className="font-mono text-[10.5px] sm:text-[11px] text-[#8A8A93]">/100</span>
                </div>
                <span className="mt-2 px-2.5 py-[3px] rounded-full bg-[#FF4D00]/14 border border-[#FF4D00]/40 font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.16em] text-[#FF8A4C] uppercase leading-none whitespace-nowrap">
                  {tierLabel}
                </span>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 sm:mt-6 w-full max-w-2xl"
        >
          <div className="relative overflow-hidden grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-2.5 rounded-2xl aegis-glass">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
            {quickControls.map((control) => {
              const Icon = control.icon;
              return (
                <button
                  key={control.id}
                  type="button"
                  onClick={() => onJumpToLab(control.id)}
                  className="aegis-glass-tile group relative flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors duration-200 ${
                        control.done
                          ? 'bg-[#FF4D00]/14 border-[#FF4D00]/50 text-[#FF7A3D]'
                          : 'bg-[#141416] border-[#232328] text-[#F4F4F5] group-hover:border-[#FF4D00]/45 group-hover:text-[#FF4D00]'
                      }`}
                    >
                      {control.done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium text-[#F4F4F5] truncate">
                        {control.label}
                      </div>
                      <div
                        className={`font-mono text-[10px] tracking-[0.14em] uppercase mt-0.5 ${
                          control.done ? 'text-[#FF7A3D]' : 'text-[#9A9AA3]'
                        }`}
                      >
                        {control.meta}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#8A8A93] shrink-0 transition-transform duration-200 group-hover:text-[#FF4D00] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
