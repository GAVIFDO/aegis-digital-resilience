import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"], [data-cursor="interactive"]';

export default function TechCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const trailCanvasRef = useRef(null);
  const sparksRef = useRef([]);
  const lastPosRef = useRef({ x: -100, y: -100, ready: false });

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, { stiffness: 760, damping: 42, mass: 0.25 });
  const y = useSpring(rawY, { stiffness: 760, damping: 42, mass: 0.25 });

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncCapability = () => {
      setEnabled(pointerQuery.matches);
    };
    syncCapability();
    pointerQuery.addEventListener('change', syncCapability);
    return () => pointerQuery.removeEventListener('change', syncCapability);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('aegis-cursor-active');
      return undefined;
    }

    document.body.classList.add('aegis-cursor-active');

    const canvas = trailCanvasRef.current;
    const ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;

    const resize = () => {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnSparks = (px, py, dx, dy) => {
      const dist = Math.hypot(dx, dy);
      if (dist < 2.2) return;
      const count = Math.min(3, Math.ceil(dist / 10));
      for (let i = 0; i < count; i += 1) {
        const t = i / count;
        const isHot = Math.random() < 0.3;
        sparksRef.current.push({
          x: px - dx * t + (Math.random() - 0.5) * 4,
          y: py - dy * t + (Math.random() - 0.5) * 4,
          vx: -dx * 0.03 + (Math.random() - 0.5) * 0.55,
          vy: -dy * 0.03 - 0.25 - Math.random() * 0.55,
          size: isHot ? 1.7 + Math.random() * 1.1 : 1.0 + Math.random() * 1.3,
          life: 1,
          decay: 0.032 + Math.random() * 0.025,
          color: isHot ? '255, 190, 140' : Math.random() < 0.78 ? '255, 77, 0' : '244, 244, 245',
        });
      }
      if (sparksRef.current.length > 64) {
        sparksRef.current.splice(0, sparksRef.current.length - 64);
      }
    };

    const renderTrail = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const list = sparksRef.current;

      for (let i = list.length - 1; i >= 0; i -= 1) {
        const s = list[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy -= 0.015;
        s.life -= s.decay;
        if (s.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        const alpha = s.life * s.life * 0.72;
        const r = s.size * (0.45 + 0.55 * s.life);

        ctx.fillStyle = `rgba(255, 77, 0, ${(alpha * 0.26).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 3.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (list.length > 0) {
        rafId = window.requestAnimationFrame(renderTrail);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null && sparksRef.current.length > 0 && ctx) {
        rafId = window.requestAnimationFrame(renderTrail);
      }
    };

    const onMove = (event) => {
      const { clientX, clientY } = event;
      rawX.set(clientX);
      rawY.set(clientY);
      setVisible(true);

      if (lastPosRef.current.ready) {
        spawnSparks(
          clientX + 2,
          clientY + 2,
          clientX - lastPosRef.current.x,
          clientY - lastPosRef.current.y
        );
        ensureLoop();
      }
      lastPosRef.current = { x: clientX, y: clientY, ready: true };

      const target = event.target instanceof Element ? event.target : null;
      setHovering(Boolean(target && target.closest(INTERACTIVE_SELECTOR)));
    };

    const onLeave = () => {
      setVisible(false);
      setHovering(false);
      setPressed(false);
      lastPosRef.current.ready = false;
    };

    const onEnter = () => {
      setVisible(true);
    };

    const onDown = (event) => {
      setPressed(true);
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        const speed = 0.8 + Math.random() * 1.4;
        sparksRef.current.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.5 + Math.random() * 1.1,
          life: 1,
          decay: 0.045 + Math.random() * 0.02,
          color: i % 2 === 0 ? '255, 77, 0' : '255, 198, 158',
        });
      }
      ensureLoop();
    };

    const onUp = () => setPressed(false);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });

    return () => {
      document.body.classList.remove('aegis-cursor-active');
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const scale = pressed ? 0.88 : hovering ? 1.18 : 1;

  return (
    <>
      <canvas
        ref={trailCanvasRef}
        className="fixed inset-0 z-[9998] pointer-events-none"
        aria-hidden="true"
      />
      <motion.div
        className="fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.14 }}
        aria-hidden="true"
      >
        <motion.div
          animate={{
            scale,
            filter: hovering
              ? 'drop-shadow(0 0 11px rgba(255, 77, 0, 0.72)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.7))'
              : 'drop-shadow(0 0 5px rgba(255, 77, 0, 0.34)) drop-shadow(0 3px 8px rgba(0, 0, 0, 0.68))',
          }}
          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
          className="origin-top-left -translate-x-[3px] -translate-y-[2px]"
        >
          <svg width="28" height="32" viewBox="0 0 28 32" fill="none">
            <defs>
              <linearGradient id="cursor-obsidian-left" x1="3" y1="2" x2="12" y2="27" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B3B44" />
                <stop offset="45%" stopColor="#1A1A1F" />
                <stop offset="100%" stopColor="#09090B" />
              </linearGradient>
              <linearGradient id="cursor-obsidian-right" x1="4" y1="2" x2="24" y2="18" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#585863" />
                <stop offset="42%" stopColor="#222228" />
                <stop offset="100%" stopColor="#0E0E11" />
              </linearGradient>
              <linearGradient id="cursor-signal-bevel" x1="3" y1="2" x2="22" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFB085" />
                <stop offset="28%" stopColor="#FF4D00" />
                <stop offset="100%" stopColor="#8F2600" />
              </linearGradient>
              <linearGradient id="cursor-core-spine" x1="4" y1="3" x2="15" y2="19" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF0E6" />
                <stop offset="35%" stopColor="#FF6B2B" />
                <stop offset="100%" stopColor="#B83500" />
              </linearGradient>
            </defs>

            <path
              d="M3 2L24.5 16.2L14.1 17.8L10.3 27.6L3 2Z"
              fill="url(#cursor-obsidian-left)"
              stroke="url(#cursor-signal-bevel)"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M3 2L24.5 16.2L14.1 17.8L12 13.6L3 2Z"
              fill="url(#cursor-obsidian-right)"
            />
            <path
              d="M3 2L14.1 17.8L10.3 27.6L11.7 15.6L3 2Z"
              fill="#0B0B0E"
              fillOpacity="0.88"
            />
            <path
              d="M4.2 3.5L13.4 16.2L12.1 16.8L4.2 3.5Z"
              fill="url(#cursor-core-spine)"
            />
            <path
              d="M3 2L24.5 16.2L15.4 15.2L3 2Z"
              fill="rgba(255, 255, 255, 0.22)"
            />
            <circle cx="3.3" cy="2.3" r="1.25" fill="#FF9A68" />
          </svg>
        </motion.div>
      </motion.div>
    </>
  );
}
