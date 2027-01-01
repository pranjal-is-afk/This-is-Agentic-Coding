"use client";

import { useEffect, useState } from "react";
import { Gauge, type GaugeZone } from "@/components/charts/gauge";

const FPS_SCALE_MAX = 120;

const FPS_ZONES: readonly GaugeZone[] = [
  { from: 0, to: 25, color: "#e09377", label: "Low (0–30 fps)" },
  { from: 25, to: 48, color: "#c9a56b", label: "Mid (30–58 fps)" },
  { from: 48, to: 100, color: "#8fc0ce", label: "Smooth (58–120 fps)" },
];

interface FpsMetrics {
  fps: number;
  frameMs: number;
  minFps: number;
  maxFps: number;
  ready: boolean;
}

export function TerminalFpsGauge() {
  const [metrics, setMetrics] = useState<FpsMetrics>({
    fps: 0,
    frameMs: 0,
    minFps: 0,
    maxFps: 0,
    ready: false,
  });

  useEffect(() => {
    let rafId = 0;
    let frames = 0;
    let windowStart = performance.now();
    let lastFrame = windowStart;
    let minFps = Number.POSITIVE_INFINITY;
    let maxFps = 0;

    const tick = (now: number) => {
      const dt = now - lastFrame;
      lastFrame = now;

      // Ignore huge pauses (background tabs) so readings stay honest.
      if (dt > 0 && dt < 500) {
        frames += 1;
      } else {
        frames = 0;
        windowStart = now;
      }

      const elapsed = now - windowStart;
      if (elapsed >= 450 && frames > 0) {
        const measuredFps = Math.round((frames * 1000) / elapsed);
        const frameMs = Number((elapsed / frames).toFixed(1));
        minFps = Math.min(minFps, measuredFps);
        maxFps = Math.max(maxFps, measuredFps);

        setMetrics({
          fps: measuredFps,
          frameMs,
          minFps: Number.isFinite(minFps) ? minFps : measuredFps,
          maxFps,
          ready: true,
        });

        frames = 0;
        windowStart = now;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const gaugePercent = Math.min(100, Math.max(0, (metrics.fps / FPS_SCALE_MAX) * 100));

  return (
    <div className="my-1.5 flex flex-wrap items-center gap-4 rounded-lg border border-[#3a3630] bg-[#161513] px-3.5 py-2.5 text-[#faf8f3]">
      <div className="w-[184px] shrink-0">
        <Gauge
          accessibility={{
            label: "Live frame rate",
            valueLabel: "Frames per second",
            formatValue: (v) => `${Math.round((v / 100) * FPS_SCALE_MAX)} fps`,
          }}
          activeFill="#8fc0ce"
          centerValue={metrics.fps}
          defaultLabel="fps"
          endAngle={390}
          formatOptions={{ maximumFractionDigits: 0 }}
          inactiveFill="#3a3630"
          inactiveFillOpacity={0.6}
          minWidth={160}
          needle={{ variant: "line", length: 0.48, width: 2, color: "#faf8f3" }}
          notchCornerRadius={1}
          notchLengthPercent={68}
          ruler={{
            position: "outside",
            ticks: 12,
            majorEvery: 4,
            color: "#b8b0a2",
            labels: {
              show: "ends",
              min: 0,
              max: FPS_SCALE_MAX,
              format: (v) => `${v}`,
              color: "#b8b0a2",
            },
          }}
          spacing={32}
          startAngle={150}
          totalNotches={36}
          value={gaugePercent}
          zoneDisplay="band"
          zones={FPS_ZONES}
        />
      </div>

      <div className="flex min-w-[140px] flex-col gap-1 text-[11px] leading-relaxed text-[#c9c2b5]">
        <div className="text-[#faf8f3]">
          live frame rate{" "}
          <span className="text-[#8fc0ce]">
            {metrics.ready ? `${metrics.fps} fps` : "sampling..."}
          </span>
        </div>
        <div>
          frame time:{" "}
          <span className="text-[#faf8f3]">
            {metrics.ready ? `${metrics.frameMs.toFixed(1)} ms` : "--"}
          </span>
        </div>
        <div>
          range:{" "}
          <span className="text-[#faf8f3]">
            {metrics.ready ? `${metrics.minFps}–${metrics.maxFps} fps` : "--"}
          </span>
        </div>
        <div className="pt-0.5 text-[10px] text-[#9b9386]">
          scale 0–120 fps · clear or exit stops sampling
        </div>
      </div>
    </div>
  );
}
