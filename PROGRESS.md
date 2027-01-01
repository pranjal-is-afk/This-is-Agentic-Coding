# PROGRESS.md

## Done
- **Phase 0 (Look and plan):** Checked `node` (`v22.23.5`), `git` (`2.56.1`), and `gh` (`2.103.3`, authenticated as `pranjal-is-afk`). Studied `kiabai.me` in the browser and checked current docs for Motion, Bklit UI, and Kokonut UI.
- **Phase 1 (Prove the motion):** Repo setup (`BRIEF.md` on `main`, branch `v2`), `AGENTS.md`, `.gitignore`, Next.js `16.5.3` static export + React `19.3.1` + TypeScript `6.0.3` + Tailwind v4 + `motion` `15.1.0`, Pairing B fonts (*Bricolage Grotesque* + *Work Sans*), warm daylight desk, `layoutId` spring morph (`visualDuration: 0.45, bounce: 0.15`), dock switcher, History API + static `/work/<slug>/` routes, all exits with focus restoration, mobile swipe-down drag handle, and `<MotionConfig reducedMotion="user">` crossfade.
- **Phase 2 (Fill the desk):**
  - Expanded `src/data/projects.ts` with all 5 projects (`SAT-SA` largest, `Bridger`, `esol.fps`, `DupClean`, `BLING CHAOS`) + `ABOUT_CONTENT`, drafting Problem / What I built / What I learned from real repo READMEs and `Bling-Chaos-Demo-` source files.
  - Added `src/components/cover-previews.tsx` with all 5 under-1s micro-previews (hover/focus on desktop, plays on open on phone): SAT-SA missing-tick outline, Bridger EN/DE flip, DupClean two-tile merge, esol.fps settling frame-time spikes, BLING CHAOS bracelet turn.
  - Added `src/app/about/page.tsx` and static routes for all 5 projects (`/work/sat-sa`, `/work/bridger`, `/work/esol-fps`, `/work/dupclean`, `/work/bling-chaos`, `/about`).
  - Added optimized, metadata-free WebP cut-outs under `public/desk/` (cropped + tiny isolated corner sparkle blobs removed via connected-components filter):
    - `notebook.webp` (334×452, from `notepad_and_pen.png`) → interactive Notebook opening `/about/`
    - `mouse.webp` (238×386, from `mouse.png`) → beside `esol.fps`
    - `laptop.webp` (588×409, from `drumsticks.png`, which actually shows a clean closed silver laptop lid)
    - Kept **Drumsticks** (with hover twitch + Web Audio tom fill `src/lib/audio.ts`) and **Headphones** (strictly non-clickable until audio samples exist) as plain labeled shapes; skipped typo-ridden `lap.png` and watermarked wood-bg `headphones.png`.
  - Installed `@bklit/heatmap-chart`, `@bklit/bar-chart`, and `@bklit/y-axis` via shadcn CLI (`components.json`, `src/lib/utils.ts`), overriding `:root` `--chart-*` tokens to match the desk palette (zero purple/neon defaults).
  - Saved real aggregated commit counts (dates & counts only, ZERO emails) in `src/data/commits.json` across `sat-sa` (3), `Bridger` (4), `DupClean` (4), and `Bling-Chaos-Demo-` (5) matching `pranjal-is-afk`, `dynosource`, `DynosusXD` (`16` commits on `5` active days in Jun–Dec 2026).
  - Built `src/components/portfolio-charts.tsx`: `CommitHeatmap` inside About and `FpsComparisonChart` inside `esol.fps` plotting the exact 6 supplied Valorant readings (`1920×1080`, Skirmish mode / The Range: before `20, 24, 32, 28, 26, 36`, after `82, 90, 95, 92, 100, 96`).
  - Verified desktop `1280×720` fits all 5 cards + all 5 objects cleanly (`scrollHeight: 720, scrollWidth: 1280`), mobile `360×780` zero horizontal overflow (`360/360`), zero console errors, zero failed HTTP requests under both `reducedMotion="no-preference"` and `"reduce"`, all exits, focus restoration, drumsticks tap, direct reloads, and both Bklit SVG charts rendered cleanly.

## Decisions locked
- **Repo:** `pranjal-is-afk/This-is-Agentic-Coding` (`v2` branch).
- **Real project name:** `BLING CHAOS` (replaces placeholder "Grace"); slug `bling-chaos`.
- **Contact email:** `pranjalthakur.cse@outlook.com`.
- **Typography:** *Bricolage Grotesque* + *Work Sans* (*JetBrains Mono* strictly for Phase 3 terminal).
- **Kokonut `Morph Popover`:** Skipped.
- **Headphones / Edit and mix:** Non-clickable and hidden until real before/after audio samples exist.
- **Git authors:** `pranjal-is-afk`, `dynosource`, `DynosusXD`.

## Open items / notes for review
- **Approve drafted case-study copy** in `src/data/projects.ts` for `SAT-SA`, `Bridger`, `DupClean`, `esol.fps`, and `BLING CHAOS`.
- **`BLING CHAOS` deployment link:** `https://pranjal-is-afk.github.io/Bling-Chaos-Demo-/` (and double-slash variant) returned HTTP **404** when checked (GitHub Pages API also returned 404), so it is not listed as live yet. Also its README is still default Next.js boilerplate.
- **Real overhead photos:** Current cut-outs (`mouse.webp`, `notebook.webp`, `laptop.webp`) had faint isolated corner sparkle blobs stripped cleanly; replace them (plus add real drumsticks and headphones photos if desired) once photographed.

## Next (Phase 3 — Terminal)
- Load `JetBrains Mono` strictly inside the terminal component.
- Add subtle `$_` cue on the Laptop cut-out; open on typing `sudo` anywhere or tapping the Laptop three times.
- Implement fixed-table commands (`help`, `ls`, `open <slug>`, `cd ..`, `whoami`, `clear`, `exit`; Tab completion, Up history) plus unlisted commands (`git log` from committed script-generated JSON with no emails, `fps` live Bklit `@bklit/gauge-chart`, `fill` calling `playTomFill()`).
- Ensure `Esc` closes the terminal before the open panel; no `eval`, no `innerHTML`.
