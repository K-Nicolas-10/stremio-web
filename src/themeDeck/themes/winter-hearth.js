/**
 * Signature Theme #2 — Winter Hearth
 *
 * A warm, deeply human Christmas cinema theme inspired by the highest-rated
 * evening holiday aesthetics: deep walnut & midnight-spruce surfaces, candlelit
 * brass-gold & mulled cranberry accents, storybook Fraunces serif headings,
 * high-definition catenary C7 filament lights, a living stone fireplace hearth,
 * and slow, sparse, clump-free snowfall.
 */

export const WINTER_HEARTH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

:root {
  /* Native Stremio Web Design Tokens */
  --background-color-primary: #140f0c;
  --background-color-secondary: #1e1612;
  --foreground-color-primary: #f6efe4;
  --foreground-color-secondary: #b9a692;
  --player-foreground-color: rgba(246, 239, 228, 0.95);
  --accent-color: #e6a856;
  --accent-background-color: #e6a856;
  --action-color: #c4473f;
  --action-background-color: #c4473f;
  --notice-color: #f0be67;
  --warning-color: #e49442;
  --danger-color: #c4473f;
  --surface-background-color: rgba(246, 226, 198, 0.06);
  --modal-background-color: #211813;
  --border-radius: 0.85rem;
  --outer-glow: 0 18px 46px rgba(10, 4, 2, 0.56);

  /* Universal Theme Deck Extension Tokens */
  --std-font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --std-font-display: 'Fraunces', Georgia, 'Times New Roman', serif;
  --std-studio-bg:
    radial-gradient(ellipse 68% 58% at 90% 98%, rgba(235, 134, 52, 0.14), rgba(182, 66, 36, 0.055) 45%, transparent 74%),
    radial-gradient(ellipse 56% 44% at 8% 0%, rgba(36, 76, 58, 0.2), transparent 64%),
    radial-gradient(ellipse 52% 38% at 54% -6%, rgba(196, 71, 63, 0.075), transparent 62%),
    #140f0c;
  --std-surface-elevated: rgba(35, 26, 21, 0.86);
  --std-surface-glass: rgba(26, 19, 15, 0.84);
  --std-border-subtle: rgba(238, 196, 136, 0.11);
  --std-shadow-sm:
    0 2px 6px rgba(8, 4, 2, 0.34),
    0 8px 20px rgba(8, 4, 2, 0.28);
  --std-shadow-md:
    0 4px 10px rgba(8, 4, 2, 0.38),
    0 18px 38px rgba(8, 4, 2, 0.48),
    0 0 28px rgba(230, 168, 86, 0.08);
  --std-shadow-lg:
    0 6px 16px rgba(8, 4, 2, 0.44),
    0 28px 64px rgba(8, 4, 2, 0.62);
  --std-backdrop-blur: blur(22px) saturate(135%);
}

html,
body {
  background: var(--std-studio-bg) !important;
  color: var(--foreground-color-primary) !important;
  font-family: var(--std-font-sans) !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body,
button,
input,
textarea,
select {
  font-family: var(--std-font-sans) !important;
}

/* Main viewport container */
[class*="main-nav-bars-container"],
[class*="nav-content-container"],
[class*="board-container"],
[class*="discover-container"],
[class*="library-container"],
[class*="addons-container"],
[class*="settings-container"] {
  background-color: transparent !important;
}

/* Top Horizontal Navigation Bar — Smoked Cedar with Subtle Candlelight Border */
[class*="horizontal-nav-bar-container"] {
  padding-top: 0.65rem !important;
  background:
    linear-gradient(180deg, rgba(22, 34, 26, 0.72) 0%, rgba(26, 19, 15, 0.84) 100%) !important;
  backdrop-filter: var(--std-backdrop-blur) !important;
  -webkit-backdrop-filter: var(--std-backdrop-blur) !important;
  border-bottom: 1px solid rgba(238, 196, 136, 0.14) !important;
  box-shadow:
    inset 0 -1px 0 rgba(230, 168, 86, 0.06),
    0 14px 36px rgba(8, 4, 2, 0.34) !important;
}

/* Left Vertical Navigation Rail — Hearth Timber */
nav[class*="vertical-nav-bar-container"] {
  background:
    linear-gradient(180deg, rgba(28, 21, 16, 0.88) 0%, rgba(23, 16, 12, 0.9) 100%) !important;
  backdrop-filter: var(--std-backdrop-blur) !important;
  -webkit-backdrop-filter: var(--std-backdrop-blur) !important;
  border-right: 1px solid rgba(238, 196, 136, 0.11) !important;
  box-shadow: inset -1px 0 0 rgba(255, 224, 178, 0.03) !important;
}

/* Sidebar Navigation Buttons */
nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"] {
  border-radius: 13px !important;
  transition: background-color 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease !important;
}

nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"]:hover {
  background-color: rgba(238, 196, 136, 0.09) !important;
}

nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"].selected {
  background:
    linear-gradient(155deg, rgba(230, 168, 86, 0.17), rgba(196, 71, 63, 0.12)) !important;
  box-shadow:
    inset 0 0 0 1px rgba(230, 168, 86, 0.3),
    0 6px 18px rgba(196, 71, 63, 0.14) !important;
}

nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"].selected [class*="icon"],
nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"].selected [class*="label"] {
  color: #f3c478 !important;
}

/* Search Bar — Warm Brass Glow on Focus */
[class*="search-bar-container"] {
  background: rgba(246, 228, 200, 0.065) !important;
  border: 1px solid rgba(238, 196, 136, 0.14) !important;
  border-radius: 999px !important;
  box-shadow: inset 0 1px 2px rgba(8, 4, 2, 0.35) !important;
  transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease !important;
}

[class*="search-bar-container"]:focus-within {
  background: rgba(246, 228, 200, 0.1) !important;
  border-color: rgba(230, 168, 86, 0.56) !important;
  box-shadow:
    inset 0 1px 2px rgba(8, 4, 2, 0.25),
    0 0 0 3px rgba(230, 168, 86, 0.16),
    0 6px 20px rgba(230, 168, 86, 0.12) !important;
}

/* Storybook Display Headings */
[class*="meta-row-container"] [class*="header-container"] [class*="title"],
[class*="meta-preview-container"] [class*="name"],
[class*="section-container"] [class*="title"] {
  font-family: var(--std-font-display) !important;
  font-weight: 500 !important;
  letter-spacing: -0.015em !important;
  color: #f7efe2 !important;
  text-shadow: 0 2px 14px rgba(230, 168, 86, 0.12) !important;
}

/* Poster Cards — Firelit Framed Prints */
[class*="meta-item-container"] {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

[class*="meta-item-container"] [class*="poster-container"] {
  border-radius: 12px !important;
  overflow: hidden !important;
  background-color: #231914 !important;
  border: 1px solid rgba(238, 196, 136, 0.11) !important;
  box-shadow: var(--std-shadow-sm) !important;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 220ms ease !important;
}

[class*="meta-item-container"]:hover [class*="poster-container"],
[class*="meta-item-container"]:focus-within [class*="poster-container"],
[class*="meta-item-container"].hovered [class*="poster-container"] {
  transform: translateY(-5px) !important;
  border-color: rgba(230, 168, 86, 0.55) !important;
  box-shadow:
    0 0 0 1px rgba(230, 168, 86, 0.35),
    0 18px 40px rgba(8, 4, 2, 0.58),
    0 0 26px rgba(230, 168, 86, 0.14) !important;
}

[class*="meta-item-container"] [class*="poster-image-layer"] {
  transition: transform 340ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

[class*="meta-item-container"]:hover [class*="poster-image-layer"] {
  transform: scale(1.038) !important;
}

[class*="meta-item-container"] [class*="play-icon-background"] {
  background: linear-gradient(145deg, #d1534a, #a6342e) !important;
  box-shadow: 0 8px 24px rgba(196, 71, 63, 0.42) !important;
}

[class*="meta-item-container"] [class*="title-bar-container"] [class*="title-label"] {
  font-weight: 500 !important;
  color: #f6efe4 !important;
}

/* Continue Watching Progress Bar — Warm Ember Gradient */
[class*="progress-bar-container"] [class*="progress-bar-background"] {
  background: rgba(246, 228, 200, 0.15) !important;
}

[class*="progress-bar-container"] [class*="progress-bar"] {
  background: linear-gradient(90deg, #c4473f, #e6a856) !important;
}

/* Modals, Menus, Popovers */
[class*="modal-dialog-container"],
[class*="menu-container"],
[class*="popup-menu-container"],
[class*="multiselect-menu-container"] {
  background: rgba(34, 25, 20, 0.93) !important;
  backdrop-filter: blur(26px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(26px) saturate(140%) !important;
  border: 1px solid rgba(238, 196, 136, 0.16) !important;
  border-radius: 15px !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 226, 182, 0.08),
    var(--std-shadow-lg) !important;
}

[class*="see-all-container"]:hover {
  color: #f3c478 !important;
}

/* Subtle Warm Scrollbars */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(238, 196, 136, 0.2);
  border-radius: 999px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(230, 168, 86, 0.52);
}
`.trim();

export const winterHearthTheme = {
  id: 'winter-hearth',
  name: 'Winter Hearth',
  subtitle: 'Crackling stone fireplace, C7 vintage lights & quiet snow',
  description:
    'A warm, candlelit Christmas sanctuary crafted from deep walnut timber, spruce pine, antique brass gold, and mulled cranberry—paired with a living stone fireplace, draped filament garland lights, and gentle slow-drifting snow.',
  author: 'Khalghamouz Ali-Nicolas & Antigravity',
  version: '1.0.0',
  license: 'MIT',
  source: 'https://github.com/K-Nicolas-10/stremio-theme-deck',
  updateUrl: 'https://raw.githubusercontent.com/K-Nicolas-10/stremio-theme-deck/main/themes/winter-hearth.theme.css',
  mode: 'dark',
  accent: '#e6a856',
  swatches: ['#140f0c', '#264d3b', '#e6a856', '#c4473f'],
  tags: ['holiday', 'christmas', 'cozy', 'animated'],
  effects: {
    snow: true,
    fireplace: true,
    lights: true,
    grain: true,
  },
  css: WINTER_HEARTH_CSS,
  builtin: true,
};
