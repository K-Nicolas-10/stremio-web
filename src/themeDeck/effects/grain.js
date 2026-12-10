/**
 * Tactile Surface Grain Overlay
 *
 * Adds a whisper-quiet, zero-CPU paper/film grain layer (opacity 0.024)
 * that softens large dark gradients and lends human materiality to surfaces.
 */

const GRAIN_ID = 'std-effect-grain';

const GRAIN_SVG_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

export function createGrainEffect() {
  let el = null;

  return {
    mount(root) {
      if (typeof document === 'undefined') return;
      el = document.createElement('div');
      el.id = GRAIN_ID;
      el.style.cssText = [
        'position: fixed',
        'inset: 0',
        'pointer-events: none',
        'z-index: 65',
        `background-image: ${GRAIN_SVG_URI}`,
        'background-repeat: repeat',
        'opacity: 0.026',
        'mix-blend-mode: overlay',
      ].join(';');
      root.appendChild(el);
    },
    update() {},
    pause() {},
    resume() {},
    destroy() {
      if (el && el.parentNode) el.remove();
      el = null;
    },
  };
}
