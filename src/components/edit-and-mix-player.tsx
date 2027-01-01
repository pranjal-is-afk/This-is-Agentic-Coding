"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { EDIT_AND_MIX_CONTENT } from "@/data/projects";

const BAR_COUNT = 88;
const peakCache = new Map<string, number[]>();

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

async function decodePeaks(
  url: string,
  signal: AbortSignal
): Promise<number[]> {
  const cached = peakCache.get(url);
  if (cached) return cached;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to fetch audio (${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) {
    throw new Error("Web Audio API unavailable");
  }

  const ctx = new Ctx();
  try {
    const decoded = await ctx.decodeAudioData(buffer.slice(0));
    const channels = decoded.numberOfChannels;
    const totalSamples = decoded.length;
    const blockSize = Math.max(1, Math.floor(totalSamples / BAR_COUNT));
    const rawPeaks: number[] = new Array(BAR_COUNT).fill(0);

    for (let i = 0; i < BAR_COUNT; i++) {
      const start = i * blockSize;
      const end = Math.min(totalSamples, start + blockSize);
      let max = 0;
      for (let ch = 0; ch < channels; ch++) {
        const data = decoded.getChannelData(ch);
        // Sample every 4th point for fast mobile decoding while preserving real envelope peaks.
        for (let s = start; s < end; s += 4) {
          const v = Math.abs(data[s]);
          if (v > max) max = v;
        }
      }
      rawPeaks[i] = max;
    }

    const peakMax = Math.max(...rawPeaks, 0.001);
    const normalized = rawPeaks.map((v) => Math.max(0.08, v / peakMax));
    peakCache.set(url, normalized);
    return normalized;
  } finally {
    void ctx.close();
  }
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <path d="M3.2 2.1L11.6 7L3.2 11.9V2.1Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <rect x="3" y="2.2" width="2.8" height="9.6" rx="0.8" />
      <rect x="8.2" y="2.2" width="2.8" height="9.6" rx="0.8" />
    </svg>
  );
}

