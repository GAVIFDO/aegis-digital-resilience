import { motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import ShieldMark from './ShieldMark.jsx';

const PLEDGE_PRINCIPLES = [
  {
    code: '01',
    text: 'Pause and verify before clicking urgent links or sharing credentials.',
  },
  {
    code: '02',
    text: 'Use unique, high-entropy passphrases and strong multi-factor protection.',
  },
  {
    code: '03',
    text: 'Practice dignity, restraint, and kindness across every online conversation.',
  },
  {
    code: '04',
    text: 'Protect deep focus with intentional offline resets and healthy screen limits.',
  },
];

export default function CommunitySection({
  score,
  pledgeSigned,
  onTogglePledge,
  user,
  onJumpToSection,
}) {
  return (
    <>
      <section
        id="community"
        className="relative z-10 scroll-mt-24 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-20 sm:pb-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-[#232328] bg-[#141416]/85 backdrop-blur-xl p-7 sm:p-12 shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
        >
          <div
            className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,77,0,0.18), transparent 70%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="font-mono text-[10.5px] tracking-[0.24em] text-[#FF4D00] uppercase">
                Community · Resilience Pledge
              </div>
              <h2 className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-5xl text-[#F4F4F5] leading-[1.06]">
                Commit to calm, resilient conduct online.
              </h2>
              <p className="text-[15px] text-[#8A8A93] leading-relaxed max-w-xl">
                Strong digital culture starts with deliberate daily habits. Signing the AEGIS
                Pledge locks in your final +10 Resilience Score points and joins operators who
                defend attention as carefully as accounts.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onTogglePledge}
                  className={`px-6 py-3 rounded-full text-[14px] font-semibold inline-flex items-center gap-2.5 transition-all duration-200 ${
                    pledgeSigned
                      ? 'bg-[#0A0A0B] text-[#FF7A3D] border border-[#FF4D00]/55 shadow-[0_0_24px_rgba(255,77,0,0.2)]'
                      : 'bg-[#FF4D00] text-[#0A0A0B] hover:bg-[#FF6320] shadow-[0_0_28px_rgba(255,77,0,0.38)]'
                  }`}
                >
                  {pledgeSigned ? <Check className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>
                    {pledgeSigned
                      ? user
                        ? `Signed by ${user.handle}`
                        : 'Pledge Signed · +10 pts'
                      : 'Sign the AEGIS Pledge'}
                  </span>
                </button>
                <div className="font-mono text-[11px] tracking-[0.16em] text-[#8A8A93] uppercase tabular-nums">
                  Current Score: <span className="text-[#F4F4F5]">{score}</span>/100
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {PLEDGE_PRINCIPLES.map((item) => (
                <div
                  key={item.code}
                  className="rounded-2xl bg-[#0A0A0B]/85 border border-[#232328] p-5 flex flex-col justify-between gap-4"
                >
                  <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#FF4D00]">
                    {item.code}
                  </span>
                  <p className="text-[13.5px] leading-relaxed text-[#F4F4F5]/90">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="relative z-10 border-t border-[#232328] bg-[#0A0A0B]/85 backdrop-blur-md">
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
            Local-first · Zero Telemetry
          </div>
        </div>
      </footer>
    </>
  );
}
