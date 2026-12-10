/**
 * High-Definition Living Stone Hearth & Procedural 60fps Fireplace Engine
 *
 * Combines a richly illustrated, multi-layered vector stone fireplace
 * (hand-laid fieldstones with firelit bevels, carved oak mantel with woodgrain,
 * draped evergreen pine & holly berries, flickering brass candlesticks,
 * knitted holiday stocking, wrought-iron grate, and glowing split oak logs)
 * with a real-time procedural HTML5 Canvas flame & rising ember simulation.
 *
 * Supports three cozy display modes (clickable directly on the hearth or
 * configured inside Themes Studio):
 *   - 'full'    : Complete stone hearth & mantel vignette
 *   - 'compact' : Compact glowing oak log & flame aperture
 *   - 'glow'    : Pure ambient breathing hearthlight wash
 */

const HEARTH_ROOT_ID = 'std-effect-hearth';
const HEARTH_STYLE_ID = 'std-effect-hearth-style';

function ensureHearthStyles() {
  if (typeof document === 'undefined' || document.getElementById(HEARTH_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = HEARTH_STYLE_ID;
  style.textContent = `
    #${HEARTH_ROOT_ID} {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 70;
    }

    #${HEARTH_ROOT_ID} .std-hearth-room-glow {
      position: fixed;
      right: -120px;
      bottom: -120px;
      width: 560px;
      height: 440px;
      border-radius: 50%;
      background:
        radial-gradient(circle at 60% 62%,
          rgba(255, 162, 66, 0.28) 0%,
          rgba(226, 98, 42, 0.14) 34%,
          rgba(166, 48, 28, 0.05) 60%,
          transparent 76%);
      pointer-events: none;
      will-change: opacity, transform;
      transition: opacity 500ms ease;
    }

    #${HEARTH_ROOT_ID} .std-hearth-widget {
      position: fixed;
      right: 22px;
      bottom: 16px;
      width: 262px;
      height: 204px;
      pointer-events: auto;
      cursor: pointer;
      border-radius: 16px;
      filter: drop-shadow(0 20px 38px rgba(4, 2, 1, 0.78)) drop-shadow(0 0 26px rgba(232, 114, 38, 0.16));
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease, width 280ms ease, height 280ms ease;
      user-select: none;
    }

    body.std-themes-view-open #${HEARTH_ROOT_ID} .std-hearth-widget[data-mode="full"] {
      transform: scale(0.76);
      transform-origin: bottom right;
      opacity: 0.92;
    }

    body.std-themes-view-open #${HEARTH_ROOT_ID} .std-hearth-widget[data-mode="full"]:hover {
      transform: scale(0.8);
      opacity: 1;
    }

    #${HEARTH_ROOT_ID} .std-hearth-widget:hover {
      transform: translateY(-2px);
    }

    #${HEARTH_ROOT_ID} .std-hearth-widget[data-mode="compact"] {
      width: 158px;
      height: 102px;
    }

    #${HEARTH_ROOT_ID} .std-hearth-widget[data-mode="glow"] {
      width: 50px;
      height: 50px;
      border-radius: 999px;
      background: rgba(34, 22, 16, 0.78);
      border: 1px solid rgba(238, 196, 136, 0.24);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45), 0 0 22px rgba(242, 146, 52, 0.25);
    }

    #${HEARTH_ROOT_ID} .std-hearth-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    #${HEARTH_ROOT_ID} .std-hearth-fire-canvas {
      position: absolute;
      left: 59px;
      top: 86px;
      width: 144px;
      height: 99px;
      pointer-events: none;
      mix-blend-mode: screen;
    }

    #${HEARTH_ROOT_ID} .std-hearth-widget[data-mode="compact"] .std-hearth-fire-canvas {
      left: 16px;
      top: 10px;
      width: 126px;
      height: 82px;
    }

    #${HEARTH_ROOT_ID} .std-hearth-hint {
      position: absolute;
      top: -26px;
      right: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-family: var(--std-font-sans, sans-serif);
      font-size: 11px;
      font-weight: 500;
      color: #f6efe4;
      background: rgba(24, 17, 13, 0.88);
      border: 1px solid rgba(238, 196, 136, 0.22);
      white-space: nowrap;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 180ms ease, transform 180ms ease;
      pointer-events: none;
    }

    #${HEARTH_ROOT_ID} .std-hearth-widget:hover .std-hearth-hint {
      opacity: 1;
      transform: translateY(0);
    }

    #${HEARTH_ROOT_ID} .std-candle-flame {
      transform-box: fill-box;
      transform-origin: 50% 90%;
      animation: stdCandleFlicker 2.8s ease-in-out infinite;
    }

    #${HEARTH_ROOT_ID} .std-candle-flame.alt {
      animation-duration: 3.4s;
      animation-delay: -1.1s;
    }

    @keyframes stdCandleFlicker {
      0%, 100% { transform: scaleY(1) skewX(-2deg); opacity: 0.92; }
      35% { transform: scaleY(1.1) skewX(3deg); opacity: 1; }
      70% { transform: scaleY(0.94) skewX(-1deg); opacity: 0.88; }
    }

    @media only screen and (max-width: 780px) {
      #${HEARTH_ROOT_ID} .std-hearth-widget[data-mode="full"] {
        transform: scale(0.8);
        transform-origin: bottom right;
      }
    }
  `;
  document.head.appendChild(style);
}

function buildFullHearthSvg() {
  return `
    <svg class="std-hearth-svg" viewBox="0 0 276 214" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <!-- Stone masonry gradients -->
        <linearGradient id="std-stone-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5d5047"/>
          <stop offset="55%" stop-color="#433832"/>
          <stop offset="100%" stop-color="#2b221e"/>
        </linearGradient>
        <linearGradient id="std-stone-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#52463f"/>
          <stop offset="100%" stop-color="#2e2520"/>
        </linearGradient>
        <linearGradient id="std-stone-warm" x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stop-color="#7c573c"/>
          <stop offset="45%" stop-color="#4e3d33"/>
          <stop offset="100%" stop-color="#2c231e"/>
        </linearGradient>
        <linearGradient id="std-stone-warm-r" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stop-color="#7c573c"/>
          <stop offset="45%" stop-color="#4e3d33"/>
          <stop offset="100%" stop-color="#2c231e"/>
        </linearGradient>
        <!-- Carved Walnut Mantel -->
        <linearGradient id="std-wood-mantel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#694630"/>
          <stop offset="32%" stop-color="#4f3221"/>
          <stop offset="82%" stop-color="#331f14"/>
          <stop offset="100%" stop-color="#21130b"/>
        </linearGradient>
        <linearGradient id="std-hearth-slab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5b4d44"/>
          <stop offset="40%" stop-color="#3c312b"/>
          <stop offset="100%" stop-color="#221b17"/>
        </linearGradient>
        <!-- Firebox interior firebrick glow -->
        <radialGradient id="std-firebox-bg" cx="50%" cy="84%" r="70%">
          <stop offset="0%" stop-color="#6b2912"/>
          <stop offset="42%" stop-color="#38160c"/>
          <stop offset="82%" stop-color="#190b07"/>
          <stop offset="100%" stop-color="#0f0705"/>
        </radialGradient>
        <!-- Charred oak logs -->
        <linearGradient id="std-log-bark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4c3122"/>
          <stop offset="52%" stop-color="#2b1911"/>
          <stop offset="100%" stop-color="#170c08"/>
        </linearGradient>
        <!-- Brass candlestick & stocking -->
        <linearGradient id="std-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#916c34"/>
          <stop offset="45%" stop-color="#e8c37c"/>
          <stop offset="100%" stop-color="#7c5928"/>
        </linearGradient>
        <linearGradient id="std-stocking-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c4423b"/>
          <stop offset="65%" stop-color="#942824"/>
          <stop offset="100%" stop-color="#651916"/>
        </linearGradient>
        <radialGradient id="std-candle-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(255, 224, 148, 0.75)"/>
          <stop offset="55%" stop-color="rgba(244, 154, 58, 0.22)"/>
          <stop offset="100%" stop-color="rgba(244, 154, 58, 0)"/>
        </radialGradient>
      </defs>

      <!-- Chimney Back & Mortar Base -->
      <rect x="20" y="64" width="236" height="136" rx="8" fill="#1e1714" stroke="#3c3029" stroke-width="1"/>

      <!-- Left Fieldstone Pillar (sculpted individual blocks with firelit inner edge) -->
      <rect x="24" y="72" width="44" height="22" rx="4" fill="url(#std-stone-a)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="24" y="96" width="32" height="24" rx="4" fill="url(#std-stone-b)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="58" y="96" width="14" height="24" rx="3" fill="url(#std-stone-warm)" stroke="#18120f" stroke-width="1.4"/>
      <rect x="24" y="122" width="48" height="24" rx="4" fill="url(#std-stone-warm)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="24" y="148" width="34" height="22" rx="4" fill="url(#std-stone-a)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="60" y="148" width="12" height="22" rx="3" fill="url(#std-stone-warm)" stroke="#18120f" stroke-width="1.4"/>
      <rect x="24" y="172" width="48" height="24" rx="4" fill="url(#std-stone-warm)" stroke="#18120f" stroke-width="1.5"/>

      <!-- Right Fieldstone Pillar -->
      <rect x="208" y="72" width="44" height="22" rx="4" fill="url(#std-stone-a)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="204" y="96" width="14" height="24" rx="3" fill="url(#std-stone-warm-r)" stroke="#18120f" stroke-width="1.4"/>
      <rect x="220" y="96" width="32" height="24" rx="4" fill="url(#std-stone-b)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="204" y="122" width="48" height="24" rx="4" fill="url(#std-stone-warm-r)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="204" y="148" width="12" height="22" rx="3" fill="url(#std-stone-warm-r)" stroke="#18120f" stroke-width="1.4"/>
      <rect x="218" y="148" width="34" height="22" rx="4" fill="url(#std-stone-a)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="204" y="172" width="48" height="24" rx="4" fill="url(#std-stone-warm-r)" stroke="#18120f" stroke-width="1.5"/>

      <!-- Arch Keystone & Lintel Stones above Firebox -->
      <rect x="70" y="72" width="38" height="20" rx="3.5" fill="url(#std-stone-b)" stroke="#18120f" stroke-width="1.4"/>
      <rect x="110" y="70" width="56" height="22" rx="4" fill="url(#std-stone-a)" stroke="#18120f" stroke-width="1.5"/>
      <rect x="168" y="72" width="38" height="20" rx="3.5" fill="url(#std-stone-b)" stroke="#18120f" stroke-width="1.4"/>

      <!-- Arched Firebox Opening -->
      <path d="M 74 196 L 74 120 Q 74 92 138 92 Q 202 92 202 120 L 202 196 Z"
            fill="url(#std-firebox-bg)"
            stroke="#2a1c14"
            stroke-width="2.5"/>

      <!-- Subtle Interior Firebrick Lines -->
      <g stroke="rgba(255, 160, 88, 0.08)" stroke-width="1">
        <line x1="80" y1="120" x2="196" y2="120"/>
        <line x1="78" y1="136" x2="198" y2="136"/>
        <line x1="78" y1="152" x2="198" y2="152"/>
        <line x1="78" y1="168" x2="198" y2="168"/>
        <line x1="108" y1="120" x2="108" y2="136"/>
        <line x1="146" y1="120" x2="146" y2="136"/>
        <line x1="126" y1="136" x2="126" y2="152"/>
        <line x1="168" y1="136" x2="168" y2="152"/>
      </g>

      <!-- Glowing Coal Bed beneath Logs -->
      <ellipse cx="138" cy="188" rx="46" ry="8.5" fill="#7a240e"/>
      <ellipse cx="138" cy="188" rx="34" ry="5.5" fill="#d9531e" opacity="0.88"/>
      <ellipse cx="138" cy="188" rx="20" ry="3.2" fill="#ffb84d" opacity="0.85"/>

      <!-- Split Oak & Birch Firewood Logs -->
      <g>
        <!-- Back log -->
        <rect x="96" y="167" width="84" height="14" rx="7" transform="rotate(-7 138 174)" fill="url(#std-log-bark)" stroke="#140905" stroke-width="1"/>
        <!-- Glowing ember fissure on back log -->
        <path d="M 114 174 Q 134 171 156 173" stroke="#ff9e38" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.78"/>
        <!-- Front-right crossed log -->
        <rect x="102" y="170" width="76" height="13.5" rx="6.5" transform="rotate(10 140 177)" fill="url(#std-log-bark)" stroke="#120805" stroke-width="1"/>
        <ellipse cx="177" cy="183" rx="4.2" ry="6.2" transform="rotate(10 177 183)" fill="#6a4830" stroke="#2c190e" stroke-width="0.9"/>
        <!-- Front-left log -->
        <rect x="92" y="174" width="66" height="12.5" rx="6" transform="rotate(-11 125 180)" fill="url(#std-log-bark)" stroke="#120805" stroke-width="1"/>
        <ellipse cx="94" cy="186" rx="4" ry="5.8" transform="rotate(-11 94 186)" fill="#5e3e29" stroke="#28160d" stroke-width="0.9"/>
        <path d="M 118 182 Q 135 178 151 182" stroke="#ff8224" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.85"/>
      </g>

      <!-- Wrought-Iron Grate -->
      <g stroke="#1b1614" stroke-width="2.4" stroke-linecap="round">
        <line x1="88" y1="186" x2="188" y2="186"/>
        <line x1="94" y1="186" x2="92" y2="195"/>
        <line x1="182" y1="186" x2="184" y2="195"/>
        <line x1="112" y1="176" x2="112" y2="188"/>
        <line x1="138" y1="175" x2="138" y2="188"/>
        <line x1="164" y1="176" x2="164" y2="188"/>
      </g>

      <!-- Heavy Stone Hearth Base Slab -->
      <rect x="10" y="195" width="256" height="15" rx="4.5" fill="url(#std-hearth-slab)" stroke="#15100d" stroke-width="1.4"/>
      <line x1="16" y1="197.2" x2="260" y2="197.2" stroke="rgba(255, 206, 148, 0.24)" stroke-width="1"/>

      <!-- Carved Oak Mantel Shelf & Corbels -->
      <path d="M 30 68 L 44 68 L 40 80 L 30 76 Z" fill="#2e1c12"/>
      <path d="M 246 68 L 232 68 L 236 80 L 246 76 Z" fill="#2e1c12"/>
      <rect x="12" y="50" width="252" height="20" rx="4" fill="url(#std-wood-mantel)" stroke="#190e08" stroke-width="1.3"/>
      <!-- Woodgrain highlights -->
      <path d="M 22 55.5 Q 96 54 174 56 T 254 55" stroke="rgba(255, 214, 170, 0.14)" stroke-width="1" fill="none"/>
      <path d="M 28 63 Q 112 64.5 190 62 T 248 63.5" stroke="rgba(16, 8, 4, 0.36)" stroke-width="1" fill="none"/>

      <!-- Evergreen Pine Garland & Holly Berries along the Mantel -->
      <g>
        <path d="M 36 66 Q 92 78 138 69 Q 184 78 238 66" fill="none" stroke="#183827" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M 38 65 Q 92 76 138 68 Q 184 76 236 65" fill="none" stroke="#28583e" stroke-width="3.6" stroke-dasharray="6 4" stroke-linecap="round"/>
        <path d="M 44 64 Q 94 74 138 66 Q 182 74 230 64" fill="none" stroke="#367452" stroke-width="1.6" stroke-dasharray="3 5" stroke-linecap="round"/>
        <!-- Crimson holly berries along garland -->
        <circle cx="72" cy="70" r="2.6" fill="#c93932"/>
        <circle cx="77" cy="72" r="2.3" fill="#a82621"/>
        <circle cx="136" cy="68" r="2.7" fill="#d4423a"/>
        <circle cx="141" cy="69.5" r="2.2" fill="#a82621"/>
        <circle cx="198" cy="71" r="2.6" fill="#c93932"/>
        <circle cx="203" cy="69.5" r="2.1" fill="#a82621"/>
        <!-- Tiny warm golden mantel fairy dots -->
        <circle cx="56" cy="68" r="1.9" fill="#ffe29c"/>
        <circle cx="104" cy="73" r="1.9" fill="#ffd27a"/>
        <circle cx="168" cy="73" r="1.9" fill="#ffe29c"/>
        <circle cx="218" cy="69" r="1.9" fill="#ffd27a"/>
      </g>

      <!-- Antique Brass Candlesticks & Flickering Taper Candles on Left Mantel -->
      <g>
        <!-- Tall candle halo -->
        <circle cx="48" cy="18" r="16" fill="url(#std-candle-halo)"/>
        <!-- Tall brass holder -->
        <rect x="43" y="45" width="10" height="5" rx="1.5" fill="url(#std-brass)"/>
        <rect x="46.5" y="37" width="3" height="9" fill="url(#std-brass)"/>
        <rect x="44.5" y="35" width="7" height="2.6" rx="1" fill="url(#std-brass)"/>
        <!-- Cream wax taper -->
        <rect x="45.6" y="21" width="4.8" height="14.5" rx="1.2" fill="#f6ecdc" stroke="#d9c6ab" stroke-width="0.5"/>
        <!-- Flickering flame -->
        <path class="std-candle-flame" d="M 48 13 C 50.6 16.5 50.4 20.2 48 21.2 C 45.6 20.2 45.4 16.5 48 13 Z" fill="#ffbe55"/>
        <path class="std-candle-flame" d="M 48 15.8 C 49.3 17.8 49.2 19.8 48 20.4 C 46.8 19.8 46.7 17.8 48 15.8 Z" fill="#fff8de"/>

        <!-- Short companion candle -->
        <circle cx="66" cy="26" r="13" fill="url(#std-candle-halo)"/>
        <rect x="61.5" y="45.5" width="9" height="4.5" rx="1.5" fill="url(#std-brass)"/>
        <rect x="64.8" y="40" width="2.4" height="6" fill="url(#std-brass)"/>
        <rect x="63.4" y="29" width="5.2" height="11.5" rx="1.2" fill="#f2e4ce" stroke="#d3bea0" stroke-width="0.5"/>
        <path class="std-candle-flame alt" d="M 66 22.5 C 68.2 25.4 68 28.4 66 29.2 C 64 28.4 63.8 25.4 66 22.5 Z" fill="#ffbe55"/>
        <path class="std-candle-flame alt" d="M 66 24.8 C 67 26.4 66.9 28 66 28.5 C 65.1 28 65 26.4 66 24.8 Z" fill="#fff8de"/>
      </g>

      <!-- Small Framed Holiday Ornament / Pine Cone on Right Mantel -->
      <g transform="translate(184, 34)">
        <ellipse cx="0" cy="11" rx="7" ry="6" fill="#4f3320" stroke="#2a190f" stroke-width="0.8"/>
        <path d="M -5 9 L 5 9 M -6 12 L 6 12 M -4 15 L 4 15" stroke="#7d5638" stroke-width="1" stroke-linecap="round"/>
      </g>

      <!-- Knitted Cranberry & Cream Holiday Stocking Hanging on Right -->
      <g transform="translate(221, 66) rotate(4)">
        <!-- Brass hook -->
        <path d="M 7 -4 L 7 2" stroke="#d4af68" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Stocking leg & toe -->
        <path d="M 0 8 L 15 8 L 15 30 C 15 38 11 42 5 43 L -4 45 C -10 46 -13 40 -10 35 C -7 31 -1 30 0 26 Z"
              fill="url(#std-stocking-red)"
              stroke="#4d1210"
              stroke-width="1"/>
        <!-- Knit Nordic band -->
        <path d="M 0.5 18 L 14.5 18 M 0.5 22 L 14.5 22" stroke="#f2e6d3" stroke-width="1.3" stroke-dasharray="2.4 2.2"/>
        <!-- Cream cuff -->
        <rect x="-2" y="1" width="19" height="8.5" rx="3" fill="#f3eadb" stroke="#ccbba2" stroke-width="0.9"/>
        <!-- Heel & toe patch -->
        <path d="M -8 36 C -5 33 -2 34 -1 38 C -1 41 -4 44 -7 44 C -10 43 -11 39 -8 36 Z" fill="#f3eadb" opacity="0.88"/>
      </g>
    </svg>
  `;
}

function buildCompactHearthSvg() {
  return `
    <svg class="std-hearth-svg" viewBox="0 0 158 102" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="std-compact-bg" cx="50%" cy="84%" r="72%">
          <stop offset="0%" stop-color="#6e2a12"/>
          <stop offset="48%" stop-color="#31130a"/>
          <stop offset="100%" stop-color="#140906"/>
        </radialGradient>
        <linearGradient id="std-compact-frame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#534238"/>
          <stop offset="100%" stop-color="#271d18"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="154" height="98" rx="16" fill="url(#std-compact-frame)" stroke="rgba(238,196,136,0.22)" stroke-width="1.4"/>
      <path d="M 14 90 L 14 34 Q 14 12 79 12 Q 144 12 144 34 L 144 90 Z" fill="url(#std-compact-bg)" stroke="#1b110c" stroke-width="2"/>
      <ellipse cx="79" cy="84" rx="44" ry="7" fill="#c94b1a" opacity="0.85"/>
      <rect x="38" y="72" width="80" height="11" rx="5.5" transform="rotate(-7 78 77)" fill="#2d1a11"/>
      <rect x="44" y="74" width="72" height="11" rx="5.5" transform="rotate(9 80 79)" fill="#22120b"/>
      <path d="M 55 79 Q 79 75 103 79" stroke="#ff9c38" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.85"/>
    </svg>
  `;
}

const GLOW_ICON_SVG = `
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2.5C12 2.5 17.5 7.6 17.5 13.2C17.5 16.8 15 19.8 12 20.5C9 19.8 6.5 16.8 6.5 13.2C6.5 10.6 7.8 8.3 9.2 6.8C9.2 8.7 10.3 9.8 10.3 9.8C10.3 9.8 10 6.2 12 2.5Z" fill="#f2a246" stroke="#ffd995" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 11.4C12 11.4 14.4 13.6 14.4 16C14.4 17.6 13.3 18.8 12 19.2C10.7 18.8 9.6 17.6 9.6 16C9.6 14.4 10.7 12.7 12 11.4Z" fill="#fff1c4"/>
  </svg>
`;

const NEXT_MODE = {
  full: 'compact',
  compact: 'glow',
  glow: 'full',
};

const MODE_LABEL = {
  full: 'Click for compact embers',
  compact: 'Click for glow only',
  glow: 'Click to open fireplace',
};

export function createFireplaceEffect() {
  let rootEl = null;
  let glowEl = null;
  let widgetEl = null;
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let paused = false;
  let destroyed = false;
  let mode = 'full';
  let onModeChange = null;
  let lastTime = 0;
  let elapsed = 0;
  let embers = [];
  let reducedMotion = false;

  function checkReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function initEmbers() {
    embers = [];
    for (let i = 0; i < 16; i++) {
      embers.push(spawnEmber(true));
    }
  }

  function spawnEmber(initial = false) {
    return {
      x: 0.3 + Math.random() * 0.4,
      y: initial ? 0.35 + Math.random() * 0.52 : 0.8 + Math.random() * 0.12,
      vx: (Math.random() - 0.5) * 0.08,
      vy: -(0.12 + Math.random() * 0.22),
      size: 0.9 + Math.random() * 1.45,
      life: initial ? Math.random() : 0,
      maxLife: 1.4 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function drawFlameTongue(w, h, cx, baseY, width, height, sway, innerColor, outerColor) {
    const grad = ctx.createRadialGradient(
      cx + sway * 0.35,
      baseY - height * 0.28,
      width * 0.06,
      cx + sway * 0.5,
      baseY - height * 0.48,
      height * 0.95
    );
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.55, outerColor);
    grad.addColorStop(1, 'rgba(180, 38, 12, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.5, baseY);
    ctx.bezierCurveTo(
      cx - width * 0.62,
      baseY - height * 0.34,
      cx - width * 0.18 + sway * 0.6,
      baseY - height * 0.72,
      cx + sway,
      baseY - height
    );
    ctx.bezierCurveTo(
      cx + width * 0.22 + sway * 0.55,
      baseY - height * 0.7,
      cx + width * 0.62,
      baseY - height * 0.32,
      cx + width * 0.5,
      baseY
    );
    ctx.closePath();
    ctx.fill();
  }

  function renderFire(dt) {
    elapsed += dt;
    // Natural multi-harmonic hearth pulse (never harsh strobe)
    const warmthPulse =
      0.86 +
      Math.sin(elapsed * 2.1) * 0.06 +
      Math.sin(elapsed * 4.7 + 1.2) * 0.045 +
      Math.sin(elapsed * 8.3) * 0.025;

    if (glowEl) {
      glowEl.style.opacity = String(Math.min(1, warmthPulse * (mode === 'glow' ? 0.95 : 1.0)));
      glowEl.style.transform = `scale(${(0.97 + warmthPulse * 0.04).toFixed(3)})`;
    }

    if (!ctx || !canvas || mode === 'glow') return;

    const w = canvas.clientWidth || 152;
    const h = canvas.clientHeight || 104;
    ctx.clearRect(0, 0, w, h);

    // Warm radiant firebox bloom
    const bloom = ctx.createRadialGradient(w * 0.5, h * 0.84, 4, w * 0.5, h * 0.78, w * 0.56);
    bloom.addColorStop(0, `rgba(255, 168, 64, ${(0.52 * warmthPulse).toFixed(3)})`);
    bloom.addColorStop(0.55, `rgba(220, 84, 28, ${(0.24 * warmthPulse).toFixed(3)})`);
    bloom.addColorStop(1, 'rgba(120, 26, 8, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);

    const baseY = h * 0.87;

    // 7 layered organic flame tongues (soft outer licking wisps -> bright golden cream heart)
    const tongues = [
      {
        cx: w * 0.3,
        bw: w * 0.22,
        bh: h * (0.36 + Math.sin(elapsed * 3.4 + 0.8) * 0.07),
        sway: -4 + Math.sin(elapsed * 2.5 + 0.4) * 6,
        inner: 'rgba(244, 122, 36, 0.65)',
        outer: 'rgba(186, 44, 16, 0.34)',
      },
      {
        cx: w * 0.7,
        bw: w * 0.22,
        bh: h * (0.35 + Math.sin(elapsed * 3.8 + 2.1) * 0.06),
        sway: 4 + Math.sin(elapsed * 2.8 + 2.6) * 6,
        inner: 'rgba(244, 128, 40, 0.65)',
        outer: 'rgba(186, 44, 16, 0.34)',
      },
      {
        cx: w * 0.39,
        bw: w * 0.26,
        bh: h * (0.48 + Math.sin(elapsed * 3.1 + 0.5) * 0.08),
        sway: Math.sin(elapsed * 2.6 + 1.1) * 7.5,
        inner: 'rgba(255, 152, 50, 0.78)',
        outer: 'rgba(212, 62, 22, 0.44)',
      },
      {
        cx: w * 0.61,
        bw: w * 0.25,
        bh: h * (0.46 + Math.sin(elapsed * 3.5 + 2.4) * 0.07),
        sway: Math.sin(elapsed * 2.9 + 3.2) * 7.5,
        inner: 'rgba(255, 158, 54, 0.78)',
        outer: 'rgba(212, 62, 22, 0.44)',
      },
      {
        cx: w * 0.5,
        bw: w * 0.35,
        bh: h * (0.64 + Math.sin(elapsed * 2.8) * 0.08 + Math.sin(elapsed * 6.1) * 0.03),
        sway: Math.sin(elapsed * 2.2) * 9,
        inner: 'rgba(255, 204, 92, 0.9)',
        outer: 'rgba(234, 94, 28, 0.56)',
      },
      {
        cx: w * 0.44,
        bw: w * 0.2,
        bh: h * (0.41 + Math.sin(elapsed * 4.3 + 1.8) * 0.06),
        sway: Math.sin(elapsed * 3.8 + 0.4) * 5.5,
        inner: 'rgba(255, 236, 154, 0.92)',
        outer: 'rgba(250, 154, 46, 0.5)',
      },
      {
        cx: w * 0.54,
        bw: w * 0.18,
        bh: h * (0.38 + Math.sin(elapsed * 4.8 + 3.1) * 0.05),
        sway: Math.sin(elapsed * 4.1 + 2.1) * 5,
        inner: 'rgba(255, 246, 202, 0.94)',
        outer: 'rgba(255, 178, 66, 0.48)',
      },
    ];

    for (const t of tongues) {
      drawFlameTongue(w, h, t.cx, baseY, t.bw, t.bh, t.sway, t.inner, t.outer);
    }

    // Drifting golden embers rising gently above the flames
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      if (dt > 0) {
        e.life += dt;
        e.y += e.vy * dt;
        e.x += (e.vx + Math.sin(elapsed * 2.2 + e.phase) * 0.045) * dt;
        if (e.life >= e.maxLife || e.y < 0.04) {
          embers[i] = spawnEmber(false);
          continue;
        }
      }
      const progress = e.life / e.maxLife;
      const alpha = Math.sin(progress * Math.PI) * 0.85;
      if (alpha <= 0.02) continue;

      const ex = e.x * w;
      const ey = e.y * h;
      const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, e.size * 2.2);
      eg.addColorStop(0, `rgba(255, 242, 186, ${alpha.toFixed(3)})`);
      eg.addColorStop(0.5, `rgba(255, 148, 46, ${(alpha * 0.6).toFixed(3)})`);
      eg.addColorStop(1, 'rgba(255, 100, 20, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, e.size * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function setupCanvasSize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = mode === 'compact' ? 126 : 152;
    const h = mode === 'compact' ? 82 : 104;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderWidgetShell() {
    if (!widgetEl) return;
    widgetEl.setAttribute('data-mode', mode);
    widgetEl.setAttribute('title', MODE_LABEL[mode]);

    if (mode === 'glow') {
      widgetEl.innerHTML = `
        <span class="std-hearth-hint">${MODE_LABEL[mode]}</span>
        ${GLOW_ICON_SVG}
      `;
      canvas = null;
      ctx = null;
      return;
    }

    widgetEl.innerHTML = `
      <span class="std-hearth-hint">${MODE_LABEL[mode]}</span>
      ${mode === 'compact' ? buildCompactHearthSvg() : buildFullHearthSvg()}
      <canvas class="std-hearth-fire-canvas"></canvas>
    `;
    canvas = widgetEl.querySelector('.std-hearth-fire-canvas');
    setupCanvasSize();
    if (reducedMotion) {
      renderFire(0);
    }
  }

  function loop(now) {
    if (destroyed || paused || reducedMotion) {
      rafId = null;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    renderFire(dt);
    rafId = requestAnimationFrame(loop);
  }

  return {
    mount(root, options = {}) {
      if (typeof document === 'undefined') return;
      destroyed = false;
      mode = options.hearthMode || 'full';
      onModeChange = options.onHearthModeChange || null;
      reducedMotion = checkReducedMotion();

      ensureHearthStyles();
      initEmbers();

      rootEl = document.createElement('div');
      rootEl.id = HEARTH_ROOT_ID;

      glowEl = document.createElement('div');
      glowEl.className = 'std-hearth-room-glow';

      widgetEl = document.createElement('div');
      widgetEl.className = 'std-hearth-widget';
      widgetEl.setAttribute('role', 'button');
      widgetEl.setAttribute('tabindex', '0');
      widgetEl.setAttribute('aria-label', 'Cozy fireplace — click to cycle display size');

      const cycleMode = (e) => {
        e.stopPropagation();
        const next = NEXT_MODE[mode] || 'full';
        mode = next;
        renderWidgetShell();
        if (onModeChange) onModeChange(next);
      };

      widgetEl.addEventListener('click', cycleMode);
      widgetEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cycleMode(e);
        }
      });

      rootEl.appendChild(glowEl);
      rootEl.appendChild(widgetEl);
      root.appendChild(rootEl);

      renderWidgetShell();
      lastTime = 0;
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      } else {
        renderFire(0);
      }
    },

    update(options = {}) {
      onModeChange = options.onHearthModeChange || onModeChange;
      const nextMode = options.hearthMode || 'full';
      if (nextMode !== mode) {
        mode = nextMode;
        renderWidgetShell();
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
      if (rootEl && rootEl.parentNode) rootEl.remove();
      rootEl = null;
      glowEl = null;
      widgetEl = null;
      canvas = null;
      ctx = null;
    },
  };
}
