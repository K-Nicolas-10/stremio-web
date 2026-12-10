/**
 * Universal Stremio Theme Ruleset (v1.0)
 *
 * Normalizes, validates, imports, and exports themes authored either as:
 *   1. Standard Stremio Enhanced `.theme.css` files (JSDoc header + CSS)
 *   2. Universal `.stremio-theme.json` structured manifests
 *   3. Raw CSS snippets pasted directly by a user
 */

import { parseMetadataFromCss, formatMetadataHeader } from './metadata.js';

export const UNIVERSAL_SPEC_VERSION = '1.0';

export const STREMIO_STANDARD_TOKENS = [
  '--background-color-primary',
  '--background-color-secondary',
  '--foreground-color-primary',
  '--foreground-color-secondary',
  '--accent-color',
  '--accent-background-color',
  '--action-color',
  '--action-background-color',
  '--surface-background-color',
  '--modal-background-color',
  '--notice-color',
  '--warning-color',
  '--danger-color',
  '--border-radius',
  '--outer-glow',
];

export function slugifyThemeId(input) {
  const base = String(input || 'custom-theme')
    .toLowerCase()
    .replace(/\.theme\.css$|\.stremio-theme\.json$|\.css$|\.json$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `custom-theme-${Date.now().toString(36)}`;
}

/**
 * Extracts likely color swatches from CSS custom properties when none are declared.
 */
export function extractSwatchesFromCss(cssText) {
  if (typeof cssText !== 'string') return ['#161618', '#232327', '#7b5bf5', '#f2f2f5'];

  const pickToken = (names, fallback) => {
    for (const name of names) {
      const re = new RegExp(`${name}\\s*:\\s*([^;\\n}]+)`, 'i');
      const m = cssText.match(re);
      if (m && m[1]) {
        const val = m[1].replace(/!important/gi, '').trim();
        if (/^(#|rgb|hsl)/i.test(val)) return val;
      }
    }
    return fallback;
  };

  return [
    pickToken(['--background-color-primary', '--background', '--bg-color'], '#15151a'),
    pickToken(['--background-color-secondary', '--modal-background-color', '--std-surface-elevated'], '#22212b'),
    pickToken(['--accent-color', '--accent-background-color', '--primary-accent-color'], '#7b5bf5'),
    pickToken(['--foreground-color-primary', '--text-color'], '#f3f2f6'),
  ];
}

function normalizeEffects(input) {
  const base = {
    snow: false,
    fireplace: false,
    lights: false,
    grain: false,
  };
  if (!input) return base;
  if (Array.isArray(input)) {
    for (const key of input) {
      const k = String(key).toLowerCase().trim();
      if (k in base) base[k] = true;
    }
    return base;
  }
  if (typeof input === 'object') {
    for (const key of Object.keys(base)) {
      if (key in input) base[key] = Boolean(input[key]);
    }
  }
  return base;
}

function compileManifestTokensToCss(tokens) {
  if (!tokens || typeof tokens !== 'object') return '';
  const entries = Object.entries(tokens)
    .filter(([k, v]) => k.startsWith('--') && typeof v === 'string' && v.trim())
    .map(([k, v]) => `  ${k}: ${v.trim()};`);
  if (entries.length === 0) return '';
  return `:root {\n${entries.join('\n')}\n}\n`;
}

/**
 * Parses either a `.stremio-theme.json` manifest or a `.theme.css` stylesheet into
 * a normalized Universal Theme object.
 */
export function parseThemeInput(rawText, filenameHint = '') {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Theme input is empty.');
  }

  const trimmed = rawText.trim();
  const looksJson =
    trimmed.startsWith('{') || filenameHint.toLowerCase().endsWith('.json');

  if (looksJson) {
    let manifest;
    try {
      manifest = JSON.parse(trimmed);
    } catch (err) {
      throw new Error(`Invalid JSON theme manifest: ${err.message}`);
    }

    if (!manifest || typeof manifest !== 'object') {
      throw new Error('Theme manifest must be a JSON object.');
    }

    const name = String(manifest.name || '').trim() || 'Untitled Theme';
    const tokenCss = compileManifestTokensToCss(manifest.tokens);
    const extraCss = typeof manifest.css === 'string' ? manifest.css : '';
    const combinedCss = [tokenCss, extraCss].filter(Boolean).join('\n');

    return normalizeTheme({
      id: manifest.id || slugifyThemeId(name),
      name,
      description: String(manifest.description || 'Imported JSON theme manifest.').trim(),
      author: String(manifest.author || 'Community').trim(),
      version: String(manifest.version || '1.0.0').trim(),
      license: manifest.license || 'MIT',
      source: manifest.source || '',
      updateUrl: manifest.updateUrl || '',
      mode: manifest.mode || 'dark',
      swatches: Array.isArray(manifest.swatches) && manifest.swatches.length >= 3
        ? manifest.swatches
        : extractSwatchesFromCss(combinedCss),
      tags: Array.isArray(manifest.tags) ? manifest.tags : ['custom', 'json'],
      effects: normalizeEffects(manifest.effects),
      css: combinedCss,
      builtin: false,
      format: 'stremio-theme-json',
    });
  }

  // Standard Stremio Enhanced `.theme.css` or raw CSS
  const meta = parseMetadataFromCss(trimmed) || {};
  const inferredName =
    meta.name ||
    (filenameHint
      ? filenameHint
          .replace(/\.theme\.css$|\.css$/i, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Custom CSS Theme');

  const swatches =
    Array.isArray(meta.swatches) && meta.swatches.length >= 3
      ? meta.swatches
      : extractSwatchesFromCss(trimmed);

  if (meta.accent && swatches.length >= 3 && !meta.swatches) {
    swatches[2] = meta.accent;
  }

  return normalizeTheme({
    id: slugifyThemeId(inferredName),
    name: inferredName,
    description: meta.description || 'Imported Stremio .theme.css stylesheet.',
    author: meta.author || 'Community',
    version: meta.version || '1.0.0',
    license: meta.license || 'MIT',
    source: meta.source || '',
    updateUrl: meta.updateUrl || '',
    mode: meta.mode || 'dark',
    swatches,
    tags: meta.tags && meta.tags.length ? meta.tags : ['custom', 'css'],
    effects: normalizeEffects(meta.effects),
    css: trimmed,
    builtin: false,
    format: 'stremio-theme-css',
  });
}

export function normalizeTheme(raw) {
  const effects = normalizeEffects(raw.effects);
  const swatches =
    Array.isArray(raw.swatches) && raw.swatches.length >= 4
      ? raw.swatches.slice(0, 4)
      : extractSwatchesFromCss(raw.css || '');

  return {
    specVersion: UNIVERSAL_SPEC_VERSION,
    id: slugifyThemeId(raw.id || raw.name),
    name: String(raw.name || 'Untitled Theme').trim(),
    subtitle: String(raw.subtitle || '').trim(),
    description: String(raw.description || '').trim(),
    author: String(raw.author || 'Community').trim(),
    version: String(raw.version || '1.0.0').trim(),
    license: String(raw.license || 'MIT').trim(),
    source: String(raw.source || '').trim(),
    updateUrl: String(raw.updateUrl || '').trim(),
    mode: raw.mode === 'light' || raw.mode === 'adaptive' ? raw.mode : 'dark',
    accent: raw.accent || swatches[2],
    swatches,
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
    effects,
    css: String(raw.css || ''),
    builtin: Boolean(raw.builtin),
    format: raw.format || 'stremio-theme-css',
  };
}

export function validateTheme(theme) {
  const errors = [];
  const warnings = [];

  if (!theme || typeof theme !== 'object') {
    return { valid: false, errors: ['Theme must be an object.'], warnings };
  }
  if (!theme.name || !theme.name.trim()) errors.push('Missing theme name.');
  if (!theme.id || !theme.id.trim()) errors.push('Missing theme id.');
  if (typeof theme.css !== 'string' || !theme.css.trim()) {
    errors.push('Theme CSS cannot be empty.');
  }

  if (theme.css && !/--[a-z0-9-]+/i.test(theme.css)) {
    warnings.push('Theme does not override any CSS custom properties (:root tokens).');
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Exports any Universal Theme object into a standalone Stremio Enhanced `.theme.css` file.
 */
export function exportToThemeCss(theme) {
  const body = String(theme.css || '').replace(/^\s*\/\*\*[\s\S]*?\*\/\s*/, '').trim();
  const header = formatMetadataHeader(theme);
  return `${header}\n\n${body}\n`;
}
