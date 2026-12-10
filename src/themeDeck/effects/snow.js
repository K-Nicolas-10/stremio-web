/**
 * Stratified Blue-Noise Gentle Snowfall Engine
 *
 * Engineered specifically to be peaceful and easy on the eyes:
 * - Small, delicate soft-radial flakes (0.9px – 3.4px)
 * - Low, airy density scaled by viewport area
 * - Slow, unhurried, delta-time-normalized descent (same pace on 60Hz & 144Hz)
 * - Horizontally stratified slots + golden-ratio vertical staggering so flakes
 *   never clump or bunch up—even over hours of browsing.
 */

const SNOW_CANVAS_ID = 'std-effect-snow-canvas';
const GOLDEN_RATIO_CONJUGATE = 0.6180339887498949;

const DENSITY_FACTOR = {
  whisper: 0.62,
  gentle: 1.0,
  cozy: 1.38,
};

/**
 * Pure helper generating a stratified, clump-free flake population.
 * Exported so unit tests can verify spacing, size, and velocity invariants.
 */
export function createSnowField(width, height, density = 'gentle', rng = Math.random) {
  const safeW = Math.max(320, width || 1280);
  const safeH = Math.max(240, height || 720);
  const areaScale = (safeW * safeH) / (1920 * 1080);
  const mult = DENSITY_FACTOR[density] || 1.0;

  // Target ~40 flakes at 1920x1080 on "gentle" — sparse, calm, never noisy
  const count = Math.max(14, Math.min(64, Math.round(40 * Math.sqrt(areaScale) * mult)));
  const slotWidth = safeW / count;
  const flakes = [];

  for (let i = 0; i < count; i++) {
    const rRoll = rng();
    // 3 gentle depth planes: 45% far mist, 40% mid drift, 15% soft foreground
    let layer = 0;
    let radius;
    let speedY;
    let alpha;
    let swayAmp;

    if (rRoll < 0.45) {
      layer = 0;
      radius = 0.9 + rng() * 0.65;
      speedY = 10 + rng() * 7; // px / sec
      alpha = 0.16 + rng() * 0.12;
      swayAmp = 6 + rng() * 7;
    } else if (rRoll < 0.85) {
      layer = 1;
      radius = 1.6 + rng() * 0.8;
      speedY = 17 + rng() * 9;
      alpha = 0.27 + rng() * 0.14;
      swayAmp = 10 + rng() * 9;
    } else {
      layer = 2;
      radius = 2.45 + rng() * 0.9;
      speedY = 25 + rng() * 11;
      alpha = 0.36 + rng() * 0.15;
      swayAmp = 13 + rng() * 10;
    }

    // Stratified X slot (middle 64% of each slot) + golden-ratio Y spread prevents clumping
    const baseX = (i + 0.18 + rng() * 0.64) * slotWidth;
    const y = (((i * GOLDEN_RATIO_CONJUGATE + rng() * 0.08) % 1) + 1) % 1 * safeH;

    flakes.push({
      slotIndex: i,
      baseX,
      x: baseX,
      y,
      layer,
      radius,
      speedY,
      alpha,
      swayAmp,
      swayFreq: 0.35 + rng() * 0.38, // slow 9–18s wave period
      phase: rng() * Math.PI * 2,
      warmTint: rng() > 0.65,
    });
  }

  return { count, slotWidth, flakes };
}

export function createSnowEffect() {
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let paused = false;
  let destroyed = false;
  let density = 'gentle';
  let width = 0;
  let height = 0;
  let slotWidth = 40;
  let flakes = [];
  let lastTime = 0;
  let elapsed = 0;
  let resizeHandler = null;
  let reducedMotion = false;

  function checkReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const field = createSnowField(width, height, density);
    slotWidth = field.slotWidth;
    flakes = field.flakes;

    if (reducedMotion) {
      renderFrame(0);
    }
  }

  function drawFlake(f) {
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.45);
    const coreColor = f.warmTint
      ? `rgba(255, 248, 236, ${f.alpha})`
      : `rgba(244, 248, 255, ${f.alpha})`;
    const midColor = f.warmTint
      ? `rgba(255, 244, 224, ${(f.alpha * 0.55).toFixed(3)})`
      : `rgba(232, 240, 252, ${(f.alpha * 0.55).toFixed(3)})`;

    grad.addColorStop(0, coreColor);
    grad.addColorStop(0.55, midColor);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderFrame(dtSeconds) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    elapsed += dtSeconds;

    // Gentle global evening breeze (very subtle drift)
    const breeze = Math.sin(elapsed * 0.14) * 4.5;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (dtSeconds > 0) {
        f.y += f.speedY * dtSeconds;
        f.x = f.baseX + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp + breeze * (0.4 + f.layer * 0.25);

        if (f.y > height + f.radius * 3) {
          // Respawn cleanly inside the flake's own horizontal slot to prevent clumping forever
          f.y = -f.radius * 3 - Math.random() * 28;
          f.baseX = (f.slotIndex + 0.18 + Math.random() * 0.64) * slotWidth;
          f.phase = Math.random() * Math.PI * 2;
        }
      }
      drawFlake(f);
    }
  }

  function loop(now) {
    if (destroyed || paused || reducedMotion) {
      rafId = null;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  return {
    mount(root, options = {}) {
      if (typeof document === 'undefined') return;
      destroyed = false;
      density = options.snowDensity || 'gentle';
      reducedMotion = checkReducedMotion();

      canvas = document.createElement('canvas');
      canvas.id = SNOW_CANVAS_ID;
      canvas.style.cssText = [
        'position: fixed',
        'inset: 0',
        'pointer-events: none',
        'z-index: 75',
        'opacity: 0',
        'transition: opacity 700ms ease',
      ].join(';');

      root.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resize();

      requestAnimationFrame(() => {
        if (canvas) canvas.style.opacity = '1';
      });

      resizeHandler = () => resize();
      window.addEventListener('resize', resizeHandler);

      lastTime = 0;
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      } else {
        renderFrame(0);
      }
    },

    update(options = {}) {
      const nextDensity = options.snowDensity || 'gentle';
      if (nextDensity !== density) {
        density = nextDensity;
        resize();
      }
    },

    pause() {
      paused = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },

    resume() {
      if (destroyed || !paused) return;
      paused = false;
      lastTime = 0;
      if (!reducedMotion && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    },

    destroy() {
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      if (canvas && canvas.parentNode) {
        canvas.remove();
      }
      canvas = null;
      ctx = null;
      flakes = [];
    },
  };
}
