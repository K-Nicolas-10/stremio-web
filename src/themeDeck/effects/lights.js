/**
 * High-Definition Christmas Lights & Pine Garland Engine
 *
 * Renders a crisp, viewport-responsive SVG catenary pine garland across the
 * top edge of Stremio, adorned with hand-layered spruce needles, crimson
 * winterberries, antique brass sockets, and faceted C7 vintage filament glass
 * bulbs with warm incandescent halos and slow organic breathing.
 */

const LIGHTS_WRAPPER_ID = 'std-effect-lights';
const LIGHTS_STYLE_ID = 'std-effect-lights-style';

const BULB_PALETTE = [
  {
    name: 'amber',
    core: '#fff7de',
    mid: '#ffd178',
    edge: '#d67e22',
    glow: 'rgba(255, 198, 92, 0.65)',
  },
  {
    name: 'cranberry',
    core: '#ffe2dc',
    mid: '#ee5c4f',
    edge: '#9e2320',
    glow: 'rgba(232, 82, 71, 0.56)',
  },
  {
    name: 'spruce',
    core: '#e2fff0',
    mid: '#4cc483',
    edge: '#1d6c44',
    glow: 'rgba(72, 186, 124, 0.52)',
  },
  {
    name: 'honey',
    core: '#fff4d4',
    mid: '#f4ae44',
    edge: '#b56318',
    glow: 'rgba(244, 174, 68, 0.6)',
  },
  {
    name: 'ivory',
    core: '#ffffff',
    mid: '#fff0d0',
    edge: '#d6b47c',
    glow: 'rgba(255, 236, 198, 0.58)',
  },
];

