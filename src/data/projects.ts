export type ProjectSlug =
  | "sat-sa"
  | "bridger"
  | "dupclean"
  | "esol-fps"
  | "bling-chaos";

export type PanelId = ProjectSlug | "about" | "edit-and-mix";

export interface CaseStudySection {
  heading: string;
  body: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  note?: string;
}

export interface FpsSampleRow {
  sample: string;
  before: number;
  after: number;
}

export interface ProjectEntry {
  slug: ProjectSlug;
  title: string;
  tagline: string;
  role: string;
  context: string;
  accentHex: string;
  radiusPx: number;
  deskSlot: string;
  dockLabel: string;
  links: readonly ProjectLink[];
  sections: readonly CaseStudySection[];
  fpsBenchmark?: {
    contextLabel: string;
    note: string;
    rows: readonly FpsSampleRow[];
  };
  draftNote?: string;
}

/**
 * Single typed data file for the portfolio.
 * Case study prose is drafted strictly from each repository's README / source files
 * (no invented metrics, claims, or unconfirmed "deployed / finished / award-winning" labels).
 */
export const PROJECTS: readonly ProjectEntry[] = [
  {
    slug: "sat-sa",
    title: "SAT-SA",
    tagline: "Offline, air-gapped supervisory analytics for SOC data.",
    role: "Team lead",
    context: "Smart India Hackathon 2026 · NCIIPC problem #26157",
    accentHex: "#2f5d6b",
    radiusPx: 22,
    deskSlot: "md:col-start-1 md:col-span-6 md:row-start-2 md:row-span-2",
    dockLabel: "SAT-SA",
    links: [
      {
        label: "github.com/pranjal-is-afk/sat-sa",
        href: "https://github.com/pranjal-is-afk/sat-sa",
      },
    ],
    sections: [
      {
        heading: "Problem",
        body: "Manual SOC reviews catch two failure modes that routine dashboards and KPIs miss: execution gaps (alerts acknowledged but closed in seconds without investigation or escalation) and negative space (expected telemetry, alert categories, or signals quietly going missing across Critical Sector Entities).",
      },
      {
        heading: "What I built",
        body: "Led the team designing an offline, air-gapped four-layer pipeline: streaming CSV/JSON ingestion with Pandas and Pydantic, analytical scoring with DuckDB, PostgreSQL, LightGBM, and TreeSHAP explainability (with optional local Ollama/ONNX inference), a React + Recharts supervisor UI, and offline PDF/Excel reporting packaged for USB install via Docker Compose. Every flag pairs rationale, evidence, and model/rule traceability using structured metadata only.",
      },
      {
        heading: "What I learned",
        body: "Designing for air-gapped environments forces strict discipline on data dependencies, schema enforcement, and auditability — if a supervisor cannot trace why a flag fired back to the exact rule or feature values offline, the score is not actionable.",
      },
    ],
  },
  {
    slug: "bridger",
    title: "Bridger",
    tagline: "Command-line translator that keeps the tone.",
    role: "Contributor",
    context: "Python · Gemini API",
    accentHex: "#b55a3b",
    radiusPx: 14,
    deskSlot: "md:col-start-8 md:col-span-5 md:row-start-3 md:row-span-1",
    dockLabel: "Bridger",
    links: [
      {
        label: "github.com/DynosusXD/Bridger",
        href: "https://github.com/DynosusXD/Bridger",
      },
    ],
    sections: [
      {
        heading: "Problem",
        body: "Literal word-for-word translation tools lose tone and conversational pacing when chatting across languages, and constantly flipping from/to toggles breaks the flow of a quick conversation.",
      },
      {
        heading: "What I built",
        body: "A compact Python CLI using the Gemini API (via google-genai). After v1 was hardcoded to Vietnamese, v2 prompts for the target language once at startup and automatically detects direction between English and that language until you type 0 to exit.",
      },
      {
        heading: "What I learned",
        body: "Removing small friction points — single language selection, automatic direction detection, and GEMINI_API_KEY env-var support — matters as much as the prompt itself for a tool you keep open beside a chat window.",
      },
    ],
  },
  {
    slug: "esol-fps",
    title: "esol.fps",
    tagline: "Gaming and PC optimization brand with the Maximum FPS guide.",
    role: "Creator",
    context: "PC optimization · Gumroad",
    accentHex: "#38484f",
    radiusPx: 18,
    deskSlot: "md:col-start-1 md:col-span-3 md:row-start-4 md:row-span-1",
    dockLabel: "esol.fps",
    links: [
      {
        label: "esolfps.gumroad.com",
        href: "https://esolfps.gumroad.com/",
      },
    ],
    sections: [
      {
        heading: "Focus",
        body: "esol.fps publishes practical PC tuning notes and the Maximum FPS guide for competitive players trying to remove unnecessary stutter and raise frame stability without risky snake-oil tweaks.",
      },
    ],
    fpsBenchmark: {
      contextLabel: "Valorant · 1920×1080 · Skirmish mode (The Range)",
      note: "Six measured before/after sample readings supplied by Pranjal (exact readings only; no extrapolated points).",
      rows: [
        { sample: "Sample 1", before: 20, after: 82 },
        { sample: "Sample 2", before: 24, after: 90 },
        { sample: "Sample 3", before: 32, after: 95 },
        { sample: "Sample 4", before: 28, after: 92 },
        { sample: "Sample 5", before: 26, after: 100 },
        { sample: "Sample 6", before: 36, after: 96 },
      ],
    },
  },
  {
    slug: "dupclean",
    title: "DupClean",
    tagline: "PowerShell tool that finds byte-identical files.",
    role: "Author",
    context: "PowerShell 5.1+ · Windows · MIT",
    accentHex: "#4f624c",
    radiusPx: 12,
    deskSlot: "md:col-start-5 md:col-span-4 md:row-start-6 md:row-span-1",
    dockLabel: "DupClean",
    links: [
      {
        label: "github.com/pranjal-is-afk/DupClean",
        href: "https://github.com/pranjal-is-afk/DupClean",
      },
    ],
    sections: [
      {
        heading: "Problem",
        body: "Folders accumulate copies under different filenames and dates (photo.jpg, photo (1).jpg, photo_final_REAL.jpg), wasting disk space while making blind auto-deletion risky.",
      },
      {
        heading: "What I built",
        body: "A two-step PowerShell workflow. Find-ExactDuplicates.ps1 only SHA-256 hashes files that share an exact byte size, leaving everything else untouched, and exports a reviewable CSV pairing a suggested Keep file with duplicates. Remove-FromDuplicatesCsv.ps1 supports -WhatIf dry runs, requires typing DELETE in caps, skips rows if the Keep copy is missing, and sends extras to the Recycle Bin.",
      },
      {
        heading: "What I learned",
        body: "Good cleanup tools put human review between detection and deletion — explicit guardrails (size pre-filtering, CSV editing, dry runs, and ignoring system/empty/reparse files) build far more trust than one-click wiping.",
      },
    ],
  },
  {
    slug: "bling-chaos",
    title: "BLING CHAOS",
    tagline: "Jewelry storefront prototype with a 3D bracelet canvas.",
    role: "Builder",
    context: "Next.js · Three.js / React Three Fiber · GSAP · Motion",
    accentHex: "#8d6b38",
    radiusPx: 20,
    deskSlot: "md:col-start-9 md:col-span-4 md:row-start-5 md:row-span-2",
    dockLabel: "BLING CHAOS",
    links: [
      {
        label: "github.com/pranjal-is-afk/Bling-Chaos-Demo-",
        href: "https://github.com/pranjal-is-afk/Bling-Chaos-Demo-",
      },
      {
        label: "pranjal-is-afk.github.io/Bling-Chaos-Demo-",
        href: "https://pranjal-is-afk.github.io/Bling-Chaos-Demo-/",
      },
    ],
    sections: [
      {
        heading: "Problem",
        body: "A jewelry storefront needs to show hardware silhouette and finish interactively while keeping browsing, variant review, and custom ordering lightweight on everyday devices.",
      },
      {
        heading: "What I built",
        body: "A Next.js App Router prototype combining an interactive Three.js / React Three Fiber bracelet canvas (HeroBraceletStage and BraceletCanvas) with GSAP and Motion transitions, category browsing, an intercepted product modal route (@modal), a shopping bag drawer, and a custom order wizard.",
      },
      {
        heading: "What I learned",
        body: "Pairing 3D canvas stages with conventional App Router pages and modals requires keeping route state, motion timing, and static fallbacks decoupled so navigation stays responsive.",
      },
    ],
  },
] as const;

