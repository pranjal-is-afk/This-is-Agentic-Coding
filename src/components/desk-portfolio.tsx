"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useDragControls,
  useReducedMotion,
} from "motion/react";
import {
  DESK_OBJECTS,
  PROJECTS,
  getProjectBySlug,
  parseProjectSlugFromPath,
  type ProjectEntry,
  type ProjectSlug,
} from "@/data/projects";

const MORPH_SPRING = {
  type: "spring" as const,
  visualDuration: 0.45,
  bounce: 0.15,
};

const QUICK_LIFT_SPRING = {
  type: "spring" as const,
  visualDuration: 0.2,
  bounce: 0.1,
};

const FADE_OUT = { duration: 0.16, ease: "easeOut" as const };

interface HistoryDeskState {
  deskEntry?: boolean;
  depth?: number;
}

interface DeskPortfolioProps {
  initialSlug: ProjectSlug | null;
}

function getLayoutTransition(shouldReduceMotion: boolean | null) {
  return shouldReduceMotion ? { duration: 0 } : MORPH_SPRING;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 10L10 4M10 4H5M10 4V9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeskObjectShape({
  label,
  note,
  radiusPx,
  className,
}: {
  label: string;
  note: string;
  radiusPx: number;
  className: string;
}) {
  return (
    <div
      className={`pointer-events-none flex select-none flex-col justify-between border border-dashed border-line bg-shape/80 px-4 py-3 text-ink-muted ${className}`}
      style={{ borderRadius: radiusPx === 999 ? 28 : radiusPx }}
      aria-label={`${label} — ${note}`}
    >
      <span className="font-display text-sm font-medium text-ink/75">
        {label}
      </span>
      <span className="mt-1 text-xs leading-snug text-ink-muted">{note}</span>
    </div>
  );
}

function ProjectCard({
  project,
  mode,
  isLargest,
  shouldReduceMotion,
  registerRef,
  onOpen,
  onKeyMove,
}: {
  project: ProjectEntry;
  mode: "desk" | "dock";
  isLargest: boolean;
  shouldReduceMotion: boolean | null;
  registerRef: (slug: ProjectSlug, el: HTMLAnchorElement | null) => void;
  onOpen: (slug: ProjectSlug, mode: "desk" | "dock") => void;
  onKeyMove: (e: KeyboardEvent<HTMLAnchorElement>, slug: ProjectSlug) => void;
}) {
  const [engaged, setEngaged] = useState(false);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpen(project.slug, mode);
  };

  const borderRadius = mode === "dock" ? 12 : project.radiusPx;
  const isDock = mode === "dock";

  return (
    <a
      ref={(el) => registerRef(project.slug, el)}
      href={`/work/${project.slug}/`}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (
          e.key === "Enter" &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          onOpen(project.slug, mode);
          return;
        }
        onKeyMove(e, project.slug);
      }}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      className={
        isDock
          ? "group block w-full shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
          : "group block h-full w-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      }
      aria-label={
        isDock
          ? `Switch to ${project.title}`
          : `Open ${project.title}: ${project.tagline}`
      }
    >
      <motion.div
        layoutId={shouldReduceMotion ? undefined : `card-${project.slug}`}
        transition={{
          layout: getLayoutTransition(shouldReduceMotion),
          scale: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
          y: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : engaged
              ? { scale: isDock ? 1.03 : 1.015, y: isDock ? -1 : -3 }
              : { scale: 1, y: 0 }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.99, y: 0 }}
        style={{ borderRadius }}
        className={`relative flex h-full w-full flex-col justify-between border border-line bg-card text-left shadow-card-rest ${
          isDock
            ? "min-h-[54px] px-3.5 py-2.5 md:min-h-[78px] md:px-3 md:py-3"
            : isLargest
              ? "min-h-[196px] p-6 md:min-h-0 md:p-7"
              : "min-h-[144px] p-5 md:min-h-0 md:p-5"
        }`}
      >
        {/* Ready-made shadow layer faded by opacity — never animate box-shadow */}
        <motion.div
          aria-hidden="true"
          style={{ borderRadius }}
          animate={{ opacity: engaged ? 1 : 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 shadow-card-lifted"
        />

        <motion.div
          layout={shouldReduceMotion ? false : "position"}
          className="relative z-10 flex items-start justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={
                isDock
                  ? "inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  : "inline-block h-3 w-3 shrink-0 rounded-full"
              }
              style={{ backgroundColor: project.accentHex }}
            />
            <span
              className={`font-display font-semibold tracking-[-0.02em] text-ink ${
                isDock
                  ? "text-sm md:text-[15px]"
                  : isLargest
                    ? "text-3xl md:text-4xl"
                    : "text-xl md:text-2xl"
              }`}
            >
              {isDock ? project.dockLabel : project.title}
            </span>
          </div>

          {!isDock && (
            <span className="shrink-0 pt-1 text-xs text-ink-muted">
              {project.role}
            </span>
          )}
        </motion.div>

        {!isDock && (
          <motion.div
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 mt-6 flex flex-col gap-2"
          >
            <p
              className={`max-w-[42ch] leading-relaxed text-ink/85 ${
                isLargest ? "text-base md:text-[17px]" : "text-sm md:text-[15px]"
              }`}
            >
              {project.tagline}
            </p>
            <div className="flex items-center justify-between gap-3 pt-1 text-xs text-ink-muted">
              <span>{project.context}</span>
              <span className="shrink-0 font-medium text-ink/80">Open</span>
            </div>
          </motion.div>
        )}

        {isDock && (
          <motion.span
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 mt-1 hidden text-[11px] leading-tight text-ink-muted md:block"
          >
            {project.role}
          </motion.span>
        )}
      </motion.div>
    </a>
  );
}

