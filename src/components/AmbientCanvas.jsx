import { useEffect, useRef } from 'react';

function makeGlowSprite(size, innerRgba, midRgba) {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const gctx = off.getContext('2d');
  if (!gctx) return off;
  const c = size / 2;
  const grad = gctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.32, midRgba);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return off;
}

function pickLayer(idx, total) {
  const ratio = idx / Math.max(1, total);
  if (ratio < 0.16) return 0;
  if (ratio < 0.5) return 1;
  return 2;
}

function createEmber(w, h, layer, randomY = true) {
  const isWarmAmber = Math.random() < 0.42;
  if (layer === 0) {
    return {
      layer,
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 40 + Math.random() * 60,
      r: 10 + Math.random() * 16,
      vy: 0.1 + Math.random() * 0.12,
      swayAmp: 0.18 + Math.random() * 0.24,
      swayFreq: 0.00025 + Math.random() * 0.00035,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.0006 + Math.random() * 0.0008,
      baseAlpha: 0.1 + Math.random() * 0.1,
      driftX: 0,
      driftY: 0,
      variant: isWarmAmber ? 'bokehAmber' : 'bokehOrange',
      parallax: 9,
    };
  }

  if (layer === 1) {
    return {
      layer,
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 20 + Math.random() * 50,
      r: 2 + Math.random() * 2.5,
      vy: 0.26 + Math.random() * 0.26,
      swayAmp: 0.28 + Math.random() * 0.36,
      swayFreq: 0.00055 + Math.random() * 0.0007,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.0014 + Math.random() * 0.0018,
      baseAlpha: 0.48 + Math.random() * 0.32,
      driftX: 0,
      driftY: 0,
      variant: isWarmAmber ? 'sparkAmber' : 'sparkOrange',
      parallax: 19,
    };
  }

  const hotWhite = Math.random() < 0.28;
  return {
    layer,
    x: Math.random() * w,
    y: randomY ? Math.random() * h : h + 14 + Math.random() * 40,
    r: 0.8 + Math.random() * 1.0,
    vy: 0.52 + Math.random() * 0.5,
    swayAmp: 0.38 + Math.random() * 0.52,
    swayFreq: 0.00085 + Math.random() * 0.0012,
    phase: Math.random() * Math.PI * 2,
    pulseSpeed: 0.0024 + Math.random() * 0.003,
    baseAlpha: hotWhite ? 0.65 + Math.random() * 0.3 : 0.45 + Math.random() * 0.35,
    driftX: 0,
    driftY: 0,
    variant: hotWhite ? 'microHot' : 'microGold',
    parallax: 30,
  };
}

