/**
 * Cross-Runtime Persistence Layer
 *
 * Persists active theme selection, imported custom themes, and ambient effect
 * preferences across Stremio Enhanced (Electron), web.stremio.com (browser),
 * and headless/Node test environments.
 */

const STORAGE_KEY = 'stremio-theme-deck:state:v1';
const ENHANCED_SETTING_KEY = 'themeDeckState';

export const DEFAULT_EFFECT_PREFS = {
  snow: true,
  fireplace: true,
  lights: true,
  grain: true,
  hearthMode: 'full', // 'full' | 'compact' | 'glow'
  snowDensity: 'gentle', // 'whisper' | 'gentle' | 'cozy'
};

export function createDefaultState() {
  return {
    activeThemeId: 'default',
    customThemes: [],
    effectPrefs: { ...DEFAULT_EFFECT_PREFS },
  };
}

export class ThemeStorage {
  constructor(storageBackend = null) {
    this._memoryFallback = null;
    this._backend = storageBackend;
  }

  _getLocalStorage() {
    if (this._backend) return this._backend;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      // Blocked storage (e.g. strict iframe)
    }
    return null;
  }

  load() {
    const fallback = createDefaultState();

    // 1. Try Stremio Enhanced plugin API if present
    try {
      if (
        typeof window !== 'undefined' &&
        window.StremioEnhancedAPI &&
        typeof window.StremioEnhancedAPI.getSetting === 'function'
      ) {
        const raw = window.StremioEnhancedAPI.getSetting('stremio-theme-deck', ENHANCED_SETTING_KEY);
        if (raw) {
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
          return this._mergeState(fallback, parsed);
        }
      }
    } catch {
      // Fall through to localStorage
    }

    // 2. Try localStorage
    const ls = this._getLocalStorage();
    if (ls) {
      try {
        const raw = ls.getItem(STORAGE_KEY);
        if (raw) {
          return this._mergeState(fallback, JSON.parse(raw));
        }
      } catch {
        // Corrupted JSON; recover cleanly
      }
    }

    // 3. In-memory fallback
    if (this._memoryFallback) {
      return this._mergeState(fallback, this._memoryFallback);
    }

    return fallback;
  }

  save(state) {
    const serialized = JSON.stringify(state);
    this._memoryFallback = JSON.parse(serialized);

    const ls = this._getLocalStorage();
    if (ls) {
      try {
        ls.setItem(STORAGE_KEY, serialized);
      } catch {
        // Quota or private-mode error
      }
    }

    try {
      if (
        typeof window !== 'undefined' &&
        window.StremioEnhancedAPI &&
        typeof window.StremioEnhancedAPI.saveSetting === 'function'
      ) {
        window.StremioEnhancedAPI.saveSetting('stremio-theme-deck', ENHANCED_SETTING_KEY, serialized);
      }
    } catch {
      // Optional bridge
    }
  }

  _mergeState(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return base;
    return {
      activeThemeId: typeof incoming.activeThemeId === 'string' ? incoming.activeThemeId : base.activeThemeId,
      customThemes: Array.isArray(incoming.customThemes) ? incoming.customThemes : [],
      effectPrefs: {
        ...base.effectPrefs,
        ...(incoming.effectPrefs && typeof incoming.effectPrefs === 'object' ? incoming.effectPrefs : {}),
      },
    };
  }
}