export const ABOUT_CONTENT = {
  lead: "I work across software engineering, PC optimization, and video editing and mixing.",
  paragraphs: [
    "Outside code, I serve as General Manager at Valcaoz Esports and spent six months as General Manager at BKC Sports. I have completed McKinsey Forward and CS50.",
    "I spend time reading about technology policy and fintech regulation, and away from screens I play drums and work on music production.",
  ],
  contact: [
    {
      label: "github.com/pranjal-is-afk",
      href: "https://github.com/pranjal-is-afk",
    },
    {
      label: "linkedin.com/in/pranjal1205nvm",
      href: "https://www.linkedin.com/in/pranjal1205nvm",
    },
    {
      label: "pranjalthakur.cse@outlook.com",
      href: "mailto:pranjalthakur.cse@outlook.com",
    },
  ],
  education: "B.Tech CSE (AI/ML), Rungta International Skills University.",
} as const;

export const EDIT_AND_MIX_CONTENT = {
  lead: "Video editing and mixing for musicians and creators.",
  description:
    "Toggle between the unmixed recording and the mastered mix below while playback stays synced at the same moment.",
  sample: {
    title: "Guitar sample",
    subtitle: "24 Apr 2025 · 163 BPM · Stereo MP3",
    beforeSrc: "/audio/before.mp3",
    afterSrc: "/audio/after.mp3",
  },
} as const;

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function parsePanelIdFromPath(pathname: string): PanelId | null {
  const normalized = pathname.replace(/\/+$/, "");
  if (normalized === "/about") return "about";
  if (normalized === "/edit-and-mix") return "edit-and-mix";
  const match = /^\/work\/([^/]+)$/.exec(normalized);
  if (!match) return null;
  const project = getProjectBySlug(match[1]);
  return project ? project.slug : null;
}

export function getPanelPath(id: PanelId): string {
  if (id === "about") return "/about/";
  if (id === "edit-and-mix") return "/edit-and-mix/";
  return `/work/${id}/`;
}
