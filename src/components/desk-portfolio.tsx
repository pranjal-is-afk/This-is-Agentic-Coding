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
import dynamic from "next/dynamic";
import { CoverPreview } from "@/components/cover-previews";
import {
  ABOUT_CONTENT,
  EDIT_AND_MIX_CONTENT,
  PROJECTS,
  getPanelPath,
  getProjectBySlug,
  parsePanelIdFromPath,
  type PanelId,
  type ProjectEntry,
} from "@/data/projects";
import { playTomFill } from "@/lib/audio";

const CommitHeatmap = dynamic(() =>
  import("@/components/portfolio-charts").then((mod) => ({
    default: mod.CommitHeatmap,
  }))
);

const FpsComparisonChart = dynamic(() =>
  import("@/components/portfolio-charts").then((mod) => ({
    default: mod.FpsComparisonChart,
  }))
);

const EditAndMixPlayer = dynamic(() =>
  import("@/components/edit-and-mix-player").then((mod) => ({
    default: mod.EditAndMixPlayer,
  }))
);

const DeskTerminal = dynamic(
  () =>
    import("@/components/desk-terminal").then((mod) => ({
      default: mod.DeskTerminal,
    })),
  { ssr: false }
);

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

const ALL_PANEL_IDS: readonly PanelId[] = [
  ...PROJECTS.map((p) => p.slug),
  "edit-and-mix",
  "about",
];

interface HistoryDeskState {
  deskEntry?: boolean;
  depth?: number;
}

interface DeskPortfolioProps {
  initialPanel: PanelId | null;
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

function ProjectCard({
  project,
  mode,
  variant,
  shouldReduceMotion,
  registerRef,
  onOpen,
  onKeyMove,
}: {
  project: ProjectEntry;
  mode: "desk" | "dock";
  variant: "hero" | "medium" | "compact";
  shouldReduceMotion: boolean | null;
  registerRef: (id: PanelId, el: HTMLAnchorElement | null) => void;
  onOpen: (id: PanelId, mode: "desk" | "dock") => void;
  onKeyMove: (e: KeyboardEvent<HTMLAnchorElement>, id: PanelId) => void;
}) {
  const [engaged, setEngaged] = useState(false);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpen(project.slug, mode);
  };

  const isDock = mode === "dock";
  const borderRadius = isDock ? 12 : project.radiusPx;