export function EditAndMixPlayer() {
  const sample = EDIT_AND_MIX_CONTENT.sample;
  const beforeRef = useRef<HTMLAudioElement | null>(null);
  const afterRef = useRef<HTMLAudioElement | null>(null);

  const [mode, setMode] = useState<"before" | "after">("after");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [peaks, setPeaks] = useState<{
    before: number[] | null;
    after: number[] | null;
  }>(() => ({
    before: peakCache.get(sample.beforeSrc) ?? null,
    after: peakCache.get(sample.afterSrc) ?? null,
  }));
  const [peaksStatus, setPeaksStatus] = useState<"loading" | "ready" | "error">(
    () =>
      peakCache.has(sample.beforeSrc) && peakCache.has(sample.afterSrc)
        ? "ready"
        : "loading"
  );

  // Decode real waveforms on panel open (cached across reopens).
  useEffect(() => {
    if (peakCache.has(sample.beforeSrc) && peakCache.has(sample.afterSrc)) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    Promise.all([
      decodePeaks(sample.beforeSrc, controller.signal),
      decodePeaks(sample.afterSrc, controller.signal),
    ])
      .then(([beforePeaks, afterPeaks]) => {
        if (cancelled) return;
        setPeaks({ before: beforePeaks, after: afterPeaks });
        setPeaksStatus("ready");
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        setPeaksStatus("error");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [sample.afterSrc, sample.beforeSrc]);

  // Pause both tracks on unmount (panel close / route leave).
  useEffect(() => {
    const beforeEl = beforeRef.current;
    const afterEl = afterRef.current;
    return () => {
      beforeEl?.pause();
      afterEl?.pause();
    };
  }, []);

  // Keep muted state in sync with selected track without interrupting playback.
  useEffect(() => {
    if (beforeRef.current) beforeRef.current.muted = mode !== "before";
    if (afterRef.current) afterRef.current.muted = mode !== "after";
  }, [mode]);

  const activeEl = () => (mode === "before" ? beforeRef.current : afterRef.current);

  const syncOtherTrack = useCallback((source: HTMLAudioElement, other: HTMLAudioElement | null) => {
    if (!other) return;
    if (Math.abs(other.currentTime - source.currentTime) > 0.06) {
      other.currentTime = source.currentTime;
    }
  }, []);

  const togglePlay = useCallback(async () => {
    const beforeEl = beforeRef.current;
    const afterEl = afterRef.current;
    if (!beforeEl || !afterEl) return;

    setAudioError(null);

    if (playing) {
      beforeEl.pause();
      afterEl.pause();
      setPlaying(false);
      return;
    }

    const master = mode === "before" ? beforeEl : afterEl;
    const follower = mode === "before" ? afterEl : beforeEl;
    follower.currentTime = master.currentTime;
    beforeEl.muted = mode !== "before";
    afterEl.muted = mode !== "after";

    try {
      await Promise.all([beforeEl.play(), afterEl.play()]);
      setPlaying(true);
    } catch {
      setAudioError("Playback was blocked — tap Play again.");
      setPlaying(false);
    }
  }, [mode, playing]);

  const switchMode = useCallback(
    (next: "before" | "after") => {
      if (next === mode) return;
      const fromEl = mode === "before" ? beforeRef.current : afterRef.current;
      const toEl = next === "before" ? beforeRef.current : afterRef.current;
      if (fromEl && toEl && Math.abs(toEl.currentTime - fromEl.currentTime) > 0.04) {
        toEl.currentTime = fromEl.currentTime;
      }
      if (beforeRef.current) beforeRef.current.muted = next !== "before";
      if (afterRef.current) afterRef.current.muted = next !== "after";
      setMode(next);
    },
    [mode]
  );

  const seekToRatio = useCallback((ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    const el = beforeRef.current;
    const el2 = afterRef.current;
    const dur = duration || el?.duration || el2?.duration || 0;
    if (!dur) return;
    const target = clamped * dur;
    if (el) el.currentTime = target;
    if (el2) el2.currentTime = target;
    setCurrentTime(target);
  }, [duration]);

  const handleWaveformClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    seekToRatio((e.clientX - rect.left) / rect.width);
  };

  const handleWaveformKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekToRatio(duration > 0 ? (currentTime - 5) / duration : 0);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekToRatio(duration > 0 ? (currentTime + 5) / duration : 0);
    } else if (e.key === " ") {
      e.preventDefault();
      void togglePlay();
    }
  };

  const handleTimeUpdate = () => {
    const lead = activeEl();
    if (!lead) return;
    const other = mode === "before" ? afterRef.current : beforeRef.current;
    syncOtherTrack(lead, other);
    setCurrentTime(lead.currentTime);
    if (Number.isFinite(lead.duration) && lead.duration > 0) {
      setDuration(lead.duration);
    }
  };

  const handleEnded = () => {
    beforeRef.current?.pause();
    afterRef.current?.pause();
    if (beforeRef.current) beforeRef.current.currentTime = 0;
    if (afterRef.current) afterRef.current.currentTime = 0;
    setCurrentTime(0);
    setPlaying(false);
  };

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const activePeaks = mode === "before" ? peaks.before : peaks.after;
  const activeColor = mode === "before" ? "#b55a3b" : "#2f5d6b";

  return (
    <div className="rounded-xl border border-line/70 bg-desk/55 p-4 sm:p-5">
      {/* Hidden synced audio elements — stream only when panel mounts */}
      <audio
        ref={beforeRef}
        src={sample.beforeSrc}
        preload="metadata"
        muted={mode !== "before"}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={mode === "before" ? handleTimeUpdate : undefined}
        onEnded={mode === "before" ? handleEnded : undefined}
      />
      <audio
        ref={afterRef}
        src={sample.afterSrc}
        preload="metadata"
        muted={mode !== "after"}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={mode === "after" ? handleTimeUpdate : undefined}
        onEnded={mode === "after" ? handleEnded : undefined}
      />

      {/* Sample title + A/B toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-ink">
            {sample.title}
          </h3>
          <p className="text-xs text-ink-muted">{sample.subtitle}</p>
        </div>

        <div
          role="group"
          aria-label="Audio version"
          className="inline-flex rounded-full border border-line bg-card p-0.5"
        >
          <button
            type="button"
            onClick={() => switchMode("before")}
            aria-pressed={mode === "before"}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              mode === "before"
                ? "bg-accent-warm text-[#faf8f3]"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Before · unmixed
          </button>
          <button
            type="button"
            onClick={() => switchMode("after")}
            aria-pressed={mode === "after"}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              mode === "after"
                ? "bg-accent text-[#faf8f3]"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            After · master
          </button>
        </div>
      </div>

      {/* Real decoded waveform scrubber */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Audio playback position"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(currentTime)}
        aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
        onClick={handleWaveformClick}
        onKeyDown={handleWaveformKeyDown}
        className="mt-4 flex h-24 w-full cursor-pointer items-center gap-[2px] rounded-lg border border-line/70 bg-card px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {activePeaks ? (
          activePeaks.map((amp, i) => {
            const played = i / activePeaks.length <= progress;
            return (
              <span
                key={i}
                aria-hidden="true"
                className="flex-1 rounded-full"
                style={{
                  height: `${Math.round(amp * 100)}%`,
                  backgroundColor: played ? activeColor : "#d8d1c3",
                }}
              />
            );
          })
        ) : (
          <div className="flex w-full items-center justify-center text-xs text-ink-muted">
            {peaksStatus === "error"
              ? "Waveform unavailable — playback controls still work below."
              : "Decoding waveform…"}
          </div>
        )}
      </div>

      {/* Controls row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void togglePlay()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-desk-edge focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label={playing ? "Pause audio" : "Play audio"}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>

          <span className="tabular-nums text-xs text-ink-muted">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <span className="text-[11px] text-ink-muted">
          Switching keeps playback synced · click waveform or use arrow keys to seek
        </span>
      </div>

      {audioError && (
        <p className="mt-2 text-xs text-accent-warm">{audioError}</p>
      )}
    </div>
  );
}
