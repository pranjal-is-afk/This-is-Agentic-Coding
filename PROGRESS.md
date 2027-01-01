# PROGRESS.md

## Done
- **Phase 0 (Look and plan):** Checked `node` (`v22.23.5`), `git` (`2.56.1`), and `gh` (`2.103.3`, authenticated as `pranjal-is-afk`). Studied `kiabai.me` in the browser and checked current docs for Motion, Bklit UI, and Kokonut UI.
- **Phase 1 (Prove the motion):** Repo setup (`BRIEF.md` on `main`, branch `v2`), `AGENTS.md`, `.gitignore`, Next.js `16.5.3` static export + React `19.3.1` + TypeScript `6.0.3` + Tailwind v4 + `motion` `15.1.0`, Pairing B fonts (*Bricolage Grotesque* + *Work Sans*), warm daylight desk, `layoutId` spring morph (`visualDuration: 0.45, bounce: 0.15`), dock switcher, History API + static `/work/<slug>/` routes, all exits with focus restoration, mobile swipe-down drag handle, and `<MotionConfig reducedMotion="user">` crossfade.
- **Phase 2 (Fill the desk):**
  - Expanded `src/data/projects.ts` with all 5 projects (`SAT-SA` largest, `Bridger`, `esol.fps`, `DupClean`, `BLING CHAOS`) + `ABOUT_CONTENT`, drafting Problem / What I built / What I learned from real repo READMEs and `Bling-Chaos-Demo-` source files.
  - Added `src/components/cover-previews.tsx` with all 5 under-1s micro-previews (hover/focus on desktop, plays on open on phone): SAT-SA missing-tick outline, Bridger EN/DE flip, DupClean two-tile merge, esol.fps settling frame-time spikes, BLING CHAOS bracelet turn.
  - Added `src/app/about/page.tsx` and static routes for all 5 projects (`/work/sat-sa`, `/work/bridger`, `/work/esol-fps`, `/work/dupclean`, `/work/bling-chaos`, `/about`).
  - Added optimized, metadata-free WebP cut-outs under `public/desk/` (cropped + tiny isolated corner artifacts removed via connected-components filter):
    - `notebook.webp` (334×452, from `notepad_and_pen.png`) → interactive Notebook opening `/about/`
    - `mouse.webp` (238×386, from `mouse.png`) → beside `esol.fps`
    - `laptop.webp` (588×409, from `drumsticks.png`, which actually shows a clean closed silver laptop lid)
    - `headphones.webp` (345×360, from `sony.png`) → strictly non-clickable until real before/after audio samples exist
    - `drumsticks.webp` (480×46, from `american_maple.png`) → hover twitch + Web Audio tom fill (`src/lib/audio.ts`)
    - Kept `lap.png` out (garbled typos).
  - Installed `@bklit/heatmap-chart`, `@bklit/bar-chart`, and `@bklit/y-axis` via shadcn CLI (`components.json`, `src/lib/utils.ts`), overriding `:root` `--chart-*` tokens to match the desk palette (zero purple/neon defaults).
  - Saved real aggregated commit counts (dates & counts only, ZERO emails) in `src/data/commits.json` across `sat-sa` (3), `Bridger` (4), `DupClean` (4), and `Bling-Chaos-Demo-` (5) matching `pranjal-is-afk`, `dynosource`, `DynosusXD` (`16` commits on `5` active days in Jun–Dec 2026).
  - Built `src/components/portfolio-charts.tsx`: `CommitHeatmap` inside About and `FpsComparisonChart` inside `esol.fps` plotting the exact 6 supplied Valorant readings (`1920×1080`, Skirmish mode / The Range: before `20, 24, 32, 28, 26, 36`, after `82, 90, 95, 92, 100, 96`).
  - Verified desktop `1280×720` fits all 5 cards + all 5 objects cleanly (`scrollHeight: 720, scrollWidth: 1280`), mobile `360×780` zero horizontal overflow (`360/360`), zero console errors, zero failed HTTP requests under both `reducedMotion="no-preference"` and `"reduce"`, all exits, focus restoration, drumsticks tap, direct reloads, and both Bklit SVG charts rendered cleanly.