export default function AmbientCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const sprites = {
      bokehOrange: makeGlowSprite(96, 'rgba(255, 77, 0, 0.82)', 'rgba(255, 77, 0, 0.22)'),
      bokehAmber: makeGlowSprite(96, 'rgba(255, 136, 36, 0.72)', 'rgba(255, 110, 20, 0.18)'),
      sparkOrange: makeGlowSprite(64, 'rgba(255, 150, 88, 0.95)', 'rgba(255, 77, 0, 0.38)'),
      sparkAmber: makeGlowSprite(64, 'rgba(255, 214, 138, 0.95)', 'rgba(255, 140, 26, 0.36)'),
      microGold: makeGlowSprite(32, 'rgba(255, 214, 142, 1)', 'rgba(255, 128, 34, 0.35)'),
      microHot: makeGlowSprite(32, 'rgba(255, 248, 232, 1)', 'rgba(255, 160, 84, 0.32)'),
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let embers = [];
    let rafId = null;
    let running = !document.hidden;

    const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
    const smoothParallax = { x: 0, y: 0 };

    const targetCount = () => {
      if (w < 768) return 40;
      return Math.max(82, Math.min(108, Math.round((w * h) / 14500)));
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = targetCount();
      embers = Array.from({ length: count }, (_, idx) =>
        createEmber(w, h, pickLayer(idx, count), true)
      );
    };

    const drawAuras = (time) => {
      const breathA = 0.85 + 0.15 * Math.sin(time * 0.00045);
      const breathB = 0.85 + 0.15 * Math.sin(time * 0.00038 + 2.1);

      const blGlow = ctx.createRadialGradient(
        w * 0.08,
        h * 0.94,
        0,
        w * 0.08,
        h * 0.94,
        Math.max(w, h) * 0.48
      );
      blGlow.addColorStop(0, `rgba(255, 77, 0, ${(0.125 * breathA).toFixed(3)})`);
      blGlow.addColorStop(0.45, `rgba(255, 96, 20, ${(0.045 * breathA).toFixed(3)})`);
      blGlow.addColorStop(1, 'rgba(10, 10, 11, 0)');
      ctx.fillStyle = blGlow;
      ctx.fillRect(0, 0, w, h);

      const brGlow = ctx.createRadialGradient(
        w * 0.92,
        h * 0.88,
        0,
        w * 0.92,
        h * 0.88,
        Math.max(w, h) * 0.44
      );
      brGlow.addColorStop(0, `rgba(255, 132, 32, ${(0.095 * breathB).toFixed(3)})`);
      brGlow.addColorStop(0.46, `rgba(255, 77, 0, ${(0.036 * breathB).toFixed(3)})`);
      brGlow.addColorStop(1, 'rgba(10, 10, 11, 0)');
      ctx.fillStyle = brGlow;
      ctx.fillRect(0, 0, w, h);

      const topGlow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.12,
        0,
        w * 0.5,
        h * 0.12,
        Math.max(w, h) * 0.46
      );
      topGlow.addColorStop(0, 'rgba(255, 77, 0, 0.075)');
      topGlow.addColorStop(0.5, 'rgba(255, 77, 0, 0.02)');
      topGlow.addColorStop(1, 'rgba(10, 10, 11, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, w, h);
    };

    const render = (time, advance) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      drawAuras(time);

      if (advance) {
        const targetPx = pointer.active ? pointer.nx : 0;
        const targetPy = pointer.active ? pointer.ny : 0;
        smoothParallax.x += (targetPx - smoothParallax.x) * 0.04;
        smoothParallax.y += (targetPy - smoothParallax.y) * 0.04;
      }

      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < embers.length; i += 1) {
        const p = embers[i];
        if (advance) {
          p.y -= p.vy;
          p.x += Math.sin(time * p.swayFreq + p.phase) * p.swayAmp;

          if (pointer.active && p.layer > 0) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 16 && distSq < 22500) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / 150) * (p.layer === 2 ? 0.34 : 0.2);
              p.driftX += (dx / dist) * force;
              p.driftY += (dy / dist) * force;
            }
          }

          p.driftX *= 0.94;
          p.driftY *= 0.94;
          p.x += p.driftX;
          p.y += p.driftY;

          const pad = p.r * 2 + 24;
          if (p.y < -pad) {
            embers[i] = createEmber(w, h, p.layer, false);
          } else if (p.x < -pad) {
            p.x = w + pad - 4;
          } else if (p.x > w + pad) {
            p.x = -pad + 4;
          }
        }

        const cur = embers[i];
        const drawX = cur.x + smoothParallax.x * cur.parallax;
        const drawY = cur.y + smoothParallax.y * cur.parallax * 0.6;
        const twinkle =
          cur.layer === 0
            ? 0.78 + 0.22 * Math.sin(time * cur.pulseSpeed + cur.phase)
            : cur.layer === 1
              ? 0.68 + 0.32 * Math.sin(time * cur.pulseSpeed + cur.phase)
              : 0.45 + 0.55 * Math.sin(time * cur.pulseSpeed + cur.phase);

        const fadeTop = Math.min(1, Math.max(0, (drawY + cur.r) / (cur.layer === 0 ? 180 : 120)));
        const fadeBot = Math.min(1, Math.max(0, (h - drawY + cur.r) / 80));
        const alpha = cur.baseAlpha * twinkle * fadeTop * fadeBot;
        if (alpha <= 0.004) continue;

        const sprite = sprites[cur.variant];
        ctx.globalAlpha = Math.min(1, alpha);

        if (cur.layer === 0) {
          const drawSize = cur.r * 2.5;
          ctx.drawImage(sprite, drawX - drawSize / 2, drawY - drawSize / 2, drawSize, drawSize);
        } else if (cur.layer === 1) {
          const haloSize = cur.r * 8.5;
          ctx.drawImage(sprite, drawX - haloSize / 2, drawY - haloSize / 2, haloSize, haloSize);
          ctx.globalAlpha = Math.min(1, alpha * 1.15);
          ctx.fillStyle = cur.variant === 'sparkAmber' ? '#FFD78E' : '#FF8A45';
          ctx.beginPath();
          ctx.arc(drawX, drawY, cur.r * 0.52, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const haloSize = cur.r * 5.8;
          ctx.drawImage(sprite, drawX - haloSize / 2, drawY - haloSize / 2, haloSize, haloSize);
          ctx.globalAlpha = Math.min(1, alpha * 1.25);
          ctx.fillStyle = cur.variant === 'microHot' ? '#FFF8EB' : '#FFD992';
          ctx.beginPath();
          ctx.arc(drawX, drawY, cur.r * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const loop = (time) => {
      if (!running || reduced) {
        rafId = null;
        return;
      }
      render(time, true);
      rafId = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduced) {
        render(0, false);
        return;
      }
      if (rafId === null && running) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running) {
        start();
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onMotion = (e) => {
      reduced = e.matches;
      if (reduced && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        render(0, false);
      } else {
        start();
      }
    };

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.nx = e.clientX / Math.max(1, w) - 0.5;
      pointer.ny = e.clientY / Math.max(1, h) - 0.5;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    resize();
    start();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotion);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotion);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="absolute inset-0 aegis-grid-mask opacity-75" />
    </div>
  );
}
