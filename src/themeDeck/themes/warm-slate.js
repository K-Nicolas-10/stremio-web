/**
 * Signature Theme #1 — Warm Slate
 *
 * A modern, minimalist, deeply human cinema theme built on warm charcoal clay,
 * humanist typography (DM Sans + Newsreader), frosted stone surfaces, and
 * multi-layered optical shadows.
 */

export const WARM_SLATE_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300..700;1,9..40,300..500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap');

:root {
  /* Native Stremio Web Design Tokens */
  --background-color-primary: #141413;
  --background-color-secondary: #1b1a18;
  --foreground-color-primary: #f2eee7;
  --foreground-color-secondary: #a29b91;
  --player-foreground-color: rgba(242, 238, 231, 0.94);
  --accent-color: #d49a6a;
  --accent-background-color: #d49a6a;
  --action-color: #7ba892;
  --action-background-color: #7ba892;
  --notice-color: #e2b866;
  --warning-color: #d9944c;
  --danger-color: #c9564e;
  --surface-background-color: rgba(242, 238, 231, 0.055);
  --modal-background-color: #1e1d1a;
  --border-radius: 0.75rem;
  --outer-glow: 0 18px 40px rgba(0, 0, 0, 0.42);

  /* Universal Theme Deck Extension Tokens */
  --std-font-sans: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --std-font-display: 'Newsreader', Georgia, 'Times New Roman', serif;
  --std-studio-bg:
    radial-gradient(ellipse 75% 48% at 18% -6%, rgba(212, 154, 106, 0.065), transparent 62%),
    radial-gradient(ellipse 60% 45% at 92% 100%, rgba(123, 168, 146, 0.045), transparent 65%),
    #141413;
  --std-surface-elevated: rgba(31, 30, 27, 0.86);
  --std-surface-glass: rgba(24, 23, 21, 0.82);
  --std-border-subtle: rgba(242, 238, 231, 0.08);
  --std-shadow-sm:
    0 1px 2px rgba(0, 0, 0, 0.28),
    0 6px 16px rgba(0, 0, 0, 0.24);
  --std-shadow-md:
    0 2px 5px rgba(0, 0, 0, 0.28),
    0 14px 30px rgba(0, 0, 0, 0.36),
    0 28px 54px rgba(0, 0, 0, 0.28);
  --std-shadow-lg:
    0 4px 12px rgba(0, 0, 0, 0.34),
    0 24px 56px rgba(0, 0, 0, 0.48);
  --std-backdrop-blur: blur(22px) saturate(130%);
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

/* Top Horizontal Navigation Bar */
[class*="horizontal-nav-bar-container"] {
  background: var(--std-surface-glass) !important;
  backdrop-filter: var(--std-backdrop-blur) !important;
  -webkit-backdrop-filter: var(--std-backdrop-blur) !important;
  border-bottom: 1px solid var(--std-border-subtle) !important;
  box-shadow: 0 1px 0 rgba(255, 250, 242, 0.03), 0 12px 32px rgba(0, 0, 0, 0.24) !important;
}

/* Left Vertical Navigation Rail */
nav[class*="vertical-nav-bar-container"] {
  background: var(--std-surface-glass) !important;
  backdrop-filter: var(--std-backdrop-blur) !important;
  -webkit-backdrop-filter: var(--std-backdrop-blur) !important;
  border-right: 1px solid var(--std-border-subtle) !important;
  box-shadow: inset -1px 0 0 rgba(255, 250, 242, 0.025) !important;
}

/* Sidebar Navigation Buttons */
nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"] {
  border-radius: 12px !important;
  transition: background-color 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease !important;
}

nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"]:hover {
  background-color: rgba(242, 238, 231, 0.065) !important;
}

nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"].selected {
  background: rgba(212, 154, 106, 0.12) !important;
  box-shadow: inset 0 0 0 1px rgba(212, 154, 106, 0.22) !important;
}

nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"].selected [class*="icon"],
nav[class*="vertical-nav-bar-container"] [class*="nav-tab-button-container"].selected [class*="label"] {
  color: var(--accent-color) !important;
}

/* Search Bar */
[class*="search-bar-container"] {
  background: rgba(242, 238, 231, 0.055) !important;
  border: 1px solid var(--std-border-subtle) !important;
  border-radius: 999px !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.28) !important;
  transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease !important;
}

