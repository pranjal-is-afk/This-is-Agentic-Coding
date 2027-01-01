"use client";

import { useMemo } from "react";
import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { Grid } from "@/components/charts/grid";
import {
  HeatmapCells,
  HeatmapChart,
  HeatmapLegend,
  HeatmapTooltip,
  HeatmapXAxis,
  getHeatmapWeekStartSunday,
  levelStylesFromColors,
  type HeatmapColumn,
  type HeatmapLevelColors,
} from "@/components/charts/heatmap";
import { ChartTooltip } from "@/components/charts/tooltip";
import { YAxis } from "@/components/charts/y-axis";
import commitsData from "@/data/commits.json";
import type { FpsSampleRow } from "@/data/projects";

const HEATMAP_COLORS: HeatmapLevelColors = [
  "#e8e3d8",
  "#c6d5d9",
  "#8fb0b9",
  "#5a8592",
  "#2f5d6b",
];

const HEATMAP_STYLES = levelStylesFromColors(HEATMAP_COLORS);

function buildCalendarColumns(): HeatmapColumn[] {
  const counts = new Map<string, number>();
  for (const row of commitsData.daily) {
    counts.set(row.date, row.count);
  }

  // Show the span containing real 2026 commits (Jun 1 – Dec 31, 2026) using noon UTC dates.
  const startSunday = getHeatmapWeekStartSunday(new Date(Date.UTC(2026, 5, 1, 12)));
  const end = new Date(Date.UTC(2026, 11, 31, 12));

  const columns: HeatmapColumn[] = [];
  const cursor = new Date(startSunday.getTime());
  cursor.setUTCHours(12, 0, 0, 0);
  let weekIdx = 0;

  while (cursor <= end) {
    const bins = [];
    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      const date = new Date(cursor.getTime());
      const iso = date.toISOString().slice(0, 10);
      const count = date <= end ? (counts.get(iso) ?? 0) : 0;
      bins.push({
        bin: dayIdx,
        count,
        date,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    columns.push({ bin: weekIdx, bins });
    weekIdx += 1;
  }

  return columns;
}

export function CommitHeatmap() {
  const columns = useMemo(() => buildCalendarColumns(), []);

  return (
    <div className="rounded-xl border border-line/70 bg-desk/55 p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-ink">
          Project commits (Jun–Dec 2026)
        </h3>
        <span className="text-xs text-ink-muted">
          {commitsData.totalCommits} commits across {commitsData.activeDays} active
          days
        </span>
      </div>

      <HeatmapChart
        data={columns}
        layout="fluid"
        gap={3}
        animationDuration={450}
        levelStyles={HEATMAP_STYLES}
        margin={{ top: 18, right: 6, bottom: 4, left: 6 }}
        aria-label="Commit activity across SAT-SA, Bridger, DupClean, and BLING CHAOS"
      >
        <HeatmapXAxis />
        <HeatmapCells cornerRadius={2} />
        <HeatmapTooltip />
      </HeatmapChart>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
        <span>
          Authors: {commitsData.authors.join(", ")} · SAT-SA, Bridger, DupClean,
          BLING CHAOS
        </span>
        <HeatmapLegend levelStyles={HEATMAP_STYLES} align="end" />
      </div>
    </div>
  );
}

export function FpsComparisonChart({
  contextLabel,
  note,
  rows,
}: {
  contextLabel: string;
  note: string;
  rows: readonly FpsSampleRow[];
}) {
  const chartRows = useMemo(
    () => rows.map((row) => ({ ...row })),
    [rows]
  );

  return (
    <div className="rounded-xl border border-line/70 bg-desk/55 p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-ink">
          Before vs. after FPS
        </h3>
        <span className="text-xs text-ink-muted">{contextLabel}</span>
      </div>

      <BarChart
        data={chartRows}
        xDataKey="sample"
        aspectRatio="16 / 9"
        barGap={0.22}
        animationDuration={420}
        margin={{ top: 14, right: 10, bottom: 28, left: 40 }}
        aria-label={`Before and after FPS chart for ${contextLabel}`}
      >
        <Grid horizontal />
        <Bar dataKey="before" fill="#b55a3b" lineCap={3} />
        <Bar dataKey="after" fill="#2f5d6b" lineCap={3} />
        <YAxis formatValue={(v: number) => `${v}`} />
        <BarXAxis showAllLabels />
        <ChartTooltip
          rows={(point) => [
            {
              color: "#b55a3b",
              label: "Before",
              value: `${String(point.before ?? "")} fps`,
            },
            {
              color: "#2f5d6b",
              label: "After",
              value: `${String(point.after ?? "")} fps`,
            },
          ]}
        />
      </BarChart>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#b55a3b]"
          />
          Before ({rows.map((r) => r.before).join(", ")})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#2f5d6b]"
          />
          After ({rows.map((r) => r.after).join(", ")})
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{note}</p>
    </div>
  );
}
