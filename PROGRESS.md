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

## Decisions locked
- **Repo:** `pranjal-is-afk/This-is-Agentic-Coding` (`v2` branch).
- **Real project name:** `BLING CHAOS` (replaces placeholder "Grace"); slug `bling-chaos`.
- **Contact email:** `pranjalthakur.cse@outlook.com`.
- **Typography:** *Bricolage Grotesque* + *Work Sans* (*JetBrains Mono* loaded strictly inside `desk-terminal.tsx` with `preload: false`).
- **Kokonut `Morph Popover`:** Skipped.
- **Headphones / Edit and mix:** Non-clickable and hidden until real before/after audio samples exist.
- **Git authors:** `pranjal-is-afk`, `dynosource`, `DynosusXD`.

## Open items / notes for review
- **Drafted case-study copy:** On **hold** per Pranjal (keep `draftNote` visible until approved).
- **`BLING CHAOS` Netlify URL:** `https://bling-chaos-demo.netlify.app` added to `projects.ts`; returned HTTP **401** (`app.netlify.com/edge-access` login wall) when checked on `2027-01-01` — Pranjal will want to make the Netlify site public before sharing widely.
- **Real overhead photos:** `sony.png` and `american_maple.png` look like clean product cut-outs; swap all 5 with overhead personal photos whenever ready (note `lap.png` was skipped due to typos).

## Next (Phase 4 — Polish and demo)
- Run full `Done means` checklist (click / Enter / `open sat-sa` and Close / Esc / Back / `cd ..` with focus restoration, reload `/work/sat-sa`, rapid double-click interruption, keyboard-only navigation, `360 px` zero sideways scroll, reduced motion on, zero console errors, Lighthouse mobile performance 90+ / accessibility 95+).
- Record a full walkthrough demo and provide the local URL.
- Re-run `npm run git-log` if new commits land, push `v2`, and open a pull request from `v2` to `main` (do not merge or deploy to production).
- Offer a Vercel preview; no production deploy.
