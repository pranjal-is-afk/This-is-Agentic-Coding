let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

/**
 * Short synthesized four-hit acoustic tom fill (high -> mid -> low -> floor).
 * Triggered only by visitor gesture (drumsticks tap or Phase 3 terminal `fill`).
 */
export function playTomFill(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const hits = [
    { offset: 0, startFreq: 215, endFreq: 118, gain: 0.24, decay: 0.16 },
    { offset: 0.095, startFreq: 185, endFreq: 102, gain: 0.22, decay: 0.16 },
    { offset: 0.19, startFreq: 152, endFreq: 84, gain: 0.25, decay: 0.19 },
    { offset: 0.295, startFreq: 112, endFreq: 56, gain: 0.3, decay: 0.28 },
  ];

  for (const hit of hits) {
    const start = now + hit.offset;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(hit.startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(hit.endFreq, start + hit.decay);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(hit.gain, start + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, start + hit.decay);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + hit.decay + 0.02);
  }
}
