// Native Stremio Themes Studio Route (Universal Theme Spec v1.0)

const React = require('react');
const classnames = require('classnames');
const { MainNavBars } = require('stremio/components');
const { themeDeckEngine } = require('stremio/themeDeck');
const styles = require('./styles');

const MiniPreview = ({ theme }) => {
    const [bg, surface, accent, text] = theme.swatches || ['#141413', '#22211e', '#d49a6a', '#f2eee8'];
    const isHoliday = Boolean(theme.effects && (theme.effects.fireplace || theme.effects.lights));

    return (
        <div className={styles['preview']} style={{ background: bg }}>
            {isHoliday ? (
                <>
                    <svg className={styles['preview-garland']} viewBox={'0 0 320 26'} preserveAspectRatio={'none'} aria-hidden={'true'}>
                        <path d={'M 0 3 Q 80 18 160 6 T 320 4'} fill={'none'} stroke={'#224532'} strokeWidth={'2.2'} strokeLinecap={'round'} />
                        <circle cx={'38'} cy={'11'} r={'3'} fill={'#ffd27d'} />
                        <circle cx={'84'} cy={'13'} r={'3'} fill={'#e0483e'} />
                        <circle cx={'132'} cy={'10'} r={'3'} fill={'#3aa66d'} />
                        <circle cx={'182'} cy={'11'} r={'3'} fill={'#f0a83c'} />
                        <circle cx={'232'} cy={'13'} r={'3'} fill={'#e0483e'} />
                        <circle cx={'280'} cy={'9'} r={'3'} fill={'#fff2d6'} />
                    </svg>
                    <div className={styles['preview-hearth-glow']} aria-hidden={'true'} />
                </>
            ) : null}

            <div className={styles['preview-rail']} style={{ background: surface }}>
                <span className={styles['preview-dot']} style={{ background: text }} />
                <span className={styles['preview-dot']} style={{ background: text }} />
                <span className={classnames(styles['preview-dot'], styles['dot-active'])} style={{ background: accent }} />
                <span className={styles['preview-dot']} style={{ background: text }} />
            </div>

            <div className={styles['preview-main']}>
                <div className={styles['preview-topbar']}>
                    <div className={styles['preview-search']} style={{ background: text }} />
                    <div style={{ width: 16, height: 16, borderRadius: 999, background: accent, opacity: 0.85 }} />
                </div>
                <div className={styles['preview-posters']}>
                    <div className={styles['preview-poster']} style={{ background: `linear-gradient(160deg, ${surface}, ${bg})` }} />
                    <div className={styles['preview-poster']} style={{ background: `linear-gradient(160deg, ${accent}55, ${bg})` }} />
                    <div className={styles['preview-poster']} style={{ background: `linear-gradient(160deg, ${surface}, ${bg})` }} />
                    <div className={styles['preview-poster']} style={{ background: `linear-gradient(160deg, ${text}26, ${bg})` }} />
                </div>
            </div>
        </div>
    );
};

