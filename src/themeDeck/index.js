/**
 * Singleton Universal Theme Deck Engine for Official Stremio Web
 */

import { ThemeEngine } from './core/engine';
import { warmSlateTheme } from './themes/warm-slate';
import { winterHearthTheme } from './themes/winter-hearth';
import { createSnowEffect } from './effects/snow';
import { createFireplaceEffect } from './effects/fireplace';
import { createLightsEffect } from './effects/lights';
import { createGrainEffect } from './effects/grain';

export const themeDeckEngine = new ThemeEngine({
    builtinThemes: [warmSlateTheme, winterHearthTheme],
    effectFactories: {
        snow: createSnowEffect,
        fireplace: createFireplaceEffect,
        lights: createLightsEffect,
        grain: createGrainEffect,
    },
});
