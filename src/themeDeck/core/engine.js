/**
 * Stremio Theme Deck — Core Theme & Ambient Lifecycle Engine
 *
 * Manages built-in + user-imported themes, active stylesheet mounting,
 * ambient scene lifecycle (snow, fireplace, lights, grain), and automatic
 * suspension during Stremio video playback or hidden tabs.
 */

import { parseThemeInput, normalizeTheme, validateTheme, exportToThemeCss } from './ruleset.js';
import { ThemeStorage } from './storage.js';

export const DEFAULT_THEME_META = {
  specVersion: '1.0',
  id: 'default',
  name: 'Stremio Default',
  subtitle: 'Original Stremio Web interface',
  description: 'Restores the untouched native Stremio appearance with all custom styling and ambient effects turned off.',
  author: 'Stremio',
  version: 'native',
  license: 'GPL-2.0',
  mode: 'dark',
  accent: '#7b5bf5',
  swatches: ['#0c0b11', '#1a173e', '#7b5bf5', '#e5e5e7'],
  tags: ['native', 'reset'],
  effects: { snow: false, fireplace: false, lights: false, grain: false },
  css: '',
  builtin: true,
  isDefault: true,
};

const ACTIVE_STYLE_ID = 'std-active-theme-style';
const AMBIENT_ROOT_ID = 'std-ambient-root';

export class ThemeEngine {
  constructor({ builtinThemes = [], effectFactories = {}, storage = new ThemeStorage() } = {}) {
    this.storage = storage;
    this.builtinThemes = builtinThemes.map((t) => normalizeTheme({ ...t, builtin: true }));
    this.effectFactories = effectFactories;
    this.listeners = new Set();
    this.activeEffects = new Map();
    this.playbackSuspended = false;
    this._playerCheckInterval = null;
    this._visibilityHandler = null;
    this._hashHandler = null;

    this.state = this.storage.load();
    this.state.customThemes = (this.state.customThemes || []).map((t) =>
      normalizeTheme({ ...t, builtin: false })
    );
  }

  /**
   * Returns all available themes in display order:
   * Built-in curated themes first, then user-imported themes, with Stremio Default always accessible.
   */
  getAllThemes() {
    return [DEFAULT_THEME_META, ...this.builtinThemes, ...this.state.customThemes];
  }

  getThemeById(id) {
    if (!id || id === 'default') return DEFAULT_THEME_META;
    return (
      this.builtinThemes.find((t) => t.id === id) ||
      this.state.customThemes.find((t) => t.id === id) ||
      null
    );
  }

  getActiveTheme() {
    return this.getThemeById(this.state.activeThemeId) || DEFAULT_THEME_META;
  }

  getEffectPrefs() {
    return { ...this.state.effectPrefs };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _emit() {
    const snapshot = {
      activeTheme: this.getActiveTheme(),
      themes: this.getAllThemes(),
      effectPrefs: this.getEffectPrefs(),
      playbackSuspended: this.playbackSuspended,
    };
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch (err) {
        console.error('[ThemeDeck] Listener error:', err);
      }
    }
  }

  /**
   * Boots the theme engine in a browser DOM environment and applies the persisted theme.
   */
  boot() {
    this.applyTheme(this.state.activeThemeId, { persist: false });

    if (typeof document !== 'undefined') {
      this._visibilityHandler = () => this._syncEffectPauseState();
      document.addEventListener('visibilitychange', this._visibilityHandler);
    }

    if (typeof window !== 'undefined') {
      this._hashHandler = () => this._checkPlayerState();
      window.addEventListener('hashchange', this._hashHandler);
      window.addEventListener('popstate', this._hashHandler);
      this._playerCheckInterval = window.setInterval(() => this._checkPlayerState(), 1200);
    }
  }

  /**
   * Applies a theme by ID (or resets to 'default').
   */
  applyTheme(themeId, { persist = true } = {}) {
    const resolved = this.getThemeById(themeId) || DEFAULT_THEME_META;
    this.state.activeThemeId = resolved.id;

    if (persist) {
      this.storage.save(this.state);
    }

    this._applyStylesheet(resolved);
    this._syncAmbientEffects(resolved);
    this._emit();

    return resolved;
  }

  /**
   * Imports a universal `.theme.css` or `.stremio-theme.json` theme and optionally activates it.
   */
  importTheme(rawText, { filename = '', activate = true } = {}) {
    const parsed = parseThemeInput(rawText, filename);
    const check = validateTheme(parsed);
    if (!check.valid) {
      throw new Error(check.errors.join(' '));
    }

    // Prevent ID collisions with built-ins by suffixing if necessary
    const builtinConflict =
      parsed.id === 'default' || this.builtinThemes.some((t) => t.id === parsed.id);
    if (builtinConflict) {
      parsed.id = `${parsed.id}-custom`;
    }

    const existingIndex = this.state.customThemes.findIndex((t) => t.id === parsed.id);
    if (existingIndex >= 0) {
      this.state.customThemes[existingIndex] = parsed;
    } else {
      this.state.customThemes.push(parsed);
    }

    this.storage.save(this.state);

    if (activate) {
      this.applyTheme(parsed.id);
    } else {
      this._emit();
    }

    return parsed;
  }

