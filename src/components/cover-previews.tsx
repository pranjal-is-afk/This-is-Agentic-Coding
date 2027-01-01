"use client";

import { motion } from "motion/react";
import type { ProjectSlug } from "@/data/projects";

interface CoverPreviewProps {
  slug: ProjectSlug;
  active: boolean;
  reducedMotion: boolean | null;
}

const SETTLE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Under-1-second project cover micro-previews.
 * Only animate transform and opacity; stay completely still until engaged.
 */
export function CoverPreview({
  slug,
  active,
  reducedMotion,
}: CoverPreviewProps) {
  const dur = reducedMotion ? 0 : 0.42;

  if (slug === "sat-sa") {
    // Row of alert ticks with one missing; the gap gets outlined on engage.
    const ticks = [12, 20, 14, 24, null, 18, 26, 15, 22, 17, 13, 21];
    return (
      <div
        aria-hidden="true"
        className="flex h-8 items-end gap-1.5"
      >
        {ticks.map((h, i) =>
          h === null ? (
            <motion.span
              key={i}
              initial={false}
              animate={{
                opacity: active ? 1 : 0.28,
                scaleY: active ? 1 : 0.85,
              }}
              transition={{ duration: dur, ease: SETTLE_EASE }}
              style={{ transformOrigin: "bottom" }}
              className="inline-block h-6 w-2 rounded-[2px] border border-dashed border-accent bg-accent/10"
            />
          ) : (
            <span
              key={i}
              className="inline-block w-1.5 rounded-[1px] bg-ink/22"
              style={{ height: h }}
            />
          )
        )}
      </div>
    );
  }

  if (slug === "bridger") {
    // Short line flips between two languages (verbatim example from Bridger README).
    return (
      <div
        aria-hidden="true"
        className="relative h-5 overflow-hidden text-xs font-medium text-ink/75"
      >
        <motion.span
          initial={false}
          animate={{
            opacity: active ? 0 : 1,
            y: reducedMotion ? 0 : active ? -10 : 0,
          }}
          transition={{ duration: reducedMotion ? 0.12 : 0.34, ease: SETTLE_EASE }}
          className="absolute inset-x-0 top-0 truncate"
        >
          How was your day?
        </motion.span>
        <motion.span
          initial={false}
          animate={{
            opacity: active ? 1 : 0,
            y: reducedMotion ? 0 : active ? 0 : 10,
          }}
          transition={{ duration: reducedMotion ? 0.12 : 0.34, ease: SETTLE_EASE }}
          className="absolute inset-x-0 top-0 truncate text-accent-warm"
        >
          Wie war dein Tag?
        </motion.span>
      </div>
    );
  }

  if (slug === "dupclean") {
    // Two identical file tiles merge into one.
    return (
      <div aria-hidden="true" className="relative flex h-7 items-center gap-2">
        <motion.span
          initial={false}
          animate={{ x: reducedMotion ? 0 : active ? 14 : 0 }}
          transition={{ duration: dur, ease: SETTLE_EASE }}
          className="relative z-10 inline-flex h-6 w-5 items-center justify-center rounded-[3px] border border-line bg-desk text-[9px] font-semibold text-ink/75"
        >
          A
        </motion.span>
        <motion.span
          initial={false}
          animate={{
            x: reducedMotion ? 0 : active ? -14 : 0,
            opacity: active ? 0 : 1,
            scale: active ? 0.92 : 1,
          }}
          transition={{ duration: dur, ease: SETTLE_EASE }}
          className="inline-flex h-6 w-5 items-center justify-center rounded-[3px] border border-[#4f624c]/55 bg-[#4f624c]/14 text-[9px] font-semibold text-[#3f503c]"
        >
          A
        </motion.span>
      </div>
    );
  }

  if (slug === "esol-fps") {
    // Jagged frame-time spikes settle into a flatter line (compositor transform scaleY only).
    const heights = [18, 8, 22, 10, 20, 9, 19, 11, 23, 8, 17, 12];
    return (
      <div aria-hidden="true" className="flex h-6 items-end gap-1">
        {heights.map((h, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{
              scaleY: active ? 11 / h : 1,
              opacity: active ? 0.9 : 0.45,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.4,
              delay: reducedMotion ? 0 : i * 0.014,
              ease: SETTLE_EASE,
            }}
            style={{ height: h, transformOrigin: "bottom" }}
            className="inline-block w-1.5 rounded-[1px] bg-[#38484f]"
          />
        ))}
      </div>
    );
  }

  // bling-chaos: minimalist open-cuff bracelet SVG wrapped in HTML div turns a few degrees.
  return (
    <div aria-hidden="true" className="flex h-7 items-center">
      <motion.div
        initial={false}
        animate={{ rotate: reducedMotion ? 0 : active ? 14 : 0 }}
        transition={{ duration: dur, ease: SETTLE_EASE }}
        className="inline-flex h-7 w-7 items-center justify-center"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M19.8 7.6A9 9 0 1 0 22.8 16.5"
            stroke="#8d6b38"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="20.4" cy="7.2" r="1.4" fill="#8d6b38" />
          <circle cx="22.8" cy="17.2" r="1.4" fill="#8d6b38" />
        </svg>
      </motion.div>
    </div>
  );
}
