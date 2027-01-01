export type ProjectSlug = "sat-sa" | "bridger";

export interface ProjectEntry {
  slug: ProjectSlug;
  title: string;
  tagline: string;
  role: string;
  context: string;
  repoUrl: string;
  repoLabel: string;
  accentHex: string;
  radiusPx: number;
  summary: string;
  deskSlot: string;
  dockLabel: string;
  stageNote: string;
}

export interface DeskPlaceholderObject {
  id: string;
  label: string;
  note: string;
  deskSlot: string;
  radiusPx: number;
}

/**
 * Phase 1 proves motion with two cards (SAT-SA largest, Bridger smaller).
 * Remaining projects and real cut-out photos land in Phase 2.
 */
export const PROJECTS: readonly ProjectEntry[] = [
  {
    slug: "sat-sa",
    title: "SAT-SA",
    tagline: "Offline, air-gapped supervisory analytics for SOC data.",
    role: "Team lead",
    context: "Smart India Hackathon 2026 · NCIIPC problem #26157",
    repoUrl: "https://github.com/pranjal-is-afk/sat-sa",
    repoLabel: "github.com/pranjal-is-afk/sat-sa",
    accentHex: "#2f5d6b",
    radiusPx: 22,
    summary:
      "Built for offline, air-gapped supervisory analytics over SOC data as part of Smart India Hackathon 2026 (NCIIPC problem #26157). I led the team.",
    deskSlot: "md:col-start-1 md:col-span-6 md:row-start-2 md:row-span-2",
    dockLabel: "SAT-SA",
    stageNote:
      "Phase 1 motion proof — full case study copy will be drafted from the repository README for approval in Phase 2.",
  },
  {
    slug: "bridger",
    title: "Bridger",
    tagline: "Command-line translator that keeps the tone.",
    role: "Contributor",
    context: "Python · Gemini API",
    repoUrl: "https://github.com/DynosusXD/Bridger",
    repoLabel: "github.com/DynosusXD/Bridger",
    accentHex: "#b55a3b",
    radiusPx: 14,
    summary:
      "A command-line translation tool written in Python using the Gemini API to carry tone across languages instead of translating word-for-word.",
    deskSlot: "md:col-start-9 md:col-span-4 md:row-start-3 md:row-span-2",
    dockLabel: "Bridger",
    stageNote:
      "Phase 1 motion proof — full case study copy will be drafted from the repository README for approval in Phase 2.",
  },
] as const;

export const DESK_OBJECTS: readonly DeskPlaceholderObject[] = [
  {
    id: "notebook",
    label: "Notebook",
    note: "About (Phase 2)",
    deskSlot: "md:col-start-9 md:col-span-4 md:row-start-1 md:row-span-1",
    radiusPx: 10,
  },
  {
    id: "headphones",
    label: "Headphones",
    note: "Inactive until samples exist",
    deskSlot: "md:col-start-9 md:col-span-4 md:row-start-2 md:row-span-1",
    radiusPx: 999,
  },
  {
    id: "laptop",
    label: "Laptop",
    note: "Terminal host (Phase 3)",
    deskSlot: "md:col-start-4 md:col-span-4 md:row-start-4 md:row-span-2",
    radiusPx: 16,
  },
  {
    id: "mouse",
    label: "Mouse",
    note: "Beside esol.fps (Phase 2)",
    deskSlot: "md:col-start-2 md:col-span-2 md:row-start-5 md:row-span-1",
    radiusPx: 999,
  },
  {
    id: "drumsticks",
    label: "Drumsticks",
    note: "Tom fill (Phase 2–3)",
    deskSlot: "md:col-start-1 md:col-span-3 md:row-start-6 md:row-span-1",
    radiusPx: 999,
  },
] as const;

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function parseProjectSlugFromPath(pathname: string): ProjectSlug | null {
  const normalized = pathname.replace(/\/+$/, "");
  const match = /^\/work\/([^/]+)$/.exec(normalized);
  if (!match) return null;
  const project = getProjectBySlug(match[1]);
  return project ? project.slug : null;
}