- **Phase 3 (Terminal):**
  - Added `scripts/generate-git-log.mjs` (`npm run git-log`) writing `src/data/git-log.json` (`hash`, `date`, `subject` only; zero emails; keeps committed JSON if `.git` is unavailable).
  - Installed `@bklit/gauge-chart` via shadcn CLI (`src/components/charts/gauge.tsx` and supporting files) and built `src/components/terminal-fps-gauge.tsx` sampling real `requestAnimationFrame` delta times with desk-palette zones (terracotta `#e09377`, ochre `#c9a56b`, teal `#8fc0ce`).
  - Built `src/components/desk-terminal.tsx` (dynamically imported via `next/dynamic` with `ssr: false` so `JetBrains Mono`, gauge code, and `git-log.json` stay out of `out/index.html` until opened). Styled in matte ink (`#1e1d1a`, `colorScheme: "dark"`) with warm parchment text and teal/terracotta accents (no neon green).
  - Wired fixed `Map`-backed command table (`help`, `ls`, `open <slug>`, `cd ..`, `whoami`, `clear`, `exit`; Tab completion; Up/Down history recall) plus unlisted commands (`git log`, `fps`, `fill` calling `playTomFill()`); zero `eval`, zero `innerHTML`.
  - Added interactive `LaptopObject` with subtle `$_` cue (no spoiling hint text) opening the terminal on triple-tap within `1.2s`, global `sudo` typing listener (ignoring editable fields and modifier combos), `Esc` closing the terminal before the open panel, and focus preservation/restoration across terminal and desk exits.
  - Verified `npm run typecheck`, `npm run lint` (0 errors, 5 pre-existing `no-img-element` warnings), and `npm run build` (static export); verified live browser UX at `1280×720` and `360×780` (`sudo`, `help`, `open sat` + Tab + Enter, `cd ..`, `ArrowUp` history, `ls`, `whoami`, `git log` with 11 rows and zero emails during browser check — regenerated to 13 rows after committing Phase 3 work, live `fps` gauge rendering `60 fps` / `16.7 ms`, `fill`, sequential `Esc` focus restoration, Laptop triple-tap + `exit`, and mobile zero horizontal overflow). Note: `colorScheme: "dark"` scrollbar polish was rebuilt cleanly after the screenshot check; the sandboxed browser could not run `page.evaluate`/`document.fonts`/`networkRequests()` or verify real audible Web Audio speaker output (confirmed no errors and Python server returned 200/304 for all assets, loading `JetBrains Mono` woff2 only after terminal open).
- **Phase 4 (Polish and demo):**
  - Lazy-loaded `CommitHeatmap` and `FpsComparisonChart` with `next/dynamic` (SSR preserved) in `src/components/desk-portfolio.tsx` to split the ~201 KB chart chunk out of `/`.
  - Fixed `TerminalFpsGauge` (`src/components/terminal-fps-gauge.tsx`) `accessibility.formatValue` so the screen-reader table prints the exact `centerValue` (`60 fps`) instead of multiplying by `1.2` (`72 fps`).
  - **Lighthouse mobile** (run on static export `out/`):
    - `/` — Performance **100** (up from 92; TBT `330 ms → 30 ms`), Accessibility **100**, Best Practices **100**, SEO **100**, CLS `0`, FCP/LCP `1.1 s`.
    - `/work/sat-sa/` — Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100**, CLS `0`, TBT `50 ms`, FCP/LCP `1.1 s`.
    - `/about/` — Performance **95**, Accessibility **100**, Best Practices **100**, SEO **100**, CLS `0.005`, TBT `240 ms`.
    - `/work/esol-fps/` — Performance **99**, Accessibility **100**, Best Practices **100**, SEO **100**, CLS `0`, TBT `100 ms`.
    *(Note: the 1-line dynamic `TerminalFpsGauge` `formatValue` fix was rebuilt and Playwright-verified afterward; `/` initial bundle does not include `TerminalFpsGauge`.)*
  - **Full Chromium walkthrough (`phase4_walkthrough.webm`, 5.7 MB):** Verified `0` console errors, `0` page errors, `0` HTTP `>=400` responses; `desktop 1280×720` (`scrollWidth/Height` `1280×720`); `document.fonts` contains only *Bricolage Grotesque* + *Work Sans* on `/` and adds *JetBrains Mono* strictly after opening the terminal; Headphones non-clickable (`DIV`, `pointer-events: none`); `SAT-SA` opens via click, Enter, and `open sat-sa` (`Tab` completed) and closes via Close button (`0, 0, 0, 0` px delta back to original spot), `Esc`, browser Back, and `cd ..` with focus restored; direct reload of `/work/sat-sa/` stays open; rapid double-click + mid-flight `Esc` + reopen leaves 1 clean dialog; dock switching renders both Bklit charts; sequential `Esc` closes terminal before panel; Laptop triple-tap + `exit` restores focus to Laptop; `git log` contains zero `@` emails; Drumsticks label toggles on tap; mobile `360×780` has `scrollWidth = 360` across `/`, `/work/sat-sa/`, `/about/`, `/work/esol-fps/`, and with the terminal open; `reducedMotion: "reduce"` opens/closes and restores focus cleanly.
  - Regenerated `src/data/git-log.json` (`15` commits, no emails; the final `docs:` commit follows it) and opened the pull request from `v2` to `main` (not merged, no production deploy).

