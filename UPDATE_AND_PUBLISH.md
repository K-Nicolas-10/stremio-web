# Agent Guide: Updating, Publishing & Testing Stremio Web Fork

This guide is written for both humans and AI coding agents working on **`K-Nicolas-10/stremio-web`**. It explains where all custom theme/UI code lives, how to test changes locally inside the desktop Stremio app, and how to publish updates to GitHub Pages.

- **Repository:** `https://github.com/K-Nicolas-10/stremio-web`
- **Default Branch:** `development`
- **Published Live Site:** `https://k-nicolas-10.github.io/stremio-web/`
- **Deploy Workflow:** `.github/workflows/deploy-fork-pages.yml`

---

## 1. Where Custom Code Lives

Do not edit compiled files under `build/` — always edit `src/` and rebuild.

| Feature | File(s) |
| :--- | :--- |
| Left-sidebar **Themes** button | `src/components/MainNavBars/MainNavBars.tsx`, `src/components/NavBar/VerticalNavBar/NavTabButton/NavTabButton.js` |
| Native `/themes` route & UI | `src/routes/Themes/Themes.js`, `src/routes/Themes/styles.less`, `src/routes/Themes/index.js`, `src/routes/index.js`, `src/router/routerPaths.tsx` |
| Global runtime & `/player` auto-pause | `src/themeDeck/ThemeDeckRuntime.js`, `src/App/App.js` |
| Universal Theme Engine & Spec v1.0 | `src/themeDeck/core/{engine,metadata,ruleset,storage}.js`, `src/themeDeck/index.js` |
| Built-in Theme #1 (**Warm Slate**) | `src/themeDeck/themes/warm-slate.js` |
| Built-in Theme #2 (**Winter Hearth**) | `src/themeDeck/themes/winter-hearth.js` |
| HD Ambient Effects | `src/themeDeck/effects/{fireplace,lights,snow,grain}.js` |
| GitHub Pages CI/CD | `.github/workflows/deploy-fork-pages.yml` |

---

## 2. Step-by-Step: Edit & Verify Locally

### A. Install dependencies (first time or after lockfile changes)
```bash
pnpm install --frozen-lockfile
# Or if pnpm is not globally installed:
npx --yes pnpm@11.8.0 install --frozen-lockfile
```

### B. Build production bundle locally
Always run a production build before pushing to catch Webpack, Less, TypeScript, or Babel issues:
```bash
npx --yes pnpm@11.8.0 run build
```
Output is generated into `./build/`.

### C. Fast Local Test Inside Desktop Stremio (Before Publishing)
You can test `./build/` directly inside your installed Stremio desktop app without waiting for GitHub Pages:

1. Serve the freshly built `./build/` folder locally:
   ```bash
   npx --yes http-server build -p 8080 -a 127.0.0.1 -c-1
   ```
2. In another terminal, launch Stremio pointed at your local build:
   - **Linux (Flatpak):**
     ```bash
     flatpak run com.stremio.Stremio --url "http://127.0.0.1:8080/"
     ```
   - **Windows (Stremio 5 / `stremio-shell-ng`):**
     ```powershell
     stremio-shell-ng.exe --webui-url="http://127.0.0.1:8080/"
     ```

---

## 3. Step-by-Step: Publish Updates to GitHub Pages

Pushing to `development` automatically runs `.github/workflows/deploy-fork-pages.yml`, builds the webpack bundle on GitHub Actions, and publishes `./build/` to `https://k-nicolas-10.github.io/stremio-web/`.

```bash
git status
git add -A
git commit -m "feat(themes): describe your update clearly"
git push origin development
```

### Verify the Deployment Completed
```bash
# Watch the latest GitHub Pages deployment run
RUN_ID=$(gh run list -R K-Nicolas-10/stremio-web --workflow=deploy-fork-pages.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$RUN_ID" -R K-Nicolas-10/stremio-web --exit-status

# Confirm the live site responds with HTTP 200
curl -sI "https://k-nicolas-10.github.io/stremio-web/" | head -n 5
```

---

## 4. Test the Published Site Inside the Stremio App

### On Linux (Official Stremio Flatpak)
```bash
flatpak run com.stremio.Stremio --url "https://k-nicolas-10.github.io/stremio-web/"
```
If KDE Wayland shows a blank WebKitGTK window on AMD/NVIDIA GPUs, prepend `WEBKIT_DISABLE_DMABUF_RENDERER=1`:
```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 flatpak run com.stremio.Stremio --url "https://k-nicolas-10.github.io/stremio-web/"
```

### On Windows (Official Stremio 5)
```powershell
stremio-shell-ng.exe --webui-url="https://k-nicolas-10.github.io/stremio-web/"
```
*(Tip: Friends on Windows can create a desktop shortcut to `stremio-shell-ng.exe` and add `--webui-url="https://k-nicolas-10.github.io/stremio-web/"` to the Target field so it opens your fork every time they double-click it.)*

### In Any Browser
Open `https://k-nicolas-10.github.io/stremio-web/` directly (it automatically connects to the local Stremio streaming server on `http://127.0.0.1:11470`).

---

## 5. Cache & CI Gotchas for Agents

1. **Service Worker / WebKit Cache:** Stremio Web uses Workbox (`service-worker.js`). After publishing a new build, if Stremio still displays an older UI:
   - Press `Ctrl + Shift + R` inside the app (or close & reopen Stremio once so Workbox activates the new build).
   - On Linux Flatpak, if WebKitGTK holds stale cache, clear it with:
     ```bash
     rm -rf ~/.var/app/com.stremio.Stremio/cache/stremio/WebKitCache \
            ~/.var/app/com.stremio.Stremio/cache/stremio/CacheStorage
     ```
2. **`pnpm` Version Pin in CI:** `package.json` specifies `"packageManager": "pnpm@11.8.0"`. Never add `version:` under `pnpm/action-setup@v4` in `.github/workflows/deploy-fork-pages.yml` or GitHub Actions will fail with `Multiple versions of pnpm specified`.
3. **Syncing Upstream Stremio Updates:**
   ```bash
   git remote add upstream https://github.com/Stremio/stremio-web.git 2>/dev/null || true
   git fetch upstream development
   git merge upstream/development
   npx --yes pnpm@11.8.0 install --frozen-lockfile
   npx --yes pnpm@11.8.0 run build
   git push origin development
   ```
