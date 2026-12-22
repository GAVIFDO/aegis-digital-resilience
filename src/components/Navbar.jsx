import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, ShieldCheck, User, X } from 'lucide-react';
import ShieldMark from './ShieldMark.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', href: '#overview' },
  { id: 'threat-lab', label: 'Threat Lab', href: '#threat-lab' },
  { id: 'defense', label: 'Defense', href: '#defense' },
  { id: 'wellbeing', label: 'Wellbeing', href: '#wellbeing' },
  { id: 'community', label: 'Community', href: '#community' },
];

export default function Navbar({
  activeSection,
  onSelectSection,
  onOpenAuth,
  onTakePledge,
  user,
  pledgeSigned,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    onSelectSection(id);
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-[#232328]/40 pointer-events-none">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-[#FF4D00] via-[#FF7A33] to-[#FF4D00]"
          style={{
            scaleX: smoothProgress,
            boxShadow: '0 0 12px rgba(255, 77, 0, 0.85), 0 0 24px rgba(255, 77, 0, 0.4)',
          }}
        />
      </div>

      <header
        className={`fixed top-[2px] left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0A0A0B]/82 backdrop-blur-xl border-b border-[#232328]'
            : 'bg-[#0A0A0B]/55 backdrop-blur-md border-b border-[#232328]/45'
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('overview');
            }}
            className="flex items-center gap-3 group shrink-0"
          >
            <span className="relative flex items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[#FF4D00]/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <ShieldMark className="w-8 h-8 relative transition-transform duration-300 group-hover:scale-105" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display font-bold tracking-[0.2em] text-[15px] text-[#F4F4F5]">
                AEGIS
              </span>
              <span className="font-mono text-[9px] tracking-[0.24em] text-[#8A8A93] uppercase mt-1 hidden sm:block">
                Resilience Lab
              </span>
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-[#141416]/85 border border-[#232328] backdrop-blur-lg"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors duration-200 whitespace-nowrap ${
                    isActive ? 'text-[#F4F4F5]' : 'text-[#8A8A93] hover:text-[#F4F4F5]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1F1F24] border border-[#FF4D00]/45 shadow-[0_0_18px_rgba(255,77,0,0.2)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-full text-[13px] font-medium text-[#F4F4F5]/90 border border-[#232328] bg-[#141416]/80 hover:border-[#3A3A44] hover:bg-[#1B1B1F] transition-all duration-200 inline-flex items-center gap-2 whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-[#8A8A93]" />
              <span>{user ? user.handle : 'Sign In'}</span>
            </button>

            <button
              type="button"
              onClick={onTakePledge}
              className={`px-4.5 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 inline-flex items-center gap-2 whitespace-nowrap ${
                pledgeSigned
                  ? 'bg-[#141416] text-[#FF7A3D] border border-[#FF4D00]/55 shadow-[0_0_18px_rgba(255,77,0,0.2)]'
                  : 'aegis-shimmer bg-[#FF4D00] text-[#0A0A0B] hover:bg-[#FF6320] shadow-[0_0_24px_rgba(255,77,0,0.38)] hover:shadow-[0_0_32px_rgba(255,77,0,0.58)]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{pledgeSigned ? 'Pledge Active' : 'Take Pledge'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 rounded-full border border-[#232328] bg-[#141416] flex items-center justify-center text-[#F4F4F5]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden overflow-hidden border-t border-[#232328] bg-[#0A0A0B]/95 backdrop-blur-2xl"
            >
              <div className="px-5 py-4 flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                        isActive
                          ? 'bg-[#141416] border-[#FF4D00]/45 text-[#F4F4F5]'
                          : 'border-transparent text-[#8A8A93] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
                <div className="grid grid-cols-2 gap-2.5 pt-3 mt-2 border-t border-[#232328]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAuth();
                    }}
                    className="py-2.5 px-4 rounded-xl text-sm font-medium border border-[#232328] bg-[#141416] text-[#F4F4F5]"
                  >
                    {user ? user.handle : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onTakePledge();
                    }}
                    className="aegis-shimmer py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#FF4D00] text-[#0A0A0B]"
                  >
                    {pledgeSigned ? 'Pledge Active' : 'Take Pledge'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
