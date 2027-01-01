"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { JetBrains_Mono } from "next/font/google";
import { motion } from "motion/react";
import { TerminalFpsGauge } from "@/components/terminal-fps-gauge";
import gitLogData from "@/data/git-log.json";
import {
  ABOUT_CONTENT,
  PROJECTS,
  getPanelPath,
  getProjectBySlug,
  type PanelId,
} from "@/data/projects";
import { playTomFill } from "@/lib/audio";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

const TERMINAL_THEME_STYLE: CSSProperties = {
  colorScheme: "dark",
  fontFamily:
    'var(--font-jetbrains-mono), "JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  ["--background" as string]: "#161513",
  ["--foreground" as string]: "#faf8f3",
  ["--muted-foreground" as string]: "#b8b0a2",
  ["--border" as string]: "#3a3630",
  ["--chart-1" as string]: "#8fc0ce",
  ["--chart-2" as string]: "#e09377",
  ["--chart-3" as string]: "#c9a56b",
  ["--chart-foreground" as string]: "#faf8f3",
  ["--chart-foreground-muted" as string]: "#b8b0a2",
};

const LISTED_COMMANDS = [
  "help",
  "ls",
  "open",
  "cd ..",
  "whoami",
  "clear",
  "exit",
] as const;

const ALL_SLUGS: readonly PanelId[] = [
  ...PROJECTS.map((project) => project.slug),
  "about",
  "edit-and-mix",
];

type TerminalEntry =
  | { id: number; kind: "command"; prompt: string; text: string }
  | { id: number; kind: "lines"; lines: readonly string[]; tone?: "normal" | "muted" | "error" | "accent" }
  | { id: number; kind: "git-log" }
  | { id: number; kind: "fps" };

interface DeskTerminalProps {
  activePanel: PanelId | null;
  reducedMotion: boolean | null;
  onOpenPanel: (id: PanelId) => void;
  onClosePanel: () => void;
  onExit: () => void;
}

interface CommandContext {
  activePanel: PanelId | null;
  appendLines: (
    lines: readonly string[],
    tone?: "normal" | "muted" | "error" | "accent"
  ) => void;
  appendEntry: (entry: TerminalEntry["kind"]) => void;
  clearOutput: () => void;
  onOpenPanel: (id: PanelId) => void;
  onClosePanel: () => void;
  onExit: () => void;
}

type CommandHandler = (arg: string, ctx: CommandContext) => void;

const COMMAND_TABLE = new Map<string, CommandHandler>([
  [
    "help",
    (_arg, ctx) => {
      ctx.appendLines(
        [
          "help           list available commands",
          "ls             list desk items",
          "open <slug>    open a project card, about, or edit-and-mix",
          "cd ..          return to the desk",
          "whoami         about Pranjal Thakur",
          "clear          clear terminal output",
          "exit           close this terminal",
          "",
          "tips: Tab completes · Up/Down recalls history · Esc closes",
        ],
        "normal"
      );
    },
  ],
  [
    "ls",
    (_arg, ctx) => {
      const rows = PROJECTS.map(
        (p) => `${p.slug.padEnd(13)} ${p.title} — ${p.role}`
      );
      rows.push(`${"edit-and-mix".padEnd(13)} Edit and mix — Before/after audio`);
      rows.push(`${"about".padEnd(13)} About — Notebook & contact`);
      ctx.appendLines(rows, "normal");
    },
  ],
  [
    "open",
    (arg, ctx) => {
      const target = arg.trim().toLowerCase();
      if (!target) {
        ctx.appendLines(["usage: open <slug>  (try ls)"], "muted");
        return;
      }
      if (target === "about") {
        ctx.onOpenPanel("about");
        ctx.appendLines(["opening /about/"], "accent");
        return;
      }
      if (target === "edit-and-mix") {
        ctx.onOpenPanel("edit-and-mix");
        ctx.appendLines(["opening /edit-and-mix/"], "accent");
        return;
      }
      const project = getProjectBySlug(target);
      if (!project) {
        ctx.appendLines(
          [`not found: ${target}. run ls to see desk items.`],
          "error"
        );
        return;
      }
      ctx.onOpenPanel(project.slug);
      ctx.appendLines([`opening ${getPanelPath(project.slug)}`], "accent");
    },
  ],
  [
    "cd ..",
    (_arg, ctx) => {
      if (ctx.activePanel === null) {
        ctx.appendLines(["already at /"], "muted");
        return;
      }
      ctx.onClosePanel();
      ctx.appendLines(["returned to /"], "accent");
    },
  ],
  [
    "whoami",
    (_arg, ctx) => {
      ctx.appendLines(
        [
          "Pranjal Thakur",
          ABOUT_CONTENT.lead,
          "",
          "General Manager at Valcaoz Esports (prev. 6 mo at BKC Sports).",
          "McKinsey Forward · CS50 · Tech policy & fintech regulation.",
          "Drums and music production.",
          ABOUT_CONTENT.education,
          "",
          ...ABOUT_CONTENT.contact.map((item) => `  ${item.label}`),
        ],
        "normal"
      );
    },
  ],
  [
    "clear",
    (_arg, ctx) => {
      ctx.clearOutput();
    },
  ],
  [
    "exit",
    (_arg, ctx) => {
      ctx.onExit();
    },
  ],
  // Unlisted commands (intentionally omitted from help)
  [
    "git log",
    (_arg, ctx) => {
      ctx.appendEntry("git-log");
    },
  ],
  [
    "fps",
    (_arg, ctx) => {
      ctx.appendEntry("fps");
    },
  ],
  [
    "fill",
    (_arg, ctx) => {
      playTomFill();
      ctx.appendLines(["tom fill played (high -> mid -> low -> floor)"], "accent");
    },
  ],
]);