function ensureLightsStyles() {
  if (typeof document === 'undefined' || document.getElementById(LIGHTS_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = LIGHTS_STYLE_ID;
  style.textContent = `
    #${LIGHTS_WRAPPER_ID} {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 46px;
      pointer-events: none;
      z-index: 82;
      overflow: visible;
      opacity: 0;
      transition: opacity 600ms ease;
    }

    #${LIGHTS_WRAPPER_ID}.std-lights-visible {
      opacity: 1;
    }

    #${LIGHTS_WRAPPER_ID}.std-lights-paused .std-bulb-glow,
    #${LIGHTS_WRAPPER_ID}.std-lights-paused .std-bulb-glass {
      animation-play-state: paused !important;
    }

    #${LIGHTS_WRAPPER_ID} .std-bulb-group {
      transform-box: fill-box;
      transform-origin: 50% 4px;
      pointer-events: auto;
      cursor: default;
      transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    #${LIGHTS_WRAPPER_ID} .std-bulb-group:hover {
      transform: rotate(9deg);
    }

    #${LIGHTS_WRAPPER_ID} .std-bulb-glow {
      animation: stdBulbBreathe var(--dur, 6s) ease-in-out var(--delay, 0s) infinite;
    }

    #${LIGHTS_WRAPPER_ID} .std-bulb-glass {
      animation: stdBulbFilament var(--dur, 6s) ease-in-out var(--delay, 0s) infinite;
    }

    @keyframes stdBulbBreathe {
      0%, 100% { opacity: 0.72; }
      50% { opacity: 1; }
    }

    @keyframes stdBulbFilament {
      0%, 100% { filter: brightness(0.92); }
      50% { filter: brightness(1.14); }
    }

    @media (prefers-reduced-motion: reduce) {
      #${LIGHTS_WRAPPER_ID} .std-bulb-glow,
      #${LIGHTS_WRAPPER_ID} .std-bulb-glass {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

function quadPoint(p0, p1, p2, t) {
  const mt = 1 - t;
  const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
  const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
  const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  return { x, y, angle };
}

function buildPineCluster(x, y, scale = 1) {
  const needles = [
    [-16, -2, -26],
    [-12, 3, -10],
    [-7, 7, 12],
    [-2, 9, 34],
    [4, 9, 58],
    [10, 6, 82],
    [15, 2, 108],
    [17, -3, 132],
  ];

  const strokes = needles
    .map(([dx, dy, rot], idx) => {
      const color = idx % 3 === 0 ? '#183827' : idx % 3 === 1 ? '#25523a' : '#316a4c';
      return `<path d="M 0 0 Q ${dx * 0.55} ${dy * 0.45 - 2} ${dx} ${dy}" stroke="${color}" stroke-width="2.1" stroke-linecap="round" fill="none" transform="rotate(${(rot * 0.08).toFixed(1)})"/>`;
    })
    .join('');

  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
      ${strokes}
      <circle cx="-3.5" cy="2.5" r="2.5" fill="#b82e2a"/>
      <circle cx="-4.2" cy="1.8" r="0.8" fill="#ffb8b0" opacity="0.75"/>
      <circle cx="2.6" cy="3.8" r="2.6" fill="#cf3c35"/>
      <circle cx="1.9" cy="3.0" r="0.85" fill="#ffc2ba" opacity="0.75"/>
      <circle cx="0.2" cy="-0.4" r="2.2" fill="#a82622"/>
      <circle cx="-0.4" cy="-1.0" r="0.7" fill="#ffb8b0" opacity="0.7"/>
    </g>
  `;
}

function buildGarlandSvg(viewportWidth) {
  const width = Math.max(640, viewportWidth || 1280);
  const swagCount = Math.max(3, Math.round(width / 270));
  const swagW = width / swagCount;
  const defs = [];
  const wireSegments = [];
  const pineClusters = [];
  const bulbs = [];

  BULB_PALETTE.forEach((b, idx) => {
    defs.push(`
      <radialGradient id="std-bulb-grad-${idx}" cx="45%" cy="38%" r="62%">
        <stop offset="0%" stop-color="${b.core}"/>
        <stop offset="48%" stop-color="${b.mid}"/>
        <stop offset="100%" stop-color="${b.edge}"/>
      </radialGradient>
      <radialGradient id="std-bulb-halo-${idx}" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stop-color="${b.glow}"/>
        <stop offset="45%" stop-color="${b.glow.replace(/[\d.]+\)$/, '0.18)')}"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
    `);
  });

  let bulbCounter = 0;

  for (let s = 0; s < swagCount; s++) {
    const x0 = s * swagW;
    const x2 = (s + 1) * swagW;
    const xMid = (x0 + x2) / 2;
    const p0 = { x: x0, y: 1 };
    const p1 = { x: xMid, y: 17 };
    const p2 = { x: x2, y: 1 };

    // Twisted dark evergreen cord + subtle highlighted braid
    wireSegments.push(
      `<path d="M ${p0.x.toFixed(1)} ${p0.y} Q ${p1.x.toFixed(1)} ${p1.y} ${p2.x.toFixed(1)} ${p2.y}" fill="none" stroke="#112219" stroke-width="2.6" stroke-linecap="round"/>`,
      `<path d="M ${p0.x.toFixed(1)} ${p0.y} Q ${p1.x.toFixed(1)} ${p1.y} ${p2.x.toFixed(1)} ${p2.y}" fill="none" stroke="#284d38" stroke-width="1.05" stroke-dasharray="5 4" stroke-linecap="round" opacity="0.85"/>`
    );

    // Pine & winterberry clusters at swag anchor joints
    if (s > 0) {
      pineClusters.push(buildPineCluster(x0, 3.5, 0.85));
    }
    pineClusters.push(buildPineCluster(xMid, 9.5, 0.6));

    // Place 4 vintage C7 bulbs per swag with natural gentle tilt
    const positions = [0.16, 0.39, 0.61, 0.84];
    for (const t of positions) {
      const pt = quadPoint(p0, p1, p2, t);
      const palIdx = bulbCounter % BULB_PALETTE.length;
      const tilt = Math.max(-16, Math.min(16, pt.angle * 0.4));
      const dur = (5.0 + ((bulbCounter * 1.37) % 3.4)).toFixed(2);
      const delay = (-((bulbCounter * 1.91) % 6.2)).toFixed(2);

      bulbs.push(`
        <g class="std-bulb-group" transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(0.76)" style="--dur:${dur}s;--delay:${delay}s;">
          <circle class="std-bulb-glow" cx="0" cy="18" r="24" fill="url(#std-bulb-halo-${palIdx})"/>
          <!-- Wire clip & antique brass collar -->
          <rect x="-2.8" y="-1.5" width="5.6" height="4.2" rx="1.2" fill="#183224" stroke="#2c573f" stroke-width="0.6"/>
          <rect x="-3.4" y="2.4" width="6.8" height="3.8" rx="1.1" fill="#8d6e42" stroke="#d1ad6c" stroke-width="0.55"/>
          <line x1="-2.4" y1="4.3" x2="2.4" y2="4.3" stroke="#533d1f" stroke-width="0.6"/>
          <!-- Faceted C7 vintage glass bulb -->
          <g class="std-bulb-glass">
            <path d="M -3.2 6.2 C -5.8 10.5 -5.4 17.2 -2.7 21.6 C -1.4 23.7 1.4 23.7 2.7 21.6 C 5.4 17.2 5.8 10.5 3.2 6.2 Z"
                  fill="url(#std-bulb-grad-${palIdx})"
                  stroke="rgba(255, 248, 232, 0.32)"
                  stroke-width="0.55"/>
            <!-- Internal glowing tungsten filament -->
            <path d="M -1.1 8.5 L -0.9 14.5 Q 0 16.5 0.9 14.5 L 1.1 8.5"
                  fill="none"
                  stroke="rgba(255, 253, 244, 0.72)"
                  stroke-width="0.7"
                  stroke-linecap="round"/>
            <!-- Specular glass highlight -->
            <path d="M -2.6 9.5 C -3.6 12.6 -3.3 15.8 -2.1 18.2"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.58)"
                  stroke-width="1.05"
                  stroke-linecap="round"/>
          </g>
        </g>
      `);

      bulbCounter++;
    }
  }

  return `
    <svg width="${width}" height="48" viewBox="0 0 ${width} 48" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">
      <defs>${defs.join('')}</defs>
      ${wireSegments.join('')}
      ${pineClusters.join('')}
      ${bulbs.join('')}
    </svg>
  `;
}

export function createLightsEffect() {
  let wrapper = null;
  let resizeTimer = null;
  let resizeHandler = null;

  function render() {
    if (!wrapper || typeof window === 'undefined') return;
    wrapper.innerHTML = buildGarlandSvg(window.innerWidth);
  }

  return {
    mount(root) {
      if (typeof document === 'undefined') return;
      ensureLightsStyles();

      wrapper = document.createElement('div');
      wrapper.id = LIGHTS_WRAPPER_ID;
      root.appendChild(wrapper);
      render();

      requestAnimationFrame(() => {
        if (wrapper) wrapper.classList.add('std-lights-visible');
      });

      resizeHandler = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(render, 180);
      };
      window.addEventListener('resize', resizeHandler);
    },

    update() {
      // No dynamic props yet; responds to viewport resize automatically
    },

    pause() {
      if (wrapper) wrapper.classList.add('std-lights-paused');
    },

    resume() {
      if (wrapper) wrapper.classList.remove('std-lights-paused');
    },

    destroy() {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      if (wrapper && wrapper.parentNode) wrapper.remove();
      wrapper = null;
    },
  };
}
