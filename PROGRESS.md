# PROGRESS.md

## Done
- **Phase 0 (Look and plan):** Checked `node` (`v22.23.5`), `git` (`2.56.1`), and `gh` (`2.103.3`, authenticated as `pranjal-is-afk`). Studied `kiabai.me` in the browser (WebGL2 loaded, 0 errors; borrowed single-world, morph-from-touched, dock-switch, exact-return principle). Checked current docs for Motion, Bklit UI, and Kokonut UI.
- **Phase 1 (Prove the motion):**
  - Committed `BRIEF.md` on `main` (`2451785`) and created branch `v2` in `pranjal-is-afk/This-is-Agentic-Coding`.
  - Added concise `AGENTS.md` (git, motion, and content hard rules) and `.gitignore`.
  - Scaffolded Next.js `16.5.3` (App Router, `output: "export"`, `trailingSlash: true`), React `19.3.1`, TypeScript `6.0.3`, Tailwind CSS v4, and `motion` `15.1.0`.
  - Built overhead desk (`src/components/desk-portfolio.tsx`, `src/data/projects.ts`) with Pairing B fonts (*Bricolage Grotesque* + *Work Sans*; *JetBrains Mono* deferred until Phase 3 terminal), warm matte desk palette, ready-made shadow layers faded by `opacity`, 5 plain placeholder shapes (`Headphones` non-clickable), and 2 real `<a href="/work/<slug>/">` cards (`SAT-SA` largest, `Bridger` smaller).
  - Implemented `layoutId` spring morph (`visualDuration: 0.45, bounce: 0.15`), body text fade-in after settle, in-place dock switching (left vertical rail on desktop, bottom row on phones), History API (`pushState` open, `replaceState` dock switch, `popstate` Back), direct-load static `/work/sat-sa/` & `/work/bridger/` routes, mobile drag-handle swipe-down (`drag="y"` outside `layoutId`), explicit `Enter` + arrow-key nav, `Escape`, `Close`, focus restoration, `inert` background desk, `src/app/icon.svg`, and `<MotionConfig reducedMotion="user">` crossfade.
  - Verified with `tsc --noEmit`, `eslint .`, `next build`, headless Chromium Playwright (`no-preference` + `reduce`: 0 console errors, 0 failed HTTP requests, all exits, focus return, direct reload, rapid double-click/interrupt, 360×780 overflow `360/360`, pixel-locked reverse morph trace), and browser subagent screenshots.

## Decisions locked
- **Repo:** `pranjal-is-afk/This-is-Agentic-Coding` (`main` has `LICENSE` + `BRIEF.md`; all build commits go on `v2`).
- **Typography:** Pairing B — *Bricolage Grotesque* (display/titles), *Work Sans* (UI/body), *JetBrains Mono* (terminal only, added in Phase 3).
- **Kokonut `Morph Popover`:** Skipped (it is built as a button-to-form popover); use lightweight `motion/react` labels/popovers if needed.
- **Headphones / Edit and mix:** Non-clickable and hidden per PRD until real before/after audio samples are provided.
- **Git author names for Phase 2 commit heatmap:** `pranjal-is-afk`, `dynosource`, `DynosusXD`.
- **Links saved for Phase 2:**
  - `esol.fps`: `https://esolfps.gumroad.com/`
  - `Grace`: `https://github.com/pranjal-is-afk/Bling-Chaos-Demo-` (repo was empty / HTTP 409 on 2026-12-31; deployment URL pending)
- **esol.fps FPS samples saved (real data only — do NOT extrapolate synthetic points):**
  - Before: `20, 24, 32, 28, 26, 36`
  - After: `82, 90, 95, 92, 100, 96`
  - Need game / resolution / test scenario label before charting.

## Phase 2 image QA (uploaded 2026-12-31, NOT committed yet)
- `mouse.png`: clean overhead photo, slate-teal & muted orange accents — usable for Phase 2 (`rembg` + EXIF strip).
- `notepad_and_pen.png`: crisp cut-out aesthetic; confirm whether to keep the "code tantra SEA" joke or swap for a plain photo.
- `drumsticks.png`: wrong file — actually shows a closed silver laptop lid with a robot icon (need drumsticks photo).
- `lap.png`: edited/AI-style image with garbled text ("Pravjal Thakur", "exct.fps", "cape look", "S_Terminal", "Sinm Flll") — needs replacement per PRD.
- `headphones.png`: wood desk background with a Gemini sparkle watermark (bottom-right) — AI-generated, cannot use per PRD.

## Next (Phase 2 — Fill the desk)
- Remind Pranjal for:
  1. Finished GitHub project links (including `Bling-Chaos-Demo-` once pushed and Grace live URL).
  2. Public contact email (never college email).
  3. Real overhead replacement photos (drumsticks, laptop, headphones if desired) — or keep plain shapes until supplied.
  4. Game/resolution/test scenario label for the 6 real FPS before/after readings.
  5. Approval to read READMEs of `sat-sa`, `Bridger`, `DupClean`, and `Bling-Chaos-Demo-` to draft case studies, plus confirmation of any finished/deployed/award-winning claims.
- Build full desk with all 5 project cards, cover micro-previews, dock rail, phone layout, real cut-outs (`rembg` + EXIF strip), About notebook panel, and Bklit heatmap (+ optional 6-point FPS bar chart).