const Themes = () => {
    const [snapshot, setSnapshot] = React.useState(() => ({
        activeTheme: themeDeckEngine.getActiveTheme(),
        themes: themeDeckEngine.getAllThemes(),
        effectPrefs: themeDeckEngine.getEffectPrefs(),
    }));
    const [importerOpen, setImporterOpen] = React.useState(false);
    const [urlValue, setUrlValue] = React.useState('');
    const [pasteValue, setPasteValue] = React.useState('');
    const [fetching, setFetching] = React.useState(false);
    const [dragOver, setDragOver] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    const fileInputRef = React.useRef(null);

    React.useEffect(() => {
        return themeDeckEngine.subscribe((next) => {
            setSnapshot({
                activeTheme: next.activeTheme,
                themes: next.themes,
                effectPrefs: next.effectPrefs,
            });
        });
    }, []);

    const { activeTheme, themes, effectPrefs } = snapshot;
    const curatedThemes = themes.filter((t) => t.builtin && !t.isDefault);
    const defaultTheme = themes.find((t) => t.isDefault);
    const customThemes = themes.filter((t) => !t.builtin);
    const activeEffects = activeTheme.effects || {};
    const hasAnyEffect = Boolean(
        activeEffects.snow || activeEffects.fireplace || activeEffects.lights || activeEffects.grain
    );

    const handleFile = React.useCallback((file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const imported = themeDeckEngine.importTheme(String(reader.result || ''), {
                    filename: file.name,
                    activate: true,
                });
                setFeedback({ type: 'ok', message: `Installed and applied "${imported.name}" (${imported.format}).` });
            } catch (err) {
                setFeedback({ type: 'err', message: err.message || 'Could not parse theme file.' });
            }
        };
        reader.readAsText(file);
    }, []);

    const handleFetchUrl = React.useCallback(async () => {
        if (!urlValue.trim()) {
            setFeedback({ type: 'err', message: 'Enter a raw theme URL first.' });
            return;
        }
        try {
            setFetching(true);
            const imported = await themeDeckEngine.importThemeFromUrl(urlValue.trim(), { activate: true });
            setFeedback({ type: 'ok', message: `Fetched and applied "${imported.name}".` });
            setUrlValue('');
        } catch (err) {
            setFeedback({ type: 'err', message: err.message || 'Failed to fetch theme URL.' });
        } finally {
            setFetching(false);
        }
    }, [urlValue]);

    const handleInstallPaste = React.useCallback(() => {
        try {
            const imported = themeDeckEngine.importTheme(pasteValue, { activate: true });
            setFeedback({ type: 'ok', message: `Installed and applied "${imported.name}".` });
            setPasteValue('');
        } catch (err) {
            setFeedback({ type: 'err', message: err.message || 'Could not parse pasted theme.' });
        }
    }, [pasteValue]);

    const handleExport = React.useCallback((themeId) => {
        const css = themeDeckEngine.exportThemeCss(themeId);
        if (!css) return;
        const blob = new Blob([css], { type: 'text/css;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${themeId}.theme.css`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }, []);

    const renderCard = (theme) => {
        const isActive = activeTheme.id === theme.id;
        return (
            <article key={theme.id} className={classnames(styles['card'], { [styles['card-active']]: isActive })}>
                <span className={styles['card-badge']}>
                    {isActive ? 'Active' : theme.isDefault ? 'Native' : theme.mode}
                </span>
                <MiniPreview theme={theme} />
                <div className={styles['card-body']}>
                    <div className={styles['card-head']}>
                        <div>
                            <h3 className={styles['card-title']}>{theme.name}</h3>
                            <div className={styles['card-meta']}>
                                by {theme.author} · {theme.isDefault ? 'native' : `v${theme.version}`}
                            </div>
                        </div>
                        <div className={styles['swatches']}>
                            {(theme.swatches || []).map((hex, i) => (
                                <span key={i} className={styles['swatch']} style={{ background: hex }} title={hex} />
                            ))}
                        </div>
                    </div>
                    <p className={styles['card-desc']}>{theme.description}</p>
                    {theme.tags && theme.tags.length > 0 ? (
                        <div className={styles['tags']}>
                            {theme.tags.slice(0, 4).map((tag) => (
                                <span key={tag} className={styles['tag']}>{tag}</span>
                            ))}
                        </div>
                    ) : null}
                    <div className={styles['card-footer']}>
                        <button
                            type={'button'}
                            className={classnames(styles['btn'], { [styles['btn-primary']]: !isActive })}
                            onClick={() => themeDeckEngine.applyTheme(theme.id)}
                        >
                            {isActive ? 'Applied' : 'Apply Theme'}
                        </button>
                        <div className={styles['card-footer-tools']}>
                            {!theme.isDefault ? (
                                <button
                                    type={'button'}
                                    className={classnames(styles['btn'], styles['btn-ghost'])}
                                    onClick={() => handleExport(theme.id)}
                                >
                                    Export CSS
                                </button>
                            ) : null}
                            {!theme.builtin ? (
                                <button
                                    type={'button'}
                                    className={classnames(styles['btn'], styles['btn-ghost'], styles['btn-danger'])}
                                    onClick={() => themeDeckEngine.removeCustomTheme(theme.id)}
                                >
                                    Remove
                                </button>
                            ) : null}
                        </div>
                    </div>
                </div>
            </article>
        );
    };

    return (
        <MainNavBars className={styles['themes-container']} route={'themes'}>
            <div className={styles['themes-scroll']}>
                <div className={styles['shell']}>
                    <header className={styles['header']}>
                        <div className={styles['title-group']}>
                            <span className={styles['eyebrow']}>Stremio Theme Studio · Universal Spec v1.0</span>
                            <h1 className={styles['heading']}>Themes</h1>
                            <p className={styles['subhead']}>
                                Switch handcrafted atmospheres instantly or import any standard <code>.theme.css</code> or <code>.stremio-theme.json</code> theme.
                            </p>
                        </div>
                        <div className={styles['header-actions']}>
                            <button
                                type={'button'}
                                className={styles['btn']}
                                onClick={() => {
                                    setImporterOpen((v) => !v);
                                    setFeedback(null);
                                }}
                            >
                                {importerOpen ? 'Close Importer' : '+ Import Theme'}
                            </button>
                            {!activeTheme.isDefault ? (
                                <button
                                    type={'button'}
                                    className={classnames(styles['btn'], styles['btn-ghost'])}
                                    onClick={() => themeDeckEngine.applyTheme('default')}
                                >
                                    Reset to Default
                                </button>
                            ) : null}
                        </div>
                    </header>

                    {importerOpen ? (
                        <section className={styles['importer']} aria-label={'Import Universal Theme'}>
                            <div className={styles['section-label']} style={{ marginBottom: 0 }}>
                                <span>Import Universal Theme (.theme.css or .stremio-theme.json)</span>
                            </div>
                            <div
                                className={classnames(styles['dropzone'], { [styles['dragover']]: dragOver })}
                                role={'button'}
                                tabIndex={0}
                                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setDragOver(true);
                                }}
                                onDragLeave={() => setDragOver(false)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setDragOver(false);
                                    if (e.dataTransfer?.files?.[0]) handleFile(e.dataTransfer.files[0]);
                                }}
                            >
                                <strong>Drop a <code>.theme.css</code> or <code>.stremio-theme.json</code> file here</strong>
                                <div style={{ fontSize: '0.8rem', opacity: 0.65, marginTop: '0.35rem' }}>
                                    or click to choose from disk · compatible with standard Stremio themes
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type={'file'}
                                    accept={'.css,.json'}
                                    style={{ display: 'none' }}
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) handleFile(e.target.files[0]);
                                    }}
                                />
                            </div>
                            <div className={styles['input-row']}>
                                <input
                                    type={'url'}
                                    className={styles['input']}
                                    value={urlValue}
                                    onChange={(e) => setUrlValue(e.target.value)}
                                    placeholder={'Paste raw GitHub .theme.css or .stremio-theme.json URL...'}
                                />
                                <button
                                    type={'button'}
                                    className={classnames(styles['btn'], styles['btn-primary'])}
                                    disabled={fetching}
                                    onClick={handleFetchUrl}
                                >
                                    {fetching ? 'Fetching...' : 'Fetch URL'}
                                </button>
                            </div>
                            <textarea
                                className={styles['textarea']}
                                value={pasteValue}
                                onChange={(e) => setPasteValue(e.target.value)}
                                placeholder={'Or paste CSS / JSON theme content directly here...'}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.76rem', opacity: 0.65 }}>
                                    Supports standard JSDoc headers (<code>@name</code>, <code>@author</code>, <code>@version</code>) and Universal Spec tags.
                                </span>
                                <button
                                    type={'button'}
                                    className={classnames(styles['btn'], styles['btn-primary'])}
                                    onClick={handleInstallPaste}
                                >
                                    Install Pasted Theme
                                </button>
                            </div>
                            {feedback ? (
                                <div className={classnames(styles['feedback'], styles[feedback.type])}>
                                    {feedback.message}
                                </div>
                            ) : null}
                        </section>
                    ) : null}

                    {hasAnyEffect ? (
                        <section className={styles['controls-panel']} aria-label={'Atmosphere & Motion Controls'}>
                            <div className={styles['section-label']} style={{ marginBottom: 0 }}>
                                <span>Atmosphere &amp; Motion · {activeTheme.name}</span>
                                <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
                                    Auto-pauses during video playback
                                </span>
                            </div>
                            <div className={styles['controls-grid']}>
                                {activeEffects.fireplace ? (
                                    <div className={styles['control-item']}>
                                        <div className={styles['control-row']}>
                                            <div>
                                                <div className={styles['control-name']}>Hearth Fireplace</div>
                                                <div className={styles['control-hint']}>Stone mantel, oak logs &amp; embers</div>
                                            </div>
                                            <button
                                                type={'button'}
                                                className={styles['switch-btn']}
                                                role={'switch'}
                                                aria-checked={effectPrefs.fireplace !== false}
                                                onClick={() => themeDeckEngine.updateEffectPrefs({ fireplace: effectPrefs.fireplace === false })}
                                            />
                                        </div>
                                        <div className={styles['segmented']}>
                                            {[
                                                ['full', 'Full Hearth'],
                                                ['compact', 'Embers'],
                                                ['glow', 'Glow Only'],
                                            ].map(([val, label]) => (
                                                <button
                                                    key={val}
                                                    type={'button'}
                                                    className={effectPrefs.hearthMode === val ? styles['seg-active'] : undefined}
                                                    onClick={() => themeDeckEngine.updateEffectPrefs({ hearthMode: val })}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                {activeEffects.snow ? (
                                    <div className={styles['control-item']}>
                                        <div className={styles['control-row']}>
                                            <div>
                                                <div className={styles['control-name']}>Gentle Snowfall</div>
                                                <div className={styles['control-hint']}>Slow, sparse, clump-free drift</div>
                                            </div>
                                            <button
                                                type={'button'}
                                                className={styles['switch-btn']}
                                                role={'switch'}
                                                aria-checked={effectPrefs.snow !== false}
                                                onClick={() => themeDeckEngine.updateEffectPrefs({ snow: effectPrefs.snow === false })}
                                            />
                                        </div>
                                        <div className={styles['segmented']}>
                                            {[
                                                ['whisper', 'Whisper'],
                                                ['gentle', 'Gentle'],
                                                ['cozy', 'Cozy'],
                                            ].map(([val, label]) => (
                                                <button
                                                    key={val}
                                                    type={'button'}
                                                    className={effectPrefs.snowDensity === val ? styles['seg-active'] : undefined}
                                                    onClick={() => themeDeckEngine.updateEffectPrefs({ snowDensity: val })}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                {activeEffects.lights ? (
                                    <div className={styles['control-item']}>
                                        <div className={styles['control-row']}>
                                            <div>
                                                <div className={styles['control-name']}>Christmas Lights Garland</div>
                                                <div className={styles['control-hint']}>Catenary pine &amp; C7 filament bulbs</div>
                                            </div>
                                            <button
                                                type={'button'}
                                                className={styles['switch-btn']}
                                                role={'switch'}
                                                aria-checked={effectPrefs.lights !== false}
                                                onClick={() => themeDeckEngine.updateEffectPrefs({ lights: effectPrefs.lights === false })}
                                            />
                                        </div>
                                    </div>
                                ) : null}

                                {activeEffects.grain ? (
                                    <div className={styles['control-item']}>
                                        <div className={styles['control-row']}>
                                            <div>
                                                <div className={styles['control-name']}>Paper &amp; Film Grain</div>
                                                <div className={styles['control-hint']}>Subtle tactile surface warmth</div>
                                            </div>
                                            <button
                                                type={'button'}
                                                className={styles['switch-btn']}
                                                role={'switch'}
                                                aria-checked={effectPrefs.grain !== false}
                                                onClick={() => themeDeckEngine.updateEffectPrefs({ grain: effectPrefs.grain === false })}
                                            />
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </section>
                    ) : null}

                    <section aria-label={'Signature Collection'}>
                        <h2 className={styles['section-label']}>
                            <span>Signature Collection</span>
                            <span>{curatedThemes.length} built-in themes</span>
                        </h2>
                        <div className={styles['grid']}>
                            {curatedThemes.map(renderCard)}
                            {defaultTheme ? renderCard(defaultTheme) : null}
                        </div>
                    </section>

                    {customThemes.length > 0 ? (
                        <section aria-label={'Imported Themes'}>
                            <h2 className={styles['section-label']}>
                                <span>Imported Themes</span>
                                <span>{customThemes.length} installed</span>
                            </h2>
                            <div className={styles['grid']}>
                                {customThemes.map(renderCard)}
                            </div>
                        </section>
                    ) : null}

                    <footer className={styles['spec-note']}>
                        <span>Active: <strong>{activeTheme.name}</strong></span>
                        <span>Native Stremio Theme Studio · Universal Theme Ruleset v1.0</span>
                    </footer>
                </div>
            </div>
        </MainNavBars>
    );
};

module.exports = Themes;