  return (
    <a
      ref={(el) => registerRef(project.slug, el)}
      href={getPanelPath(project.slug)}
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
          ? "group block w-full shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
              ? { scale: isDock ? 1.025 : 1.014, y: isDock ? -1 : -3 }
              : { scale: 1, y: 0 }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.99, y: 0 }}
        style={{ borderRadius }}
        className={`relative flex h-full w-full flex-col justify-between border border-line bg-card text-left shadow-card-rest ${
          isDock
            ? "min-h-[52px] px-3 py-2 md:min-h-[60px] md:px-3 md:py-2"
            : variant === "hero"
              ? "min-h-[196px] p-5 md:min-h-0 md:p-5"
              : variant === "compact"
                ? "min-h-[116px] p-4 md:min-h-0 md:px-4 md:py-3"
                : "min-h-[132px] p-4 md:min-h-0 md:px-4 md:py-3.5"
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
          className="relative z-10 flex items-start justify-between gap-2.5"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className={
                isDock
                  ? "inline-block h-2 w-2 shrink-0 rounded-full"
                  : "inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              }
              style={{ backgroundColor: project.accentHex }}
            />
            <span
              className={`truncate font-display font-semibold tracking-[-0.02em] text-ink ${
                isDock
                  ? "text-sm"
                  : variant === "hero"
                    ? "text-2xl sm:text-3xl md:text-[2rem]"
                    : variant === "compact"
                      ? "text-lg md:text-[1.15rem]"
                      : "text-xl md:text-[1.35rem]"
              }`}
            >
              {isDock ? project.dockLabel : project.title}
            </span>
          </div>

          {!isDock && (
            <span className="shrink-0 pt-0.5 text-[11px] text-ink-muted">
              {project.role}
            </span>
          )}
        </motion.div>

        {!isDock && (
          <motion.div
            layout={shouldReduceMotion ? false : "position"}
            className={`relative z-10 flex flex-col ${
              variant === "hero" ? "mt-4 gap-2.5" : "mt-2 gap-1.5"
            }`}
          >
            <CoverPreview
              slug={project.slug}
              active={engaged}
              reducedMotion={shouldReduceMotion}
            />

            <p
              className={`max-w-[44ch] leading-snug text-ink/85 ${
                variant === "hero"
                  ? "text-[15px] md:text-base"
                  : "text-xs sm:text-[13px]"
              }`}
            >
              {project.tagline}
            </p>

            {variant === "hero" && (
              <div className="flex items-center justify-between gap-3 pt-0.5 text-xs text-ink-muted">
                <span>{project.context}</span>
                <span className="shrink-0 font-medium text-ink/80">Open</span>
              </div>
            )}
          </motion.div>
        )}

        {isDock && (
          <motion.span
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 mt-0.5 hidden truncate text-[11px] leading-tight text-ink-muted md:block"
          >
            {project.role}
          </motion.span>
        )}
      </motion.div>
    </a>
  );
}

function NotebookCard({
  mode,
  shouldReduceMotion,
  registerRef,
  onOpen,
  onKeyMove,
}: {
  mode: "desk" | "dock";
  shouldReduceMotion: boolean | null;
  registerRef: (id: PanelId, el: HTMLAnchorElement | null) => void;
  onOpen: (id: PanelId, mode: "desk" | "dock") => void;
  onKeyMove: (e: KeyboardEvent<HTMLAnchorElement>, id: PanelId) => void;
}) {
  const [engaged, setEngaged] = useState(false);
  const isDock = mode === "dock";

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpen("about", mode);
  };

  if (isDock) {
    return (
      <a
        ref={(el) => registerRef("about", el)}
        href="/about/"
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
            onOpen("about", mode);
            return;
          }
          onKeyMove(e, "about");
        }}
        onPointerEnter={() => setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
        onFocus={() => setEngaged(true)}
        onBlur={() => setEngaged(false)}
        className="group block w-full shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label="Switch to About"
      >
        <motion.div
          layoutId={shouldReduceMotion ? undefined : "card-about"}
          transition={{
            layout: getLayoutTransition(shouldReduceMotion),
            scale: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
          }}
          animate={
            shouldReduceMotion ? undefined : engaged ? { scale: 1.025 } : { scale: 1 }
          }
          style={{ borderRadius: 12 }}
          className="relative flex min-h-[52px] flex-col justify-between border border-line bg-card px-3 py-2 text-left shadow-card-rest md:min-h-[64px] md:px-3 md:py-2.5"
        >
          <motion.div
            aria-hidden="true"
            style={{ borderRadius: 12 }}
            animate={{ opacity: engaged ? 1 : 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 shadow-card-lifted"
          />
          <motion.div
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 flex items-center gap-2"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-ink/70"
            />
            <span className="truncate font-display text-sm font-semibold text-ink">
              About
            </span>
          </motion.div>
          <motion.span
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 mt-0.5 hidden text-[11px] leading-tight text-ink-muted md:block"
          >
            Notebook
          </motion.span>
        </motion.div>
      </a>
    );
  }

  return (
    <a
      ref={(el) => registerRef("about", el)}
      href="/about/"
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
          onOpen("about", mode);
          return;
        }
        onKeyMove(e, "about");
      }}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      className="group flex h-full w-full flex-col items-center justify-center rounded-2xl p-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      aria-label="Open About and contact (notebook)"
    >
      <motion.div
        layoutId={shouldReduceMotion ? undefined : "card-about"}
        transition={{
          layout: getLayoutTransition(shouldReduceMotion),
          scale: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
          y: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
          rotate: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : engaged
              ? { scale: 1.035, y: -4, rotate: 1.5 }
              : { scale: 1, y: 0, rotate: -1 }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.985, y: 0 }}
        style={{ borderRadius: 12 }}
        className="relative flex flex-col items-center justify-center"
      >
        <img
          src="/desk/notebook.webp"
          alt="Spiral notebook and pen"
          width={334}
          height={452}
          className="h-32 w-auto object-contain select-none md:h-36 lg:h-40 cutout-shadow"
          draggable={false}
        />
        <span className="mt-1 rounded-full border border-line/80 bg-card/90 px-2.5 py-0.5 text-[11px] font-medium text-ink/85">
          About · Notebook
        </span>
      </motion.div>
    </a>
  );
}

function DrumsticksObject({
  shouldReduceMotion,
}: {
  shouldReduceMotion: boolean | null;
}) {
  const [hovered, setHovered] = useState(false);
  const [hitCount, setHitCount] = useState(0);

  const triggerFill = () => {
    playTomFill();
    setHitCount((n) => n + 1);
  };

  return (
    <motion.button
      type="button"
      onClick={triggerFill}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      animate={
        shouldReduceMotion
          ? undefined
          : hovered
            ? { rotate: -3, scale: 1.02 }
            : { rotate: 0, scale: 1 }
      }
      whileTap={shouldReduceMotion ? undefined : { rotate: 4, scale: 0.97 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      style={{ transformOrigin: "20% 50%", borderRadius: 20 }}
      className="group flex h-full min-h-[76px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-2 text-left text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
      aria-label="Play a short drum fill"
    >
      <img
        src="/desk/drumsticks.webp"
        alt="Pair of Dolphin American Maple 7A drumsticks"
        width={480}
        height={46}
        className="w-full max-w-[260px] h-auto object-contain select-none cutout-shadow"
        draggable={false}
      />
      <span className="text-[11px] text-ink-muted">
        {hitCount > 0 ? "Drumsticks · Fill played" : "Drumsticks · tap for fill"}
      </span>
    </motion.button>
  );
}

function LaptopObject({
  shouldReduceMotion,
  buttonRef,
  onTripleTap,
}: {
  shouldReduceMotion: boolean | null;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onTripleTap: () => void;
}) {
  const tapStateRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });

  const handleClick = () => {
    const now = performance.now();
    const withinWindow = now - tapStateRef.current.lastAt <= 1200;
    const nextCount = withinWindow ? tapStateRef.current.count + 1 : 1;

    if (nextCount >= 3) {
      tapStateRef.current = { count: 0, lastAt: 0 };
      onTripleTap();
      return;
    }

    tapStateRef.current = { count: nextCount, lastAt: now };
  };

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.015 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      style={{ borderRadius: 16 }}
      className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl p-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
      aria-label="Laptop"
    >
      <span className="relative inline-block">
        <img
          src="/desk/laptop.webp"
          alt="Open laptop showing ASCII portrait and menu bar"
          width={723}
          height={751}
          className="h-32 w-auto object-contain select-none md:h-36 lg:h-40 cutout-shadow"
          draggable={false}
        />
      </span>
      <span className="mt-1 text-[11px] text-ink-muted">Laptop</span>
    </motion.button>
  );
}

function HeadphonesCard({
  mode,
  shouldReduceMotion,
  registerRef,
  onOpen,
  onKeyMove,
}: {
  mode: "desk" | "dock";
  shouldReduceMotion: boolean | null;
  registerRef: (id: PanelId, el: HTMLAnchorElement | null) => void;
  onOpen: (id: PanelId, mode: "desk" | "dock") => void;
  onKeyMove: (e: KeyboardEvent<HTMLAnchorElement>, id: PanelId) => void;
}) {
  const [engaged, setEngaged] = useState(false);
  const isDock = mode === "dock";

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpen("edit-and-mix", mode);
  };

  if (isDock) {
    return (
      <a
        ref={(el) => registerRef("edit-and-mix", el)}
        href="/edit-and-mix/"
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
            onOpen("edit-and-mix", mode);
            return;
          }
          onKeyMove(e, "edit-and-mix");
        }}
        onPointerEnter={() => setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
        onFocus={() => setEngaged(true)}
        onBlur={() => setEngaged(false)}
        className="group block w-full shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label="Switch to Edit and mix"
      >
        <motion.div
          layoutId={shouldReduceMotion ? undefined : "card-edit-and-mix"}
          transition={{
            layout: getLayoutTransition(shouldReduceMotion),
            scale: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
          }}
          animate={
            shouldReduceMotion ? undefined : engaged ? { scale: 1.025 } : { scale: 1 }
          }
          style={{ borderRadius: 12 }}
          className="relative flex min-h-[52px] flex-col justify-between border border-line bg-card px-3 py-2 text-left shadow-card-rest md:min-h-[60px] md:px-3 md:py-2"
        >
          <motion.div
            aria-hidden="true"
            style={{ borderRadius: 12 }}
            animate={{ opacity: engaged ? 1 : 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 shadow-card-lifted"
          />
          <motion.div
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 flex items-center gap-2"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent"
            />
            <span className="truncate font-display text-sm font-semibold text-ink">
              Edit & mix
            </span>
          </motion.div>
          <motion.span
            layout={shouldReduceMotion ? false : "position"}
            className="relative z-10 mt-0.5 hidden truncate text-[11px] leading-tight text-ink-muted md:block"
          >
            Headphones
          </motion.span>
        </motion.div>
      </a>
    );
  }

  return (
    <a
      ref={(el) => registerRef("edit-and-mix", el)}
      href="/edit-and-mix/"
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
          onOpen("edit-and-mix", mode);
          return;
        }
        onKeyMove(e, "edit-and-mix");
      }}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      className="group flex h-full w-full flex-col items-center justify-center rounded-2xl p-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      aria-label="Open Edit and mix (headphones)"
    >
      <motion.div
        layoutId={shouldReduceMotion ? undefined : "card-edit-and-mix"}
        transition={{
          layout: getLayoutTransition(shouldReduceMotion),
          scale: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
          y: shouldReduceMotion ? { duration: 0 } : QUICK_LIFT_SPRING,
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : engaged
              ? { scale: 1.04, y: -3 }
              : { scale: 1, y: 0 }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.985, y: 0 }}
        style={{ borderRadius: 12 }}
        className="relative flex flex-col items-center justify-center"
      >
        <img
          src="/desk/headphones.webp"
          alt="Black over-ear headphones"
          width={345}
          height={360}
          className="h-24 w-auto object-contain select-none md:h-24 cutout-shadow"
          draggable={false}
        />
        <span className="mt-0.5 rounded-full border border-line/80 bg-card/90 px-2.5 py-0.5 text-[11px] font-medium text-ink/85">
          Edit & mix · Headphones
        </span>
      </motion.div>
    </a>
  );
}

export function DeskPortfolio({ initialPanel }: DeskPortfolioProps) {
  const [activePanel, setActivePanel] = useState<PanelId | null>(initialPanel);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mobileCoverPanel, setMobileCoverPanel] = useState<PanelId | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const dragControls = useDragControls();

  const deskCardRefs = useRef<Partial<Record<PanelId, HTMLAnchorElement | null>>>({});
  const dockCardRefs = useRef<Partial<Record<PanelId, HTMLAnchorElement | null>>>({});
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelBodyRef = useRef<HTMLDivElement | null>(null);
  const laptopButtonRef = useRef<HTMLButtonElement | null>(null);

  const lastActiveRef = useRef<PanelId | null>(initialPanel);
  const wasOpenRef = useRef<boolean>(initialPanel !== null);
  const pendingBackRef = useRef(false);
  const reopenedRef = useRef<PanelId | null>(null);

  const terminalOpenedByRef = useRef<"laptop" | "sudo" | null>(null);
  const terminalNavigatedRef = useRef(false);
  const skipNextPanelFocusRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const registerDeskRef = useCallback(
    (id: PanelId, el: HTMLAnchorElement | null) => {
      deskCardRefs.current[id] = el;
    },
    []
  );

  const registerDockRef = useCallback(
    (id: PanelId, el: HTMLAnchorElement | null) => {
      dockCardRefs.current[id] = el;
    },
    []
  );

  const registerLaptopRef = useCallback((el: HTMLButtonElement | null) => {
    laptopButtonRef.current = el;
  }, []);

  const openTerminal = useCallback((source: "laptop" | "sudo") => {
    terminalOpenedByRef.current = source;
    terminalNavigatedRef.current = false;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setTerminalOpen(true);
  }, []);

  const closeTerminal = useCallback(() => {
    setTerminalOpen(false);
    const currentPanel = activePanel;
    const openedBy = terminalOpenedByRef.current;
    const navigated = terminalNavigatedRef.current;
    const prevEl = previousFocusRef.current;
    const lastId = lastActiveRef.current;

    requestAnimationFrame(() => {
      if (currentPanel !== null) {
        closeButtonRef.current?.focus({ preventScroll: true });
        return;
      }
      if (navigated && lastId) {
        deskCardRefs.current[lastId]?.focus({ preventScroll: false });
        return;
      }
      if (openedBy === "laptop") {
        laptopButtonRef.current?.focus({ preventScroll: false });
        return;
      }
      if (prevEl && prevEl.isConnected && prevEl !== document.body) {
        prevEl.focus({ preventScroll: false });
      }
    });
  }, [activePanel]);

  const openPanel = useCallback(
    (
      id: PanelId,
      source: "desk" | "dock",
      options?: { preserveFocus?: boolean }
    ) => {
      if (activePanel === id) return;

      if (options?.preserveFocus) {
        skipNextPanelFocusRef.current = true;
        terminalNavigatedRef.current = true;
      }

      lastActiveRef.current = id;
      setMobileCoverPanel(null);
      setActivePanel(id);

      if (typeof window === "undefined") return;
      const targetPath = getPanelPath(id);

      if (pendingBackRef.current) {
        reopenedRef.current = id;
        return;
      }

      if (source === "desk" || activePanel === null) {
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
    [activePanel]
  );

  const closePanel = useCallback(
    (options?: { preserveFocus?: boolean }) => {
      if (activePanel === null) return;

      if (options?.preserveFocus) {
        skipNextPanelFocusRef.current = true;
        terminalNavigatedRef.current = true;
      }

      lastActiveRef.current = activePanel;
      setMobileCoverPanel(null);
      setActivePanel(null);

      if (typeof window === "undefined") return;
      if (reopenedRef.current !== null) {
        reopenedRef.current = null;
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
    },
    [activePanel]
  );

  // Play cover micro-preview briefly when a project panel opens on phones.
  useEffect(() => {
    if (!activePanel || activePanel === "about") return;
    const id = setTimeout(() => setMobileCoverPanel(activePanel), 220);
    return () => clearTimeout(id);
  }, [activePanel]);

  // Browser Back / Forward drives the exact same reverse morph.
  useEffect(() => {
    const onPopState = () => {
      if (reopenedRef.current !== null) {
        const idToRestore = reopenedRef.current;
        reopenedRef.current = null;
        pendingBackRef.current = false;
        window.history.pushState(
          { deskEntry: true, depth: 1 } satisfies HistoryDeskState,
          "",
          getPanelPath(idToRestore)
        );
        setActivePanel(idToRestore);
        return;
      }

      pendingBackRef.current = false;
      const nextId = parsePanelIdFromPath(window.location.pathname);
      if (nextId) {
        lastActiveRef.current = nextId;
      }
      setActivePanel(nextId);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Typing `sudo` anywhere outside editable fields opens the terminal.
  useEffect(() => {
    if (terminalOpen) return;

    let buffer = "";
    let lastAt = 0;

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key.length !== 1 || !/^[a-z]$/i.test(e.key)) {
        buffer = "";
        return;
      }

      const now = performance.now();
      if (now - lastAt > 2000) {
        buffer = "";
      }
      lastAt = now;
      buffer = (buffer + e.key.toLowerCase()).slice(-4);

      if (buffer === "sudo") {
        buffer = "";
        e.preventDefault();
        openTerminal("sudo");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [terminalOpen, openTerminal]);

  // Esc closes the terminal before the open panel.
  useEffect(() => {
    if (!terminalOpen && !activePanel) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (terminalOpen) {
        closeTerminal();
        return;
      }
      closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [terminalOpen, activePanel, closeTerminal, closePanel]);

  // Sync tab title and prevent background scroll while open.
  useEffect(() => {
    if (!activePanel) {
      document.title = "Pranjal Thakur";
      return;
    }
    if (activePanel === "about") {
      document.title = "About — Pranjal Thakur";
    } else if (activePanel === "edit-and-mix") {
      document.title = "Edit and mix — Pranjal Thakur";
    } else {
      const project = getProjectBySlug(activePanel);
      document.title = project
        ? `${project.title} — Pranjal Thakur`
        : "Pranjal Thakur";
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activePanel]);

  // Focus Close on open; restore focus to active card on close (unless terminal owns focus).
  useEffect(() => {
    if (activePanel !== null) {
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        if (skipNextPanelFocusRef.current) {
          skipNextPanelFocusRef.current = false;
          return;
        }
        const id = requestAnimationFrame(() => {
          closeButtonRef.current?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(id);
      }
      if (skipNextPanelFocusRef.current) {
        skipNextPanelFocusRef.current = false;
      }
      if (panelBodyRef.current) {
        panelBodyRef.current.scrollTop = 0;
      }
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (skipNextPanelFocusRef.current) {
        skipNextPanelFocusRef.current = false;
        return;
      }
      const idToFocus = lastActiveRef.current;
      if (idToFocus) {
        const id = requestAnimationFrame(() => {
          deskCardRefs.current[idToFocus]?.focus({ preventScroll: false });
        });
        return () => cancelAnimationFrame(id);
      }
    }
  }, [activePanel]);

  // Arrow-key movement across desk cards + notebook, or across docked cards.
  const handleKeyMove = useCallback(
    (
      e: KeyboardEvent<HTMLAnchorElement>,
      id: PanelId,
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
          ? ALL_PANEL_IDS
          : ALL_PANEL_IDS.filter((item) => item !== activePanel);

      if (pool.length <= 1) return;
      const idx = pool.indexOf(id);
      if (idx === -1) return;

      e.preventDefault();
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      const nextId = pool[(idx + step + pool.length) % pool.length];
      const refs = source === "desk" ? deskCardRefs.current : dockCardRefs.current;
      refs[nextId]?.focus();
    },
    [activePanel]
  );

  const activeProject =
    activePanel && activePanel !== "about" && activePanel !== "edit-and-mix"
      ? getProjectBySlug(activePanel) ?? null
      : null;
  const isAboutOpen = activePanel === "about";
  const isEditAndMixOpen = activePanel === "edit-and-mix";

  const dockedIds = activePanel
    ? ALL_PANEL_IDS.filter((id) => id !== activePanel)
    : [];

  const panelRadius = isMobile ? 20 : 24;

  const projectVariant = (slug: ProjectEntry["slug"]) => {
    if (slug === "sat-sa") return "hero";
    if (slug === "esol-fps" || slug === "dupclean") return "compact";
    return "medium";
  };

  return (
    <LayoutGroup>
      {/* Always-mounted overhead desk */}
      <main
        className="mx-auto flex min-h-dvh w-full max-w-[1200px] flex-col px-4 py-6 sm:px-7 md:h-dvh md:max-h-[900px] md:px-9 md:py-5"
        aria-hidden={activePanel !== null}
        inert={activePanel !== null || undefined}
      >
        <div className="grid flex-1 grid-cols-1 gap-4 md:min-h-0 md:grid-cols-12 md:grid-rows-[auto_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.16fr)_minmax(0,0.86fr)_minmax(0,0.98fr)] md:gap-3">
          {/* Identity */}
          <header className="flex flex-col justify-center pb-1 md:col-start-1 md:col-span-7 md:row-start-1 md:pb-0">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl md:text-[2.25rem] md:leading-tight">
              Pranjal Thakur
            </h1>
            <p className="mt-0.5 max-w-[44ch] text-sm leading-relaxed text-ink-muted">
              Software, PC optimization, editing and mixing.
            </p>
          </header>

          {/* All 5 project cards */}
          {PROJECTS.map((project) => {
            const lifted = activePanel !== null;
            const variant = projectVariant(project.slug);
            return (
              <div
                key={project.slug}
                className={`${project.deskSlot} min-w-0`}
              >
                {lifted ? (
                  <div
                    aria-hidden="true"
                    style={{ borderRadius: project.radiusPx }}
                    className={`h-full w-full border border-dashed border-line/70 bg-desk-edge/45 ${
                      variant === "hero" ? "min-h-[196px] md:min-h-0" : "min-h-[120px] md:min-h-0"
                    }`}
                  />
                ) : (
                  <ProjectCard
                    project={project}
                    mode="desk"
                    variant={variant}
                    shouldReduceMotion={shouldReduceMotion}
                    registerRef={registerDeskRef}
                    onOpen={openPanel}
                    onKeyMove={(e, id) => handleKeyMove(e, id, "desk")}
                  />
                )}
              </div>
            );
          })}

          {/* Notebook cut-out -> opens About */}
          <div className="min-w-0 md:col-start-10 md:col-span-3 md:row-start-1 md:row-span-2">
            {activePanel !== null ? (
              <div
                aria-hidden="true"
                className="h-full min-h-[150px] w-full rounded-xl border border-dashed border-line/70 bg-desk-edge/40 md:min-h-0"
              />
            ) : (
              <NotebookCard
                mode="desk"
                shouldReduceMotion={shouldReduceMotion}
                registerRef={registerDeskRef}
                onOpen={openPanel}
                onKeyMove={(e, id) => handleKeyMove(e, id, "desk")}
              />
            )}
          </div>

          {/* Headphones -> opens Edit and mix (unlocked with real before/after samples) */}
          <div className="min-w-0 md:col-start-7 md:col-span-3 md:row-start-2 md:min-h-0">
            {activePanel !== null ? (
              <div
                aria-hidden="true"
                className="h-full min-h-[110px] w-full rounded-xl border border-dashed border-line/70 bg-desk-edge/40 md:min-h-0"
              />
            ) : (
              <HeadphonesCard
                mode="desk"
                shouldReduceMotion={shouldReduceMotion}
                registerRef={registerDeskRef}
                onOpen={openPanel}
                onKeyMove={(e, id) => handleKeyMove(e, id, "desk")}
              />
            )}
          </div>

          {/* Mouse cut-out beside esol.fps */}
          <div className="flex items-center justify-center py-1 md:col-start-4 md:col-span-1 md:row-start-4 md:row-span-2 md:py-0">
            <img
              src="/desk/mouse.webp"
              alt="Gaming mouse resting beside esol.fps"
              width={238}
              height={386}
              className="h-28 w-auto object-contain select-none md:h-32 cutout-shadow"
              draggable={false}
            />
          </div>

          {/* Laptop cut-out — subtle $_ cue, opens terminal on triple-tap */}
          <div className="flex flex-col items-center justify-center py-1 md:col-start-5 md:col-span-4 md:row-start-4 md:row-span-2 md:py-0">
            <LaptopObject
              shouldReduceMotion={shouldReduceMotion}
              buttonRef={registerLaptopRef}
              onTripleTap={() => openTerminal("laptop")}
            />
          </div>

          {/* Drumsticks — twitch on hover, synthesized tom fill on tap */}
          <div className="min-w-0 md:col-start-1 md:col-span-3 md:row-start-5 md:row-span-1">
            <DrumsticksObject shouldReduceMotion={shouldReduceMotion} />
          </div>
        </div>
      </main>

      {/* Scrim backdrop */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            key="desk-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE_OUT}
            onClick={() => closePanel()}
            className="fixed inset-0 z-30 bg-ink/28"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Fixed dock + open case-study / About stage */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            key="desk-stage"
            layoutRoot
            initial={shouldReduceMotion ? { opacity: 0 } : undefined}
            animate={shouldReduceMotion ? { opacity: 1 } : undefined}
            exit={shouldReduceMotion ? { opacity: 0 } : undefined}
            transition={shouldReduceMotion ? FADE_OUT : undefined}
            className="pointer-events-none fixed inset-0 z-40 flex flex-col-reverse gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex-row md:items-stretch md:gap-4 md:p-6"
          >
            {/* Dock: horizontal scroll row on phone, vertical rail on desktop */}
            <nav
              aria-label="Other desk items"
              className="pointer-events-auto flex shrink-0 items-stretch gap-2 overflow-x-auto p-1 md:w-[186px] md:flex-col md:overflow-x-hidden md:overflow-y-auto md:p-2"
            >
              {dockedIds.map((id) => {
                if (id === "about") {
                  return (
                    <div
                      key="about"
                      className="min-w-[112px] shrink-0 md:min-w-0 md:w-full"
                    >
                      <NotebookCard
                        mode="dock"
                        shouldReduceMotion={shouldReduceMotion}
                        registerRef={registerDockRef}
                        onOpen={openPanel}
                        onKeyMove={(e, itemId) => handleKeyMove(e, itemId, "dock")}
                      />
                    </div>
                  );
                }

                if (id === "edit-and-mix") {
                  return (
                    <div
                      key="edit-and-mix"
                      className="min-w-[122px] shrink-0 md:min-w-0 md:w-full"
                    >
                      <HeadphonesCard
                        mode="dock"
                        shouldReduceMotion={shouldReduceMotion}
                        registerRef={registerDockRef}
                        onOpen={openPanel}
                        onKeyMove={(e, itemId) => handleKeyMove(e, itemId, "dock")}
                      />
                    </div>
                  );
                }

                const project = getProjectBySlug(id);
                if (!project) return null;

                return (
                  <div
                    key={project.slug}
                    className="min-w-[122px] shrink-0 md:min-w-0 md:w-full"
                  >
                    <ProjectCard
                      project={project}
                      mode="dock"
                      variant="compact"
                      shouldReduceMotion={shouldReduceMotion}
                      registerRef={registerDockRef}
                      onOpen={openPanel}
                      onKeyMove={(e, itemId) => handleKeyMove(e, itemId, "dock")}
                    />
                  </div>
                );
              })}
            </nav>

            {/* Open panel wrapper (mobile swipe-down sits cleanly outside layoutId) */}
            <motion.div
              className="pointer-events-auto flex min-h-0 flex-1 flex-col md:mx-auto md:max-w-[840px]"
              drag={isMobile && !shouldReduceMotion ? "y" : false}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.55 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 500) {
                  closePanel();
                }
              }}
            >
              <motion.section
                key={activePanel}
                role="dialog"
                aria-modal="true"
                aria-labelledby="desk-panel-title"
                layoutId={shouldReduceMotion ? undefined : `card-${activePanel}`}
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
                  className="touch-none border-b border-line/70 px-5 pt-3 pb-4 md:touch-auto md:px-8 md:pt-6 md:pb-5"
                >
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden"
                  />

                  <div className="flex items-start justify-between gap-4">
                    <motion.div
                      layout={shouldReduceMotion ? false : "position"}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor: activeProject
                            ? activeProject.accentHex
                            : isEditAndMixOpen
                              ? "#2f5d6b"
                              : "#1e1d1a",
                        }}
                      />
                      <h2
                        id="desk-panel-title"
                        className="truncate font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl md:text-4xl"
                      >
                        {activeProject
                          ? activeProject.title
                          : isEditAndMixOpen
                            ? "Edit and mix"
                            : "About"}
                      </h2>
                    </motion.div>

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={() => closePanel()}
                      className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-desk/70 px-3 text-sm font-medium text-ink hover:bg-desk-edge focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      aria-label={`Close ${
                        activeProject
                          ? activeProject.title
                          : isEditAndMixOpen
                            ? "Edit and mix"
                            : "About"
                      }`}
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
                  {isEditAndMixOpen ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.16, ease: "easeOut" }
                          : { duration: 0.2, delay: 0.22, ease: "easeOut" }
                      }
                      className="flex max-w-[66ch] flex-col gap-6"
                    >
                      <div>
                        <p className="text-lg leading-relaxed text-ink sm:text-xl">
                          {EDIT_AND_MIX_CONTENT.lead}
                        </p>
                        <p className="mt-2 text-[15px] leading-relaxed text-ink/85 sm:text-base">
                          {EDIT_AND_MIX_CONTENT.description}
                        </p>
                      </div>

                      <EditAndMixPlayer />
                    </motion.div>
                  ) : isAboutOpen ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.16, ease: "easeOut" }
                          : { duration: 0.2, delay: 0.22, ease: "easeOut" }
                      }
                      className="flex max-w-[66ch] flex-col gap-6"
                    >
                      <p className="text-lg leading-relaxed text-ink sm:text-xl">
                        {ABOUT_CONTENT.lead}
                      </p>

                      <div className="flex flex-col gap-3.5 border-t border-line/60 pt-5 text-[15px] leading-relaxed text-ink/90 sm:text-base">
                        {ABOUT_CONTENT.paragraphs.map((text, idx) => (
                          <p key={idx}>{text}</p>
                        ))}
                      </div>

                      <div className="border-t border-line/60 pt-5">
                        <h3 className="font-display text-sm font-semibold text-ink">
                          Contact
                        </h3>
                        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5 text-sm">
                          {ABOUT_CONTENT.contact.map((item) => (
                            <li key={item.href}>
                              <a
                                href={item.href}
                                target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                                rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
                                className="inline-flex items-center gap-1 border-b border-ink/35 pb-0.5 font-medium text-ink hover:border-accent hover:text-accent"
                              >
                                <span>{item.label}</span>
                                <ArrowUpRightIcon />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <CommitHeatmap />

                      <p className="border-t border-line/60 pt-4 text-sm text-ink-muted">
                        {ABOUT_CONTENT.education}
                      </p>
                    </motion.div>
                  ) : activeProject ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.16, ease: "easeOut" }
                          : { duration: 0.2, delay: 0.22, ease: "easeOut" }
                      }
                      className="flex max-w-[66ch] flex-col gap-6"
                    >
                      <div>
                        <p className="text-lg leading-relaxed text-ink sm:text-xl">
                          {activeProject.tagline}
                        </p>
                        <p className="mt-1.5 text-sm text-ink-muted">
                          {activeProject.role} · {activeProject.context}
                        </p>
                      </div>

                      {/* Cover preview runs on open on phone viewports */}
                      <div className="md:hidden">
                        <CoverPreview
                          slug={activeProject.slug}
                          active={mobileCoverPanel === activeProject.slug}
                          reducedMotion={shouldReduceMotion}
                        />
                      </div>

                      <div className="flex flex-col gap-5 border-t border-line/60 pt-5">
                        {activeProject.sections.map((section) => (
                          <div key={section.heading}>
                            <h3 className="font-display text-sm font-semibold text-ink">
                              {section.heading}
                            </h3>
                            <p className="mt-1.5 text-[15px] leading-relaxed text-ink/90 sm:text-base">
                              {section.body}
                            </p>
                          </div>
                        ))}
                      </div>

                      {activeProject.fpsBenchmark && (
                        <FpsComparisonChart
                          contextLabel={activeProject.fpsBenchmark.contextLabel}
                          note={activeProject.fpsBenchmark.note}
                          rows={activeProject.fpsBenchmark.rows}
                        />
                      )}

                      <div className="flex flex-wrap items-center gap-5 pt-1">
                        {activeProject.links.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 border-b border-ink/40 pb-0.5 text-sm font-medium text-ink hover:border-accent hover:text-accent"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRightIcon />
                          </a>
                        ))}
                      </div>

                      {activeProject.draftNote && (
                        <p className="border-l-2 border-line pl-3.5 text-xs leading-relaxed text-ink-muted">
                          {activeProject.draftNote}
                        </p>
                      )}
                    </motion.div>
                  ) : null}
                </motion.div>
              </motion.section>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Easter-egg terminal overlay (lives above desk and open panels) */}
      <AnimatePresence>
        {terminalOpen && (
          <DeskTerminal
            key="desk-terminal"
            activePanel={activePanel}
            reducedMotion={shouldReduceMotion}
            onOpenPanel={(id) =>
              openPanel(id, activePanel ? "dock" : "desk", {
                preserveFocus: true,
              })
            }
            onClosePanel={() => closePanel({ preserveFocus: true })}
            onExit={closeTerminal}
          />
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