  /**
   * Imports a theme from a remote URL (e.g. raw GitHub `.theme.css` or `.stremio-theme.json`).
   */
  async importThemeFromUrl(url, { activate = true } = {}) {
    const cleanUrl = String(url || '').trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      throw new Error('Please provide a valid http:// or https:// URL.');
    }
    const res = await fetch(cleanUrl);
    if (!res.ok) {
      throw new Error(`Could not fetch theme (HTTP ${res.status}).`);
    }
    const text = await res.text();
    const filename = cleanUrl.split('/').pop()?.split('?')[0] || 'remote.theme.css';
    const imported = this.importTheme(text, { filename, activate });
    if (!imported.updateUrl) {
      imported.updateUrl = cleanUrl;
      this.storage.save(this.state);
    }
    return imported;
  }

  removeCustomTheme(themeId) {
    const before = this.state.customThemes.length;
    this.state.customThemes = this.state.customThemes.filter((t) => t.id !== themeId);
    if (this.state.customThemes.length === before) return false;

    if (this.state.activeThemeId === themeId) {
      this.applyTheme('default');
    } else {
      this.storage.save(this.state);
      this._emit();
    }
    return true;
  }

  exportThemeCss(themeId) {
    const theme = this.getThemeById(themeId);
    if (!theme || theme.isDefault) return '';
    return exportToThemeCss(theme);
  }

  updateEffectPrefs(partial) {
    this.state.effectPrefs = {
      ...this.state.effectPrefs,
      ...partial,
    };
    this.storage.save(this.state);
    this._syncAmbientEffects(this.getActiveTheme());
    this._emit();
  }

  _applyStylesheet(theme) {
    if (typeof document === 'undefined') return;

    let styleEl = document.getElementById(ACTIVE_STYLE_ID);
    if (theme.isDefault || !theme.css) {
      if (styleEl) styleEl.remove();
      document.documentElement.removeAttribute('data-std-theme');
      return;
    }

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = ACTIVE_STYLE_ID;
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = theme.css;
    document.documentElement.setAttribute('data-std-theme', theme.id);
  }

  _ensureAmbientRoot() {
    if (typeof document === 'undefined') return null;
    let root = document.getElementById(AMBIENT_ROOT_ID);
    if (!root) {
      root = document.createElement('div');
      root.id = AMBIENT_ROOT_ID;
      root.setAttribute('aria-hidden', 'true');
      document.body.appendChild(root);
    }
    return root;
  }

  _syncAmbientEffects(theme) {
    if (typeof document === 'undefined') return;
    const root = this._ensureAmbientRoot();
    if (!root) return;

    const prefs = this.state.effectPrefs;
    const themeEffects = theme.effects || {};

    for (const [effectKey, factory] of Object.entries(this.effectFactories)) {
      const shouldBeActive = Boolean(themeEffects[effectKey]) && prefs[effectKey] !== false;
      const existing = this.activeEffects.get(effectKey);

      if (shouldBeActive) {
        const effectOptions = {
          themeId: theme.id,
          hearthMode: prefs.hearthMode || 'full',
          snowDensity: prefs.snowDensity || 'gentle',
          onHearthModeChange: (nextMode) => this.updateEffectPrefs({ hearthMode: nextMode }),
        };
        if (!existing) {
          const instance = factory();
          instance.mount(root, effectOptions);
          this.activeEffects.set(effectKey, instance);
        } else if (typeof existing.update === 'function') {
          existing.update(effectOptions);
        }
      } else if (existing) {
        existing.destroy();
        this.activeEffects.delete(effectKey);
      }
    }

    this._syncEffectPauseState();
  }

  _checkPlayerState() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const hash = window.location.hash || '';
    const pathname = window.location.pathname || '';
    const onPlayerRoute = /\/player(\/|$|\?)/i.test(hash) || /\/player(\/|$|\?)/i.test(pathname);
    const playerNode = document.querySelector('[class*="player-container"]');
    const playingVideo = Array.from(document.querySelectorAll('video')).some(
      (v) => !v.paused && !v.ended && v.readyState > 2
    );

    const shouldSuspend = Boolean(onPlayerRoute || playerNode || playingVideo);
    if (shouldSuspend !== this.playbackSuspended) {
      this.playbackSuspended = shouldSuspend;
      this._syncEffectPauseState();
      this._emit();
    }
  }

  _syncEffectPauseState() {
    if (typeof document === 'undefined') return;
    const root = document.getElementById(AMBIENT_ROOT_ID);
    const paused = this.playbackSuspended || document.hidden;

    if (root) {
      root.style.display = this.playbackSuspended ? 'none' : '';
    }

    for (const instance of this.activeEffects.values()) {
      if (paused && typeof instance.pause === 'function') {
        instance.pause();
      } else if (!paused && typeof instance.resume === 'function') {
        instance.resume();
      }
    }
  }

  destroy() {
    for (const instance of this.activeEffects.values()) {
      instance.destroy();
    }
    this.activeEffects.clear();

    if (this._playerCheckInterval && typeof window !== 'undefined') {
      window.clearInterval(this._playerCheckInterval);
    }
    if (this._visibilityHandler && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._visibilityHandler);
    }
    if (this._hashHandler && typeof window !== 'undefined') {
      window.removeEventListener('hashchange', this._hashHandler);
      window.removeEventListener('popstate', this._hashHandler);
    }
  }
}
