import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import AmbientCanvas from './components/AmbientCanvas.jsx';
import TechCursor from './components/TechCursor.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import PillarsSection from './components/PillarsSection.jsx';
import ThreatLab from './components/ThreatLab.jsx';
import DefenseSection from './components/DefenseSection.jsx';
import WellbeingSection from './components/WellbeingSection.jsx';
import CommunitySection from './components/CommunitySection.jsx';
import AuthModal from './components/AuthModal.jsx';

const BASE_RESILIENCE_SCORE = 44;
const SECTION_ORDER = ['overview', 'threat-lab', 'defense', 'wellbeing', 'community'];

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [threatScore, setThreatScore] = useState(0);
  const [defenseScore, setDefenseScore] = useState(0);
  const [completedDays, setCompletedDays] = useState([]);
  const [pledgeSigned, setPledgeSigned] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const lockingNavRef = useRef(false);

  const wellbeingScore = useMemo(
    () => Math.round((completedDays.length / 7) * 10),
    [completedDays]
  );

  const totalScore = Math.min(
    100,
    BASE_RESILIENCE_SCORE +
      threatScore +
      defenseScore +
      wellbeingScore +
      (pledgeSigned ? 10 : 0)
  );

  const notify = useCallback((message) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (lockingNavRef.current) return;
      const scrollY = window.scrollY;
      if (scrollY < 160) {
        setActiveSection('overview');
        return;
      }

      const viewportBottom = scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (viewportBottom >= docHeight - 60) {
        setActiveSection('community');
        return;
      }

      const anchorLine = scrollY + Math.min(260, window.innerHeight * 0.34);
      let current = 'overview';

      for (let i = 0; i < SECTION_ORDER.length; i += 1) {
        const id = SECTION_ORDER[i];
        const el = document.getElementById(id);
        if (!el) continue;
        const absTop = el.getBoundingClientRect().top + scrollY;
        if (absTop <= anchorLine) {
          current = id;
        }
      }

      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToSection = useCallback((id) => {
    setActiveSection(id);
    lockingNavRef.current = true;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      lockingNavRef.current = false;
    }, 680);
  }, []);

  const handleThreatUpdate = useCallback(
    (pts) => {
      setThreatScore((prev) => {
        if (pts <= prev) return prev;
        notify(`+${pts - prev} PTS · Threat Lab progress saved`);
        return pts;
      });
    },
    [notify]
  );

  const handleDefenseUpdate = useCallback(
    (pts) => {
      setDefenseScore((prev) => {
        if (pts <= prev) return prev;
        if (pts >= 18) notify(`+${pts - prev} PTS · Account defense hardened`);
        return pts;
      });
    },
    [notify]
  );

  const handleToggleDay = useCallback(
    (day) => {
      setCompletedDays((prev) => {
        const exists = prev.includes(day);
        if (exists) return prev.filter((d) => d !== day);
        const next = [...prev, day];
        if (next.length === 7) {
          notify('7-Day Digital Detox complete · 10/10 PTS');
        } else {
          notify(`Day 0${day} logged · ${next.length}/7 Detox`);
        }
        return next;
      });
    },
    [notify]
  );

  const handleTogglePledge = useCallback(() => {
    setPledgeSigned((prev) => {
      const next = !prev;
      if (next) notify('+10 PTS · AEGIS Pledge signed');
      return next;
    });
  }, [notify]);

  const handleTakePledgeNav = useCallback(() => {
    if (!pledgeSigned) {
      setPledgeSigned(true);
      notify('+10 PTS · AEGIS Pledge signed');
    }
    jumpToSection('community');
  }, [pledgeSigned, jumpToSection, notify]);

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-[#F4F4F5] overflow-x-clip">
      <AmbientCanvas />
      <TechCursor />

      <Navbar
        activeSection={activeSection}
        onSelectSection={jumpToSection}
        onOpenAuth={() => setAuthOpen(true)}
        onTakePledge={handleTakePledgeNav}
        user={user}
        pledgeSigned={pledgeSigned}
      />

      <main className="relative z-10">
        <Hero
          score={totalScore}
          completedLabs={{
            scam: threatScore >= 18,
            password: defenseScore >= 18,
            detox: completedDays.length >= 7,
          }}
          onJumpToLab={jumpToSection}
        />

        <PillarsSection
          pillarScores={{
            threat: threatScore,
            defense: defenseScore,
            wellbeing: wellbeingScore,
          }}
          onJumpToLab={jumpToSection}
        />

        <ThreatLab
          threatScore={threatScore}
          onUpdateThreatBreakdown={handleThreatUpdate}
        />

        <DefenseSection
          defenseScore={defenseScore}
          onDefenseUpdate={handleDefenseUpdate}
        />

        <WellbeingSection
          completedDays={completedDays}
          onToggleDay={handleToggleDay}
          wellbeingScore={wellbeingScore}
        />

        <CommunitySection
          score={totalScore}
          pledgeSigned={pledgeSigned}
          onTogglePledge={handleTogglePledge}
          user={user}
          onJumpToSection={jumpToSection}
        />
      </main>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        onSignIn={(identity) => {
          setUser(identity);
          notify(`Welcome, ${identity.handle}`);
        }}
        onSignOut={() => {
          setUser(null);
          notify('Local session closed');
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-full bg-[#141416]/95 border border-[#FF4D00]/55 backdrop-blur-xl shadow-[0_0_28px_rgba(255,77,0,0.28)] inline-flex items-center gap-2 pointer-events-none"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" />
            <span className="font-mono text-[11px] tracking-[0.14em] text-[#F4F4F5] uppercase whitespace-nowrap">
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