function getPromptLabel(activePanel: PanelId | null): string {
  if (activePanel === null) return "~ $";
  if (activePanel === "about") return "~/about $";
  if (activePanel === "edit-and-mix") return "~/edit-and-mix $";
  return `~/work/${activePanel} $`;
}

function getCommonPrefix(values: readonly string[]): string {
  if (values.length === 0) return "";
  let prefix = values[0];
  for (let i = 1; i < values.length; i++) {
    while (!values[i].startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

export function DeskTerminal({
  activePanel,
  reducedMotion,
  onOpenPanel,
  onClosePanel,
  onExit,
}: DeskTerminalProps) {
  const nextIdRef = useRef(2);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      kind: "lines",
      lines: ["pranjal@desk — type help to see commands."],
      tone: "muted",
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const draftRef = useRef("");

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const promptLabel = getPromptLabel(activePanel);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const appendLines = useCallback(
    (
      lines: readonly string[],
      tone: "normal" | "muted" | "error" | "accent" = "normal"
    ) => {
      const id = nextIdRef.current++;
      setEntries((prev) => [...prev, { id, kind: "lines", lines, tone }]);
    },
    []
  );

  const appendEntry = useCallback((kind: "git-log" | "fps") => {
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, kind }]);
  }, []);

  const clearOutput = useCallback(() => {
    setEntries([]);
  }, []);

  const runCommand = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim().replace(/\s+/g, " ");
      const cmdId = nextIdRef.current++;
      setEntries((prev) => [
        ...prev,
        { id: cmdId, kind: "command", prompt: promptLabel, text: trimmed },
      ]);

      if (!trimmed) return;

      setHistory((prev) => {
        if (prev[prev.length - 1] === trimmed) return prev;
        return [...prev, trimmed];
      });
      setHistoryIndex(-1);
      draftRef.current = "";

      const ctx: CommandContext = {
        activePanel,
        appendLines,
        appendEntry: (kind) => {
          if (kind === "git-log" || kind === "fps") {
            appendEntry(kind);
          }
        },
        clearOutput,
        onOpenPanel,
        onClosePanel,
        onExit,
      };

      const lower = trimmed.toLowerCase();

      if (lower === "cd .." || lower === "git log") {
        COMMAND_TABLE.get(lower)?.("", ctx);
        return;
      }

      if (lower === "git") {
        appendLines(["try: git log"], "muted");
        return;
      }

      const [head, ...rest] = trimmed.split(" ");
      const key = head.toLowerCase();
      const handler = COMMAND_TABLE.get(key);

      if (handler && key !== "cd .." && key !== "git log") {
        handler(rest.join(" "), ctx);
        return;
      }

      appendLines(
        [`command not found: ${head}. type help.`],
        "error"
      );
    },
    [
      activePanel,
      appendEntry,
      appendLines,
      clearOutput,
      onClosePanel,
      onExit,
      onOpenPanel,
      promptLabel,
    ]
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const current = input;
    setInput("");
    runCommand(current);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      if (history.length === 0) return;
      e.preventDefault();
      if (historyIndex === -1) {
        draftRef.current = input;
        const nextIdx = history.length - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      } else if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      if (historyIndex === -1) return;
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInput(draftRef.current);
      }
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const raw = input.trimStart();
      const lower = raw.toLowerCase();

      if (lower.startsWith("open ")) {
        const partial = lower.slice(5);
        const matches = ALL_SLUGS.filter((slug) => slug.startsWith(partial));
        if (matches.length === 1) {
          setInput(`open ${matches[0]}`);
        } else if (matches.length > 1) {
          const prefix = getCommonPrefix(matches);
          if (prefix.length > partial.length) {
            setInput(`open ${prefix}`);
          } else {
            appendLines([matches.join("  ")], "muted");
          }
        }
        return;
      }

      if (!raw.includes(" ")) {
        const matches = LISTED_COMMANDS.filter((cmd) =>
          cmd.startsWith(lower)
        );
        if (matches.length === 1) {
          setInput(matches[0] === "open" ? "open " : matches[0]);
        } else if (matches.length > 1) {
          const prefix = getCommonPrefix(matches);
          if (prefix.length > lower.length) {
            setInput(prefix);
          } else {
            appendLines([matches.join("  ")], "muted");
          }
        }
      }
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-label="Desk terminal"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.985 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
      transition={
        reducedMotion
          ? { duration: 0.16, ease: "easeOut" }
          : { type: "spring", visualDuration: 0.28, bounce: 0.1 }
      }
      style={TERMINAL_THEME_STYLE}
      className={`${jetbrainsMono.variable} fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto flex max-h-[54dvh] w-auto max-w-[760px] flex-col overflow-hidden rounded-2xl border border-[#3a3630] bg-[#1e1d1a] text-[#faf8f3] shadow-card-lifted md:inset-x-6 md:bottom-5 md:max-h-[48dvh]`}
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        const selection = window.getSelection();
        if (selection && selection.toString().length > 0) return;
        requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      }}
    >
      {/* Titlebar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#34312c] bg-[#181714] px-4 py-2 text-[11px] text-[#b8b0a2]">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#e09377]"
          />
          <span className="truncate text-[#faf8f3]">pranjal@desk</span>
          <span className="truncate text-[#9b9386]">
            {activePanel ? getPanelPath(activePanel) : "/"}
          </span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="cursor-pointer rounded-md border border-[#3a3630] bg-[#24221e] px-2.5 py-0.5 text-[11px] text-[#faf8f3] hover:bg-[#312e28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8fc0ce]"
          aria-label="Close terminal"
        >
          Esc
        </button>
      </div>

      {/* Output log */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        className="min-h-[140px] flex-1 overflow-y-auto px-4 py-3 text-[12px] leading-relaxed sm:text-[13px]"
      >
        {entries.map((entry) => {
          if (entry.kind === "command") {
            return (
              <div key={entry.id} className="mt-1.5 flex gap-2 first:mt-0">
                <span className="shrink-0 select-none text-[#8fc0ce]">
                  {entry.prompt}
                </span>
                <span className="break-all text-[#faf8f3]">{entry.text}</span>
              </div>
            );
          }

          if (entry.kind === "git-log") {
            return (
              <div
                key={entry.id}
                className="my-1 flex flex-col gap-0.5 border-l border-[#3a3630] pl-3"
              >
                {gitLogData.commits.map((commit) => (
                  <div
                    key={commit.hash}
                    className="flex flex-wrap gap-x-2.5 gap-y-0.5"
                  >
                    <span className="shrink-0 text-[#e09377]">
                      {commit.hash}
                    </span>
                    <span className="shrink-0 text-[#9b9386]">
                      {commit.date}
                    </span>
                    <span className="text-[#ebe5da]">{commit.subject}</span>
                  </div>
                ))}
              </div>
            );
          }

          if (entry.kind === "fps") {
            return <TerminalFpsGauge key={entry.id} />;
          }

          const toneClass =
            entry.tone === "error"
              ? "text-[#e09377]"
              : entry.tone === "accent"
                ? "text-[#8fc0ce]"
                : entry.tone === "muted"
                  ? "text-[#b8b0a2]"
                  : "text-[#ebe5da]";

          return (
            <div key={entry.id} className={`my-0.5 whitespace-pre-wrap ${toneClass}`}>
              {entry.lines.map((line, idx) => (
                <div key={idx}>{line || "\u00a0"}</div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Prompt input */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-[#34312c] bg-[#181714] px-4 py-2.5 text-[12px] sm:text-[13px]"
      >
        <label
          htmlFor="desk-terminal-input"
          className="shrink-0 select-none text-[#8fc0ce]"
        >
          {promptLabel}
        </label>
        <input
          id="desk-terminal-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (historyIndex !== -1) {
              setHistoryIndex(-1);
            }
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-label="Terminal command input"
          className="min-w-0 flex-1 bg-transparent text-[#faf8f3] caret-[#8fc0ce] outline-none placeholder:text-[#787166]"
          placeholder="type help"
        />
      </form>
    </motion.div>
  );
}
