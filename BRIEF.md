# Portfolio: build brief

You are building Pranjal Thakur's personal portfolio. Read this whole file, do only the phase I ask for, and stop at the end of it.

## Start from zero

This is a new site. Do not borrow design, layout, colors or code from any older project of mine. The repos listed under Content are only sources of facts.

Inspiration is https://kiabai.me (a pool seen from above: tap a floating icon, the camera glides to that project, docked floats switch between case studies). Borrow one principle: the visitor stays in one world, and the thing they touch carries them into its content and back. Do not copy its look, code, text or assets. No WebGL needed.

## The idea

The site is my desk, seen from above. My real things, photographed and cut out, set the scene. Each project lies on the desk as a card. Tapping a card lifts it off the desk and opens it into the case study. Back sets it down exactly where it was.

```
DESK  /                                OPEN  /work/sat-sa
+----------------------------------+   +----+---------------------------+
| Pranjal Thakur        (notebook) |   | [] | SAT-SA  (was the card)    |
|  [ SAT-SA ]         (headphones) |   | [] |                           |
|            (laptop)  [ Bridger ] |   | [] |  case study               |
|  [esol.fps] (mouse)              |   | [] |                           |
|  (sticks)   [DupClean] [ Grace ] |   | [] |                           |
+----------------------------------+   +----+---------------------------+
   [ ] project card   ( ) my object      ^ dock: the other cards
```

On phones the desk is a tall strip you scroll, the open panel is full screen and the dock is a bottom row.

Each object has one job (confirm with me which ones I really own):

- Laptop: holds the terminal.
- Drumsticks: twitch on hover, play a short tom fill on tap.
- Headphones: open Edit and mix, once it has samples.
- Mouse: sits with the esol.fps card.
- Notebook: opens About.

Photos: I shoot them from straight above, in daylight, on a plain sheet. You remove the backgrounds locally with `rembg`, strip metadata (phone photos can carry location) and commit only the cut-outs. Until then use plain labeled shapes. No stock or AI-generated images.

## Motion rules

1. Everything grows from what was touched and returns to it.
2. The desk stays mounted. No page loads, no loading curtain.
3. Opening: the card lifts (slight scale, deeper shadow), then morphs into the panel (Motion `layoutId`; spring, `visualDuration: 0.45`, `bounce: 0.15`). Text fades in once the shape settles.
4. Choosing a docked card swaps case studies in place.
5. Back is the same motion reversed from every exit: close button, Esc, browser Back, swipe down on phones, and `cd ..`. Focus returns to the card.
6. Interruptible: a second input mid-flight retargets. Nothing queues.
7. Nothing moves until the visitor does something.
8. Reduced motion: use `<MotionConfig reducedMotion="user">` (the default is "never") and crossfade.
9. Hold 60 fps on a mid-range phone. Fade in a ready-made shadow layer instead of animating `box-shadow`.

## Covers

On hover or keyboard focus (on phones, as the card opens), each card previews what the project does, in under a second:

- SAT-SA: a row of alert ticks with one missing; the gap gets outlined.
- Bridger: a short line flips between two languages.
- DupClean: two identical file tiles merge into one.
- esol.fps: a jagged frame-time line settles.
- Grace: the bracelet turns a few degrees.

## Look

Take the colors from my photos, so the site looks like my desk. Show me two typeface pairings in Phase 0, each with a reason; monospace only inside the terminal. Card size follows importance. Avoid generated-site defaults: all-caps eyebrow labels, fade-up on every section, identical rounded cards, gradient washes, neon hacker green.

## Content

One typed data file, so a new project is one entry. Draft each case study from its README (problem, what I built, what I learned) and let me approve the words.

- SAT-SA (largest card): offline, air-gapped supervisory analytics for SOC data. Smart India Hackathon 2026, NCIIPC problem #26157; I led the team. github.com/pranjal-is-afk/sat-sa
- Bridger: command-line translator that keeps the tone (Python, Gemini API). github.com/DynosusXD/Bridger
- DupClean: PowerShell tool that finds byte-identical files. github.com/pranjal-is-afk/DupClean
- esol.fps: my gaming and PC optimization brand and its "Maximum FPS" guide. Ask me for the link.
- Grace: jewelry store front with a scroll-driven 3D bracelet (vanilla JS, three.js). Ask me for the repo.
- Edit and mix: video editing and mixing for musicians and creators. Show it only when I give you samples, with a before/after audio toggle and waveform.
- About: lead with what I do (software, PC optimization, editing and mixing). Then General Manager at Valcaoz Esports, six months as General Manager at BKC Sports, McKinsey Forward, CS50, interest in technology policy and fintech regulation, drums and music production. Last line: B.Tech CSE (AI/ML), Rungta International Skills University.
- Contact: github.com/pranjal-is-afk, linkedin.com/in/pranjal1205nvm, and an email (ask me which).

