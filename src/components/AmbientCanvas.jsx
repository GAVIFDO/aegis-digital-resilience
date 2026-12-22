import { useEffect, useRef } from 'react';

function createParticle(width, height, randomY = true) {
  const depth = Math.random();
  const isAccent = Math.random() < 0.72;
  const isHot = isAccent && Math.random() < 0.35;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 16 + Math.random() * 60,
    radius: 0.7 + depth * 1.9,
    speedY: 0.14 + depth * 0.42,
    swayAmp: 0.15 + Math.random() * 0.45,
    swayFreq: 0.0005 + Math.random() * 0.001,
    phase: Math.random() * Math.PI * 2,
    pulseSpeed: 0.0012 + Math.random() * 0.0022,
    baseAlpha: isHot ? 0.55 + depth * 0.3 : isAccent ? 0.25 + depth * 0.38 : 0.1 + depth * 0.2,
    color: isHot ? '255, 138, 76' : isAccent ? '255, 77, 0' : '244, 244, 245',
    glowScale: isHot ? 5.2 : isAccent ? 4.2 : 2.6,
  };
}

export default function AmbientCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let rafId = null;
    let isRunning = !document.hidden;

    const targetCount = () => {
      const scaled = Math.round((width * height) / 28000);
      return Math.max(28, Math.min(58, scaled));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = targetCount();
      if (particles.length === 0) {
        particles = Array.from({ length: count }, () => createParticle(width, height, true));
      } else if (particles.length < count) {
        while (particles.length < count) {
          particles.push(createParticle(width, height, true));
        }
      } else if (particles.length > count) {
        particles = particles.slice(0, count);
      }
    };

    const drawBackdropGlows = () => {
      const topGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.14,
        0,
        width * 0.5,
        height * 0.14,
        Math.max(width, height) * 0.52
      );
      topGlow.addColorStop(0, 'rgba(255, 77, 0, 0.085)');
      topGlow.addColorStop(0.42, 'rgba(255, 77, 0, 0.025)');
      topGlow.addColorStop(1, 'rgba(10, 10, 11, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, width, height);

      const bottomGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 1.05,
        0,
        width * 0.5,
        height * 1.05,
        Math.max(width, height) * 0.45
      );
      bottomGlow.addColorStop(0, 'rgba(255, 77, 0, 0.055)');
      bottomGlow.addColorStop(1, 'rgba(10, 10, 11, 0)');
      ctx.fillStyle = bottomGlow;
      ctx.fillRect(0, 0, width, height);
    };

    const renderFrame = (time, advance) => {
      ctx.clearRect(0, 0, width, height);
      drawBackdropGlows();

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (advance) {
          p.y -= p.speedY;
          p.x += Math.sin(time * p.swayFreq + p.phase) * p.swayAmp;
          if (p.y < -20) {
            particles[i] = createParticle(width, height, false);
          } else if (p.x < -20) {
            p.x = width + 18;
          } else if (p.x > width + 20) {
            p.x = -18;
          }
        }

        const current = particles[i];
        const flicker = 0.72 + 0.28 * Math.sin(time * current.pulseSpeed + current.phase);
        const edgeFade = Math.min(
          1,
          Math.max(0, current.y / 140),
          Math.max(0, (height - current.y) / 90)
        );
        const alpha = current.baseAlpha * flicker * edgeFade;
        if (alpha <= 0.005) continue;

        const glowRadius = current.radius * current.glowScale;
        ctx.fillStyle = `rgba(${current.color}, ${(alpha * 0.2).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(current.x, current.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${current.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(current.x, current.y, current.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time) => {
      if (!isRunning || prefersReduced) {
        rafId = null;
        return;
      }
      renderFrame(time, true);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (prefersReduced) {
        renderFrame(0, false);
        return;
      }
      if (rafId === null && isRunning) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const handleVisibility = () => {
      isRunning = !document.hidden;
      if (isRunning) {
        startLoop();
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleMotionChange = (event) => {
      prefersReduced = event.matches;
      if (prefersReduced && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        renderFrame(0, false);
      } else {
        startLoop();
      }
    };

    resize();
    startLoop();

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="absolute inset-0 aegis-grid-mask opacity-80" />
    </div>
  );
}