[class*="search-bar-container"]:focus-within {
  background: rgba(242, 238, 231, 0.085) !important;
  border-color: rgba(212, 154, 106, 0.5) !important;
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.22),
    0 0 0 3px rgba(212, 154, 106, 0.14) !important;
}

/* Editorial Section Headings */
[class*="meta-row-container"] [class*="header-container"] [class*="title"],
[class*="meta-preview-container"] [class*="name"],
[class*="section-container"] [class*="title"] {
  font-family: var(--std-font-display) !important;
  font-weight: 500 !important;
  letter-spacing: -0.018em !important;
  color: var(--foreground-color-primary) !important;
}

/* Poster Cards & Tactile Optical Shadows */
[class*="meta-item-container"] {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

[class*="meta-item-container"] [class*="poster-container"] {
  border-radius: 11px !important;
  overflow: hidden !important;
  background-color: #1f1e1b !important;
  border: 1px solid rgba(242, 238, 231, 0.075) !important;
  box-shadow: var(--std-shadow-sm) !important;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 220ms ease !important;
}

[class*="meta-item-container"]:hover [class*="poster-container"],
[class*="meta-item-container"]:focus-within [class*="poster-container"],
[class*="meta-item-container"].hovered [class*="poster-container"] {
  transform: translateY(-5px) !important;
  border-color: rgba(212, 154, 106, 0.38) !important;
  box-shadow:
    0 0 0 1px rgba(212, 154, 106, 0.28),
    var(--std-shadow-md) !important;
}

[class*="meta-item-container"] [class*="poster-image-layer"] {
  transition: transform 340ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

[class*="meta-item-container"]:hover [class*="poster-image-layer"] {
  transform: scale(1.035) !important;
}

[class*="meta-item-container"] [class*="title-bar-container"] [class*="title-label"] {
  font-weight: 500 !important;
  letter-spacing: -0.005em !important;
  color: var(--foreground-color-primary) !important;
}

/* Continue Watching Progress Bar */
[class*="progress-bar-container"] [class*="progress-bar-background"] {
  background: rgba(242, 238, 231, 0.16) !important;
}

[class*="progress-bar-container"] [class*="progress-bar"] {
  background: linear-gradient(90deg, #d49a6a, #e2b48a) !important;
}

/* Modals, Menus, Popovers */
[class*="modal-dialog-container"],
[class*="menu-container"],
[class*="popup-menu-container"],
[class*="multiselect-menu-container"] {
  background: rgba(30, 29, 26, 0.92) !important;
  backdrop-filter: blur(26px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(26px) saturate(140%) !important;
  border: 1px solid rgba(242, 238, 231, 0.1) !important;
  border-radius: 14px !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 250, 242, 0.06),
    var(--std-shadow-lg) !important;
}

/* Action Buttons & Pills */
[class*="see-all-container"],
[class*="action-button-container"] {
  border-radius: 10px !important;
  transition: background-color 160ms ease, color 160ms ease, transform 160ms ease !important;
}

[class*="see-all-container"]:hover {
  color: var(--accent-color) !important;
}

/* Subtle Custom Scrollbars */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(242, 238, 231, 0.16);
  border-radius: 999px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(212, 154, 106, 0.45);
}
`.trim();

export const warmSlateTheme = {
  id: 'warm-slate',
  name: 'Warm Slate',
  subtitle: 'Editorial charcoal, soft optical shadows, quiet warmth',
  description:
    'A calm, tactile darkroom cinema theme pairing humanist DM Sans & Newsreader typography with warm charcoal clay surfaces, frosted stone glass, and layered physical shadows.',
  author: 'Khalghamouz Ali-Nicolas & Antigravity',
  version: '1.0.0',
  license: 'MIT',
  source: 'https://github.com/K-Nicolas-10/stremio-theme-deck',
  updateUrl: 'https://raw.githubusercontent.com/K-Nicolas-10/stremio-theme-deck/main/themes/warm-slate.theme.css',
  mode: 'dark',
  accent: '#d49a6a',
  swatches: ['#141413', '#22211e', '#d49a6a', '#f2eee7'],
  tags: ['modern', 'minimal', 'editorial', 'warm-dark'],
  effects: {
    snow: false,
    fireplace: false,
    lights: false,
    grain: true,
  },
  css: WARM_SLATE_CSS,
  builtin: true,
};