Hard rules: no invented numbers, testimonials, logos or claims. Don't call anything finished, deployed or award-winning unless I confirm it. Never show my roll number, college email, phone, grades, client project names, or vulnerability details of any real system. An empty section is better than a placeholder.

## Terminal easter egg

Opens when a visitor types `sudo` anywhere, or taps the laptop three times. The only hint is a small `$_` on the laptop screen.

- It drives the same desk: `help`, `ls`, `open sat-sa` (same motion), `cd ..`, `whoami`, `clear`, `exit`. Tab completes, Up recalls.
- Left out of `help`:
  - `git log`: this site's own history (hash, date, subject; no emails). Generate the JSON with a script and commit it, since CI clones are often shallow.
  - `fps`: a live frame-rate gauge.
  - `fill`: the drumsticks play the tom fill (Web Audio).
- Commands come from a fixed table. No `eval`, no `innerHTML`. Esc closes the terminal before the panel.

## Stack

Next.js App Router with static export, TypeScript, Tailwind v4, shadcn CLI, latest stable versions. Read each library's current docs before using it (motion.dev/llms.txt, kokonutui.com/llms.txt, Bklit's docs). Don't write APIs from memory.

- Motion (`motion/react`): `layoutId`, `AnimatePresence`, `LayoutGroup`.
- Bklit UI (`npx shadcn@latest add @bklit/<chart>`), real data only, three at most: a commit heatmap across the project repos above (ask which author names are mine), the `fps` gauge, and a before/after FPS bar for esol.fps only if I give you benchmark numbers.
- Kokonut UI (registry `"@kokonutui": "https://kokonutui.com/r/{name}.json"`), three at most, only where one does a job, such as Morph Popover for object labels. Restyle to the site's colors.

Traps to avoid:

- Each card is a real link to `/work/<slug>`. Intercept the click and drive open/closed with the History API while the desk stays mounted, so browser Back plays the reverse motion. Don't use route-level page transitions. A direct load arrives already open.
- Motion layout animations don't work on SVG elements. Wrap any SVG in an HTML element and morph that.
- Use `layoutScroll` on scrolling containers and `layoutRoot` on fixed ones. Set `borderRadius` in `style` and give children `layout` so nothing stretches. No CSS transitions on motion elements.

## Git

A fresh repo, with history from the first commit:

```
git init -b main
git add BRIEF.md
git commit -m "chore: start portfolio from the brief"
gh repo create portfolio --private --source=. --remote=origin --push
git switch -c v2
```

If `gh` is missing or logged out, stop and tell me.

- All work goes on `v2`. Small conventional commits. Push at the end of every phase.
- Never force-push, rebase or squash pushed commits, or commit secrets or original photos.
- Finish with a pull request from `v2` to `main`. I merge it.

## Phases

Stop after each one. From Phase 1 on, end by updating PROGRESS.md (done, next, decisions) so a new conversation can resume.

0. **Look and plan, no code.** Check node, git and gh. In the browser, record kiabai.me: tap, glide, switch, back. If WebGL2 fails, use the clips at https://www.awwwards.com/sites/kia-bai-portfolio. Give me an implementation plan with a motion map (trigger, what moves, how it reverses), a shot list for my photos, two type pairings and your questions.
1. **Prove the motion.** Git setup, AGENTS.md (short: git rules, motion rules, content hard rules), desk with placeholder shapes, two cards, open and close through every exit, reduced motion. Show a browser recording. I judge the feel before you build anything else.
2. **Fill the desk.** All content, my photos, covers, dock, charts, phone layout.
3. **Terminal.**
4. **Polish and demo.** Run the checks below, record a full walkthrough, give me the local URL, open the pull request. Offer a Vercel preview; no production deploy.

## Done means

- SAT-SA opens by click, Enter and `open sat-sa`, and closes by button, Esc, browser Back and `cd ..`, each time back to the same spot on the desk with focus on it.
- Reloading `/work/sat-sa` stays open. Double-clicking mid-animation breaks nothing.
- The whole site works without a mouse (Tab or arrows between cards, Enter to open), at 360 px with no sideways scroll, and with reduced motion on.
- No console errors. Lighthouse mobile: performance 90+, accessibility 95+.
- Say what you verified and what you could not.

## Quota

I'm on the free tier. One phase per conversation, no subagents except browser checks, no image generation, no `/swarm`.
