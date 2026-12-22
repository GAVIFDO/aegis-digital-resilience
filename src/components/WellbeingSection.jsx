import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  Pause,
  Play,
  RotateCcw,
  SunMedium,
} from 'lucide-react';
import SpotlightCard from './SpotlightCard.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import SectionPill from './SectionPill.jsx';

const DETOX_DAYS = [
  { day: 1, title: 'Morning Clarity', task: 'No phone feeds during the first 30 minutes awake.' },
  { day: 2, title: 'Alert Purge', task: 'Silence all non-human push notifications.' },
  { day: 3, title: 'Grayscale Evening', task: 'Switch display to monochrome after 21:00.' },
  { day: 4, title: 'Deep Work Anchor', task: 'Complete one 90-minute single-task block offline.' },
  { day: 5, title: 'Feed Pruning', task: 'Mute or unfollow 10 high-noise or rage-bait accounts.' },
  { day: 6, title: 'Analog Hour', task: 'Take one screen-free walk or shared meal.' },
  { day: 7, title: 'Bedroom Sanctuary', task: 'Charge devices outside the bedroom overnight.' },
];

const TIMER_MODES = [
  { id: 'eye', label: '20s Eye Break', seconds: 20, hint: 'Look 20 feet away until the ring completes.' },
  { id: 'focus', label: '20m Screen Block', seconds: 1200, hint: 'Work intently; pause for eyes when it ends.' },
];