## Decisions locked
- **Repo:** `pranjal-is-afk/This-is-Agentic-Coding` (`v2` branch).
- **Real project name:** `BLING CHAOS` (replaces placeholder "Grace"); slug `bling-chaos`.
- **Contact email:** `pranjalthakur.cse@outlook.com`.
- **Typography:** *Bricolage Grotesque* + *Work Sans* (*JetBrains Mono* loaded strictly inside `desk-terminal.tsx` with `preload: false`).
- **Kokonut `Morph Popover`:** Skipped.
- **Headphones / Edit and mix:** Non-clickable and hidden until real before/after audio samples exist.
- **Git authors:** `pranjal-is-afk`, `dynosource`, `DynosusXD`.

## Open items / notes for review
- **Case-study copy:** Approved on `2027-01-01`; `draftNote` removed (PR #2 merged at `9410d97`).
- **`BLING CHAOS` live link:** `https://pranjal-is-afk.github.io/Bling-Chaos-Demo-/` (verified `HTTP/2 200`).
- **Personalized laptop (`public/desk/laptop.webp`):** Patched all typos on `lap.png` programmatically with Pillow (`Pranjal Thakur`, `esol.fps`, `Terminal`, `Drum Fill`, `$ cat pranjal_ascii.txt`, `$_`, `caps lock`, plus warm brass dot next to `Bling Chaos` — zero new AI generation), removed the isolated corner sparkle, cropped symmetrically (`723×751`, stripped metadata WebP). Note: `BRIEF.md` originally forbade AI-generated images, updated here explicitly per Pranjal's request.
- **Edit and mix + Headphones:** Unlocked! Removed the two duplicate MP3 files with project names from `public/desk/` (note: earlier git history still contains those two filenames on `main`, though they are gone from `HEAD` and future deploys). Built `src/components/edit-and-mix-player.tsx` + `/edit-and-mix/` with neutral label (`Guitar sample · 24 Apr 2025 · 163 BPM`), synced dual-`<audio>` A/B toggle, real Web Audio decoded 88-bar waveforms (`public/audio/before.mp3`, `public/audio/after.mp3`, `1:50`), keyboard scrubbing, and terminal `open edit-and-mix` / `ls` integration.
- **Cloudflare deploy fix:** Build log showed Cloudflare ran `npx wrangler deploy` (Workers build) instead of Pages static deploy, causing Wrangler to auto-run `@opennextjs/cloudflare migrate` (SSR) and crash on missing `.next/standalone`. Added `wrangler.jsonc` configured for **Workers Static Assets** (`directory: "./out"`, `html_handling: "force-trailing-slash"`, `not_found_handling: "404-page"`).
- **Real-speaker Web Audio check:** Deferred until after live Cloudflare deployment.

## Status
- PR #1 (`442a8da`), PR #2 (`9410d97`), and PR #3 (`136fd1d`) merged to `main`.
- `wrangler.jsonc` fix, patched `laptop.webp`, duplicate MP3 cleanup, and Edit and mix panel pushed on `v2` (PR #4 opened; merging to `main` triggers Cloudflare deploy).
