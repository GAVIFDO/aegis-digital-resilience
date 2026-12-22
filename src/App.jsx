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
import Footer from './components/Footer.jsx';
import AuthModal from './components/AuthModal.jsx';
import useAuth from './hooks/useAuth.js';
import { isFirebaseConfigured } from './lib/firebase.js';
import {
  DEFAULT_DIGITAL_RULES,
  fetchCloudProfile,
  loadLocalProfile,
  persistCloudProfile,
  saveLocalProfile,
} from './lib/profileStore.js';

const BASE_RESILIENCE_SCORE = 44;
const SECTION_ORDER = ['overview', 'threat-lab', 'defense', 'wellbeing', 'community'];

export default function App() {
  const authState = useAuth();
  const { user, loading: authLoading } = authState;

  const [initialProfile] = useState(() => loadLocalProfile());
  const [activeSection, setActiveSection] = useState('overview');
  const [threatScore, setThreatScore] = useState(initialProfile.threatScore || 0);
  const [sampleAnswers, setSampleAnswers] = useState(initialProfile.sampleAnswers || {});
  const [urlInspected, setUrlInspected] = useState(Boolean(initialProfile.urlInspected));
  const [chosenActionId, setChosenActionId] = useState(initialProfile.chosenActionId || null);
  const [defenseScore, setDefenseScore] = useState(initialProfile.defenseScore || 0);
  const [completedDays, setCompletedDays] = useState(initialProfile.completedDays || []);
  const [pledgeSigned, setPledgeSigned] = useState(Boolean(initialProfile.pledgeSigned));
  const [pledgeName, setPledgeName] = useState(initialProfile.pledgeName || '');
  const [pledgeDate, setPledgeDate] = useState(initialProfile.pledgeDate || '');
  const [digitalRules, setDigitalRules] = useState(
    initialProfile.digitalRules?.length ? initialProfile.digitalRules : DEFAULT_DIGITAL_RULES
  );

  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [syncStatus, setSyncStatus] = useState('Saved locally');

  const toastTimerRef = useRef(null);
  const lockingNavRef = useRef(false);
  const cloudReadyRef = useRef(false);
  const saveTimerRef = useRef(null);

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

  const currentProfile = useMemo(
    () => ({
      threatScore,
      sampleAnswers,
      urlInspected,
      chosenActionId,
      defenseScore,
      completedDays,
      pledgeSigned,
      pledgeName,
      pledgeDate,
      digitalRules,
      resilienceScore: totalScore,
    }),
    [
      threatScore,
      sampleAnswers,
      urlInspected,
      chosenActionId,
      defenseScore,
      completedDays,
      pledgeSigned,
      pledgeName,
      pledgeDate,
      digitalRules,
      totalScore,
    ]
  );

  const notify = useCallback((message) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    saveLocalProfile(currentProfile);
  }, [currentProfile]);

  useEffect(() => {
    if (authLoading) return undefined;
    if (!user || !isFirebaseConfigured) {
      cloudReadyRef.current = false;
      setSyncStatus('Saved locally');
      return undefined;
    }

    let cancelled = false;
    setSyncStatus('Syncing cloud...');

    fetchCloudProfile(user.uid)
      .then((cloud) => {
        if (cancelled) return;
        if (cloud) {
          setThreatScore(cloud.threatScore || 0);
          setSampleAnswers(cloud.sampleAnswers || {});
          setUrlInspected(Boolean(cloud.urlInspected));
          setChosenActionId(cloud.chosenActionId || null);
          setDefenseScore(cloud.defenseScore || 0);
          setCompletedDays(cloud.completedDays || []);
          setPledgeSigned(Boolean(cloud.pledgeSigned));
          setPledgeName(cloud.pledgeName || user.displayName || '');
          setPledgeDate(cloud.pledgeDate || '');
          setDigitalRules(
            cloud.digitalRules?.length ? cloud.digitalRules : DEFAULT_DIGITAL_RULES
          );
          setSyncStatus('Cloud synced');
        } else {
          persistCloudProfile(
            user.uid,
            {
              ...currentProfile,
              pledgeName: currentProfile.pledgeName || user.displayName || '',
            },
            {
              displayName: user.displayName || '',
              email: user.email || '',
            }
          )
            .then(() => {
              if (!cancelled) setSyncStatus('Cloud synced');
            })
            .catch(() => {
              if (!cancelled) setSyncStatus('Saved locally');
            });
        }
        cloudReadyRef.current = true;
      })
      .catch(() => {
        if (!cancelled) {
          cloudReadyRef.current = true;
          setSyncStatus('Saved locally');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  useEffect(() => {
    if (!user || !isFirebaseConfigured || !cloudReadyRef.current) return undefined;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSyncStatus('Saving...');
    saveTimerRef.current = window.setTimeout(() => {
      persistCloudProfile(user.uid, currentProfile, {
        displayName: user.displayName || '',
        email: user.email || '',
      })
        .then(() => setSyncStatus('Cloud synced'))
        .catch(() => setSyncStatus('Sync paused'));
    }, 450);
    return undefined;
  }, [currentProfile, user]);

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

  const handleThreatStateChange = useCallback(
    (next) => {
      setSampleAnswers(next.sampleAnswers);
      setUrlInspected(next.urlInspected);
      setChosenActionId(next.chosenActionId);
      setThreatScore((prev) => {
        if (next.threatScore > prev) {
          notify(`+${next.threatScore - prev} PTS · Threat Lab progress saved`);
        }
        return next.threatScore;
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

  const handleSavePledge = useCallback(() => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    setPledgeDate(today);
    if (!pledgeName.trim() && user?.displayName) {
      setPledgeName(user.displayName);
    }
    if (!pledgeSigned) {
      setPledgeSigned(true);
      notify('+10 PTS · My Digital Rules signed');
    } else {
      notify(user ? 'Pledge synced to cloud profile' : 'Pledge updated locally');
    }
  }, [pledgeSigned, pledgeName, user, notify]);

  const handleTakePledgeNav = useCallback(() => {
    if (!pledgeSigned) {
      const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      setPledgeDate(today);
      setPledgeSigned(true);
      notify('+10 PTS · My Digital Rules signed');
    }
    jumpToSection('community');
  }, [pledgeSigned, jumpToSection, notify]);

  const navUser = useMemo(
    () =>
      user
        ? {
            handle: (user.displayName || user.email?.split('@')[0] || 'Operator').slice(0, 16),
            email: user.email || '',
          }
        : null,
    [user]
  );

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-[#F4F4F5] overflow-x-clip">
      <div className="no-print">
        <AmbientCanvas />
        <TechCursor />
        <Navbar
          activeSection={activeSection}
          onSelectSection={jumpToSection}
          onOpenAuth={() => setAuthOpen(true)}
          onTakePledge={handleTakePledgeNav}
          user={navUser}
          pledgeSigned={pledgeSigned}
        />
      </div>

      <main className="relative z-10">
        <div className="no-print">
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
            sampleAnswers={sampleAnswers}
            urlInspected={urlInspected}
            chosenActionId={chosenActionId}
            onThreatStateChange={handleThreatStateChange}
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
        </div>

        <CommunitySection
          score={totalScore}
          pledgeSigned={pledgeSigned}
          pledgeName={pledgeName}
          pledgeDate={pledgeDate}
          digitalRules={digitalRules}
          onSavePledge={handleSavePledge}
          onUpdateRules={setDigitalRules}
          onChangePledgeName={setPledgeName}
          user={user}
          syncStatus={syncStatus}
          onOpenAuth={() => setAuthOpen(true)}
          onNotify={notify}
        />
      </main>

      <Footer onJumpToSection={jumpToSection} />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        authState={authState}
        onSignedInNotify={notify}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-full bg-[#141416]/95 border border-[#FF4D00]/55 backdrop-blur-xl shadow-[0_0_28px_rgba(255,77,0,0.28)] inline-flex items-center gap-2 pointer-events-none"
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