export function DeskPortfolio({ initialSlug }: DeskPortfolioProps) {
  const [activeSlug, setActiveSlug] = useState<ProjectSlug | null>(initialSlug);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const dragControls = useDragControls();

  const deskCardRefs = useRef<Partial<Record<ProjectSlug, HTMLAnchorElement | null>>>({});
  const dockCardRefs = useRef<Partial<Record<ProjectSlug, HTMLAnchorElement | null>>>({});
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelBodyRef = useRef<HTMLDivElement | null>(null);

  const lastActiveSlugRef = useRef<ProjectSlug | null>(initialSlug);
  const wasOpenRef = useRef<boolean>(initialSlug !== null);
  const pendingBackRef = useRef(false);
  const reopenedSlugRef = useRef<ProjectSlug | null>(null);

  const registerDeskRef = useCallback(
    (slug: ProjectSlug, el: HTMLAnchorElement | null) => {
      deskCardRefs.current[slug] = el;
    },
    []
  );

  const registerDockRef = useCallback(
    (slug: ProjectSlug, el: HTMLAnchorElement | null) => {
      dockCardRefs.current[slug] = el;
    },
    []
  );

  const openProject = useCallback(
    (slug: ProjectSlug, source: "desk" | "dock") => {
      if (activeSlug === slug) return;

      lastActiveSlugRef.current = slug;
      setActiveSlug(slug);

      if (typeof window === "undefined") return;
      const targetPath = `/work/${slug}/`;

      if (pendingBackRef.current) {
        // User reopened mid-back-pop; restore cleanly once popstate settles.
        reopenedSlugRef.current = slug;
        return;
      }

      if (source === "desk" || activeSlug === null) {
        const nextState: HistoryDeskState = { deskEntry: true, depth: 1 };
        if (window.location.pathname !== targetPath) {
          window.history.pushState(nextState, "", targetPath);
        }
      } else {
        const prev = (window.history.state as HistoryDeskState | null) ?? {};
        const nextState: HistoryDeskState = {
          deskEntry: true,
          depth: prev.depth && prev.depth > 0 ? prev.depth : 1,
        };
        if (window.location.pathname !== targetPath) {
          window.history.replaceState(nextState, "", targetPath);
        }
      }
    },
    [activeSlug]
  );

  const closeProject = useCallback(() => {
    if (activeSlug === null) return;

    lastActiveSlugRef.current = activeSlug;
    setActiveSlug(null);

    if (typeof window === "undefined") return;
    if (reopenedSlugRef.current !== null) {
      reopenedSlugRef.current = null;
      return;
    }

    const state = window.history.state as HistoryDeskState | null;
    if (state?.deskEntry && (state.depth ?? 0) > 0 && !pendingBackRef.current) {
      pendingBackRef.current = true;
      window.history.back();
    } else if (window.location.pathname !== "/") {
      window.history.pushState(
        { deskEntry: true, depth: 0 } satisfies HistoryDeskState,
        "",
        "/"
      );
    }
  }, [activeSlug]);

  // Browser Back / Forward drives the exact same reverse morph.
  useEffect(() => {
    const onPopState = () => {
      if (reopenedSlugRef.current !== null) {
        const slugToRestore = reopenedSlugRef.current;
        reopenedSlugRef.current = null;
        pendingBackRef.current = false;
        window.history.pushState(
          { deskEntry: true, depth: 1 } satisfies HistoryDeskState,
          "",
          `/work/${slugToRestore}/`
        );
        setActiveSlug(slugToRestore);
        return;
      }

      pendingBackRef.current = false;
      const slugFromUrl = parseProjectSlugFromPath(window.location.pathname);
      if (slugFromUrl) {
        lastActiveSlugRef.current = slugFromUrl;
      }
      setActiveSlug(slugFromUrl);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Esc closes the open case study.
  useEffect(() => {
    if (!activeSlug) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeProject();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSlug, closeProject]);

  // Prevent background desk scroll while panel is open.
  useEffect(() => {
    if (!activeSlug) {
      document.title = "Pranjal Thakur";
      return;
    }
    const project = getProjectBySlug(activeSlug);
    document.title = project
      ? `${project.title} — Pranjal Thakur`
      : "Pranjal Thakur";
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeSlug]);

  // Move focus into the dialog on open, and restore focus to the active card on close.
  useEffect(() => {
    if (activeSlug !== null) {
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        const id = requestAnimationFrame(() => {
          closeButtonRef.current?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(id);
      }
      if (panelBodyRef.current) {
        panelBodyRef.current.scrollTop = 0;
      }
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const slugToFocus = lastActiveSlugRef.current;
      if (slugToFocus) {
        const id = requestAnimationFrame(() => {
          deskCardRefs.current[slugToFocus]?.focus({ preventScroll: false });
        });
        return () => cancelAnimationFrame(id);
      }
    }
  }, [activeSlug]);

  // Allow arrow keys to move focus between cards on the desk or inside the dock.
  const handleCardKeyMove = useCallback(
    (
      e: KeyboardEvent<HTMLAnchorElement>,
      slug: ProjectSlug,
      source: "desk" | "dock"
    ) => {
      if (
        e.key !== "ArrowRight" &&
        e.key !== "ArrowDown" &&
        e.key !== "ArrowLeft" &&
        e.key !== "ArrowUp"
      ) {
        return;
      }

      const pool =
        source === "desk"
          ? PROJECTS.map((p) => p.slug)
          : PROJECTS.filter((p) => p.slug !== activeSlug).map((p) => p.slug);

      if (pool.length <= 1) return;
      const idx = pool.indexOf(slug);
      if (idx === -1) return;

      e.preventDefault();
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      const nextSlug = pool[(idx + step + pool.length) % pool.length];
      const refs = source === "desk" ? deskCardRefs.current : dockCardRefs.current;
      refs[nextSlug]?.focus();
    },
    [activeSlug]
  );

  const activeProject = activeSlug ? getProjectBySlug(activeSlug) ?? null : null;
  const dockedProjects = activeSlug
    ? PROJECTS.filter((project) => project.slug !== activeSlug)
    : [];

  const panelRadius = isMobile ? 20 : 24;

  return (
    <LayoutGroup>
      {/* Always-mounted overhead desk */}
      <main
        className="mx-auto flex min-h-dvh w-full max-w-[1160px] flex-col px-4 py-6 sm:px-7 md:h-dvh md:max-h-[920px] md:px-10 md:py-8"
        aria-hidden={activeProject !== null}
        inert={activeProject !== null || undefined}
      >
        <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12 md:grid-rows-[auto_minmax(108px,1fr)_minmax(108px,1fr)_minmax(88px,0.9fr)_minmax(76px,0.75fr)_auto] md:gap-5">
          {/* Identity */}
          <header className="flex flex-col justify-start pb-2 md:col-start-1 md:col-span-7 md:row-start-1 md:pb-0">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl md:text-[2.6rem]">
              Pranjal Thakur
            </h1>
            <p className="mt-1.5 max-w-[44ch] text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              Software, PC optimization, editing and mixing.
            </p>
          </header>

          {/* Two Phase 1 interactive project cards */}
          {PROJECTS.map((project, index) => {
            const isActive = activeSlug === project.slug;
            const isInDock = activeSlug !== null && !isActive;

            return (
              <div
                key={project.slug}
                className={`${project.deskSlot} min-w-0`}
              >
                {isActive || isInDock ? (
                  <div
                    aria-hidden="true"
                    style={{ borderRadius: project.radiusPx }}
                    className={`h-full w-full border border-dashed border-line/70 bg-desk-edge/45 ${
                      index === 0 ? "min-h-[196px] md:min-h-0" : "min-h-[144px] md:min-h-0"
                    }`}
                  />
                ) : (
                  <ProjectCard
                    project={project}
                    mode="desk"
                    isLargest={index === 0}
                    shouldReduceMotion={shouldReduceMotion}
                    registerRef={registerDeskRef}
                    onOpen={openProject}
                    onKeyMove={(e, slug) => handleCardKeyMove(e, slug, "desk")}
                  />
                )}
              </div>
            );
          })}

          {/* Five plain placeholder desk objects (photos & actions land in Phase 2–3) */}
          {DESK_OBJECTS.map((obj) => (
            <DeskObjectShape
              key={obj.id}
              label={obj.label}
              note={obj.note}
              radiusPx={obj.radiusPx}
              className={`${obj.deskSlot} min-h-[72px] md:min-h-0`}
            />
          ))}
        </div>
      </main>

      {/* Scrim backdrop */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            key="desk-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE_OUT}
            onClick={closeProject}
            className="fixed inset-0 z-30 bg-ink/28"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Fixed dock + open case-study stage */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            key="desk-stage"
            layoutRoot
            initial={shouldReduceMotion ? { opacity: 0 } : undefined}
            animate={shouldReduceMotion ? { opacity: 1 } : undefined}
            exit={shouldReduceMotion ? { opacity: 0 } : undefined}
            transition={shouldReduceMotion ? FADE_OUT : undefined}
            className="pointer-events-none fixed inset-0 z-40 flex flex-col-reverse gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex-row md:items-stretch md:gap-4 md:p-6"
          >
            {/* Dock: bottom row on phone, left vertical rail on desktop */}
            <nav
              aria-label="Other projects"
              className="pointer-events-auto flex shrink-0 items-stretch gap-2.5 overflow-x-auto p-1 md:w-[184px] md:flex-col md:overflow-visible md:p-1.5"
            >
              {dockedProjects.map((project) => (
                <div
                  key={project.slug}
                  className="min-w-[132px] flex-1 md:min-w-0 md:flex-none"
                >
                  <ProjectCard
                    project={project}
                    mode="dock"
                    isLargest={false}
                    shouldReduceMotion={shouldReduceMotion}
                    registerRef={registerDockRef}
                    onOpen={openProject}
                    onKeyMove={(e, slug) => handleCardKeyMove(e, slug, "dock")}
                  />
                </div>
              ))}
            </nav>

            {/* Open case-study panel wrapper (handles mobile swipe-down cleanly outside layoutId) */}
            <motion.div
              className="pointer-events-auto flex min-h-0 flex-1 flex-col md:mx-auto md:max-w-[820px]"
              drag={isMobile && !shouldReduceMotion ? "y" : false}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.55 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 500) {
                  closeProject();
                }
              }}
            >
              <motion.section
                key={activeProject.slug}
                role="dialog"
                aria-modal="true"
                aria-labelledby="case-study-title"
                layoutId={
                  shouldReduceMotion ? undefined : `card-${activeProject.slug}`
                }
                transition={{
                  layout: getLayoutTransition(shouldReduceMotion),
                }}
                style={{ borderRadius: panelRadius }}
                className="relative flex min-h-0 flex-1 flex-col overflow-hidden border border-line bg-card shadow-card-lifted"
              >
                {/* Header & mobile swipe handle */}
                <div
                  onPointerDown={(e) => {
                    if (isMobile && !shouldReduceMotion) {
                      dragControls.start(e);
                    }
                  }}
                  className="touch-none md:touch-auto border-b border-line/70 px-5 pt-3 pb-4 md:px-8 md:pt-6 md:pb-5"
                >
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden"
                  />

                  <div className="flex items-start justify-between gap-4">
                    <motion.div
                      layout={shouldReduceMotion ? false : "position"}
                      className="flex items-center gap-3"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: activeProject.accentHex }}
                      />
                      <h2
                        id="case-study-title"
                        className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl md:text-4xl"
                      >
                        {activeProject.title}
                      </h2>
                    </motion.div>

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={closeProject}
                      className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-desk/70 px-3 text-sm font-medium text-ink hover:bg-desk-edge focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      aria-label={`Close ${activeProject.title}`}
                    >
                      <CloseIcon />
                      <span>Close</span>
                    </button>
                  </div>
                </div>

                {/* Body content fades in after the morph settles */}
                <motion.div
                  ref={panelBodyRef}
                  layoutScroll
                  className="min-h-0 flex-1 overflow-y-auto px-5 py-6 md:px-8 md:py-7"
                >
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.16, ease: "easeOut" }
                        : {
                            duration: 0.2,
                            delay: 0.22,
                            ease: "easeOut",
                          }
                    }
                    className="flex max-w-[62ch] flex-col gap-6"
                  >
                      <div>
                        <p className="text-lg leading-relaxed text-ink sm:text-xl">
                          {activeProject.tagline}
                        </p>
                        <p className="mt-2 text-sm text-ink-muted">
                          {activeProject.role} · {activeProject.context}
                        </p>
                      </div>

                      <div className="border-t border-line/60 pt-5">
                        <p className="text-[15px] leading-relaxed text-ink/90 sm:text-base">
                          {activeProject.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <a
                          href={activeProject.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 border-b border-ink/40 pb-0.5 text-sm font-medium text-ink hover:border-accent hover:text-accent"
                        >
                          <span>{activeProject.repoLabel}</span>
                          <ArrowUpRightIcon />
                        </a>
                      </div>

                      <p className="mt-2 border-l-2 border-line pl-3.5 text-xs leading-relaxed text-ink-muted">
                        {activeProject.stageNote}
                      </p>
                  </motion.div>
                </motion.div>
              </motion.section>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
