# AGENTS.md

Short operating rules for Pranjal Thakur's portfolio (`This-is-Agentic-Coding`). Full build brief lives in [BRIEF.md](./BRIEF.md).

## Git rules
- All work goes on branch `v2`. `main` holds `LICENSE` and `BRIEF.md`.
- Small conventional commits (`feat:`, `fix:`, `chore:`, `docs:`).
- Push `v2` at the end of every phase.
- Never force-push, rebase, or squash pushed commits.
- Never commit secrets, emails, or original unstripped photos (only local `rembg` cut-outs with EXIF stripped).
- Finish with a pull request from `v2` to `main` (do not merge or deploy to production).

## Motion rules
- Everything grows from what was touched and returns to it.
- Keep the desk mounted at all times. No page reloads, no loading curtain, no route-level page transitions.
- Cards are real `<a href="/work/<slug>">` links; intercept clicks and drive state with the History API (`pushState` on open, `replaceState` on dock switch, `popstate` on Back) so direct loads arrive already open.
- Opening uses `motion/react` `layoutId` spring (`{ type: "spring", visualDuration: 0.45, bounce: 0.15 }`). Body text fades in after the shape settles.
- Choosing a docked card swaps case studies in place.
- Reverse identically from every exit: close button, `Esc`, browser Back, phone swipe-down, and `cd ..` (Phase 3). Always restore focus to the active card on close.
- Interruptible: mid-flight input retargets immediately; nothing queues.
- Nothing moves until the visitor acts.
- Wrap root in `<MotionConfig reducedMotion="user">` and crossfade when reduced motion is enabled.
- Animate `transform` and `opacity` only; fade a ready-made shadow layer instead of animating `box-shadow`.
- Wrap SVGs in HTML elements before `layoutId`; use `layoutScroll` on scrolling containers and `layoutRoot` on fixed ones; put `borderRadius` in `style`; add `layout` on children; no CSS transitions on Motion elements.

## Content hard rules
- Real data only. No invented numbers, testimonials, logos, or claims.
- Do not call anything finished, deployed, or award-winning unless Pranjal confirms it.
- Never show roll number, college email, phone number, grades, client project names, or vulnerability details of any real system.
- No stock or AI-generated images. An empty section is better than a placeholder.
- Headphones stay non-clickable until real before/after audio samples are supplied.
- Monospace (`JetBrains Mono`) is reserved strictly for the terminal.
- Avoid generated-site defaults: all-caps eyebrow labels, fade-up on every section, identical rounded cards, gradient washes, neon hacker green.
- Only one phase per conversation; update `PROGRESS.md` at the end of each phase.
