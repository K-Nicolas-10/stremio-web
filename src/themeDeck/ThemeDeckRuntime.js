/**
 * Native React Runtime Host for Theme Deck inside Official Stremio Web
 *
 * Boots the universal theme engine on app start and syncs Stremio's React
 * Router location so ambient scenes cleanly suspend on `/player` routes and
 * gently tuck the corner hearth when browsing `/themes`.
 */

import React from 'react';
import { useLocation } from 'react-router';
import { themeDeckEngine } from './index';

const ThemeDeckRuntime = () => {
    const location = useLocation();

    React.useEffect(() => {
        themeDeckEngine.boot();
        return () => {
            themeDeckEngine.destroy();
        };
    }, []);

    React.useEffect(() => {
        const isThemesRoute = location.pathname.startsWith('/themes');
        document.body.classList.toggle('std-themes-view-open', isThemesRoute);
        themeDeckEngine._checkPlayerState();

        return () => {
            document.body.classList.remove('std-themes-view-open');
        };
    }, [location.pathname]);

    return null;
};

export default ThemeDeckRuntime;