function fmtTime(total) {
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function WellbeingSection({ completedDays, onToggleDay, wellbeingScore }) {
  const [dailyHours, setDailyHours] = useState(6.5);
  const [cutbackHours, setCutbackHours] = useState(1.5);

  const [modeId, setModeId] = useState('eye');
  const activeMode = TIMER_MODES.find((m) => m.id === modeId) || TIMER_MODES[0];
  const [secondsLeft, setSecondsLeft] = useState(activeMode.seconds);
  const [running, setRunning] = useState(false);
  const [doneCycle, setDoneCycle] = useState(false);

  const effectiveCutback = Math.min(cutbackHours, dailyHours);
  const weeklyReclaimed = effectiveCutback * 7;
  const yearlyReclaimed = Math.round(effectiveCutback * 365);
  const wakingDaysReclaimed = (yearlyReclaimed / 16).toFixed(1);
  const retainedPct = Math.round(((dailyHours - effectiveCutback) / dailyHours) * 100);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setDoneCycle(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const switchMode = (mode) => {
    setModeId(mode.id);
    setSecondsLeft(mode.seconds);
    setRunning(false);
    setDoneCycle(false);
  };

  const progress = 1 - secondsLeft / activeMode.seconds;
  const circumference = 2 * Math.PI * 56;
  const dashOffset = circumference * (1 - progress);
  const detoxPct = Math.round((completedDays.length / DETOX_DAYS.length) * 100);

  return (
    <section
      id="wellbeing"
      className="relative z-10 scroll-mt-24 mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -left-24 top-16 w-[440px] h-[440px] rounded-full aegis-blob-amber" />
        <div className="absolute -right-24 bottom-10 w-[460px] h-[460px] rounded-full aegis-blob-orange" />
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <SectionPill label="Wellbeing · Screen Balance & Detox" className="mb-4" />
          <h2 className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-5xl text-[#F4F4F5] leading-[1.08]">
            Reclaim attention, protect calm.
          </h2>
        </div>
        <span className="font-mono text-[11px] tracking-[0.18em] px-4 py-2 rounded-full bg-[#141416] border border-[#232328] text-[#8A8A93] uppercase self-start md:self-auto tabular-nums">
          Detox Score: <span className="text-[#FF7A3D] font-semibold">{wellbeingScore}</span>/10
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
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center">
                <Clock className="w-4.5 h-4.5 text-[#FF4D00]" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-[#F4F4F5]">
                  Screen-Time Reclaim Calculator
                </h3>
                <p className="text-[12.5px] text-[#8A8A93]">
                  Dial back daily scroll time to project recovered focus hours.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between text-[13px] mb-2.5">
                  <span className="text-[#8A8A93]">Current daily screen time</span>
                  <span className="font-mono text-[#F4F4F5] font-semibold tabular-nums">
                    {dailyHours.toFixed(1)} hrs/day
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  step="0.5"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="aegis-slider w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[13px] mb-2.5">
                  <span className="text-[#8A8A93]">Daily cutback target</span>
                  <span className="font-mono text-[#FF7A3D] font-semibold tabular-nums">
                    −{effectiveCutback.toFixed(2)} hrs/day
                  </span>
                </div>
                <input
                  type="range"
                  min="0.25"
                  max="4"
                  step="0.25"
                  value={cutbackHours}
                  onChange={(e) => setCutbackHours(Number(e.target.value))}
                  className="aegis-slider w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-4">
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#9A9AA3] uppercase">
                  Daily
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#F4F4F5] tabular-nums mt-1">
                  <AnimatedNumber value={effectiveCutback} decimals={1} />
                  <span className="text-xs text-[#8A8A93] ml-1">h</span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#0A0A0B] border border-[#232328] p-4">
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#9A9AA3] uppercase">
                  Weekly
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#F4F4F5] tabular-nums mt-1">
                  <AnimatedNumber value={weeklyReclaimed} decimals={1} />
                  <span className="text-xs text-[#8A8A93] ml-1">h</span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#FF4D00]/12 border border-[#FF4D00]/50 p-4">
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#FF7A3D] uppercase">
                  Yearly
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#FF7A3D] tabular-nums mt-1">
                  <AnimatedNumber value={yearlyReclaimed} />
                  <span className="text-xs text-[#F4F4F5]/70 ml-1">h</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0A0A0B]/90 border border-[#232328] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
              <span className="text-[#8A8A93]">Projected Balance Shift</span>
              <span className="text-[#F4F4F5] tabular-nums">
                ≈ {wakingDaysReclaimed} full waking days/yr reclaimed
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#1C1C22] overflow-hidden flex">
              <div
                className="h-full bg-[#383842] transition-all duration-300"
                style={{ width: `${retainedPct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-[#FF4D00] to-[#FF8A4C] transition-all duration-300"
                style={{
                  width: `${100 - retainedPct}%`,
                  boxShadow: '0 0 12px rgba(255, 77, 0, 0.55)',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11.5px] text-[#8A8A93]">
              <span>Remaining screen time: {(dailyHours - effectiveCutback).toFixed(1)}h</span>
              <span className="text-[#FF7A3D]">Reclaimed: {100 - retainedPct}%</span>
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
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center">
              <Eye className="w-4.5 h-4.5 text-[#FF4D00]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-[#F4F4F5]">
                20-20-20 Eye-Break Timer
              </h3>
              <p className="text-[12.5px] text-[#8A8A93]">
                Every 20m, gaze 20ft away for 20 seconds.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="flex gap-2">
              {TIMER_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchMode(m)}
                  className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase border transition-colors ${
                    modeId === m.id
                      ? 'border-[#FF4D00]/55 bg-[#FF4D00]/14 text-[#FF7A3D]'
                      : 'border-[#232328] bg-[#0A0A0B] text-[#8A8A93] hover:text-[#F4F4F5]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="relative w-[156px] h-[156px] flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle cx="70" cy="70" r="56" fill="none" stroke="#232328" strokeWidth="6" />
                <circle
                  cx="70"
                  cy="70"
                  r="56"
                  fill="none"
                  stroke="#FF4D00"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{
                    transition: 'stroke-dashoffset 0.35s ease',
                    filter: 'drop-shadow(0 0 10px rgba(255, 77, 0, 0.55))',
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-3xl font-semibold text-[#F4F4F5] tabular-nums">
                  {fmtTime(secondsLeft)}
                </span>
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#FF7A3D] uppercase mt-1">
                  {doneCycle ? 'Rest Complete' : running ? 'Running' : 'Standby'}
                </span>
              </div>
            </div>

            <p className="text-[12.5px] text-[#8A8A93] text-center max-w-xs">
              {doneCycle
                ? 'Visual reset logged — eyes relaxed and ready to resume calmly.'
                : activeMode.hint}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(activeMode.seconds);
                setDoneCycle(false);
                setRunning(true);
              }}
              className="aegis-shimmer py-2.5 px-3 rounded-xl bg-[#FF4D00] hover:bg-[#FF6320] text-[#0A0A0B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start</span>
            </button>
            <button
              type="button"
              onClick={() => setRunning(false)}
              className="py-2.5 px-3 rounded-xl bg-[#0A0A0B] border border-[#232328] hover:border-[#3A3A44] text-[#F4F4F5] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setDoneCycle(false);
                setSecondsLeft(activeMode.seconds);
              }}
              className="py-2.5 px-3 rounded-xl bg-[#0A0A0B] border border-[#232328] hover:border-[#3A3A44] text-[#8A8A93] hover:text-[#F4F4F5] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </SpotlightCard>
      </div>

      <SpotlightCard
        as="motion"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="mt-6 rounded-3xl aegis-glass p-6 sm:p-9"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#232328]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A0A0B] border border-[#232328] flex items-center justify-center">
              <SunMedium className="w-4.5 h-4.5 text-[#FF4D00]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-[#F4F4F5]">
                7-Day Digital Detox Checklist
              </h3>
              <p className="text-[12.5px] text-[#8A8A93]">
                Each day completed contributes live points toward your Resilience Score.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#8A8A93] uppercase tabular-nums">
              {completedDays.length}/7 Days · <span className="text-[#FF7A3D]">{detoxPct}%</span>
            </span>
            <div className="w-24 h-1.5 rounded-full bg-[#1C1C22] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FF4D00] transition-all duration-300"
                style={{ width: `${detoxPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {DETOX_DAYS.map((item) => {
            const done = completedDays.includes(item.day);
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => onToggleDay(item.day)}
                className={`rounded-2xl p-4 border text-left transition-all flex flex-col justify-between gap-3 ${
                  done
                    ? 'bg-[#FF4D00]/12 border-[#FF4D00]/55'
                    : 'bg-[#0A0A0B]/90 border-[#232328] hover:border-[#FF4D00]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#FF7A3D] uppercase">
                    Day 0{item.day}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      done
                        ? 'bg-[#FF4D00] border-[#FF4D00] text-[#0A0A0B]'
                        : 'border-[#383842] bg-transparent'
                    }`}
                  >
                    {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </span>
                </div>
                <div>
                  <div className="font-display font-semibold text-[15px] text-[#F4F4F5]">
                    {item.title}
                  </div>
                  <p className="text-[12px] text-[#8A8A93] leading-relaxed mt-1">
                    {item.task}
                  </p>
                </div>
              </button>
            );
          })}

          <div className="rounded-2xl p-4 border border-dashed border-[#232328] bg-[#0A0A0B]/60 flex flex-col justify-between gap-3">
            <div className="font-mono text-[10px] tracking-[0.2em] text-[#8A8A93] uppercase">
              Week Status
            </div>
            <div>
              <div className="font-display font-semibold text-[16px] text-[#F4F4F5]">
                {completedDays.length === 7 ? 'Detox Complete' : `${7 - completedDays.length} Days Remaining`}
              </div>
              <p className="text-[12px] text-[#8A8A93] leading-relaxed mt-1">
                {completedDays.length === 7
                  ? 'Full +10 Resilience points locked in.'
                  : 'Complete all 7 rituals to earn +10 Resilience points.'}
              </p>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
