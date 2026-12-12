import { useEffect, useRef, useState } from 'react';

export interface Scrubber {
  /** Where the drawing is, in steps: 2.4 is 40% of the way from step 3 to step 4. */
  pos: number;
  /** The step it's resting on or gliding to, so a quick second tap counts from there. */
  step: number;
  playing: boolean;
  /** Follow a drag exactly, without snapping. */
  scrub: (to: number) => void;
  /** Let go of a drag: glide to the nearest step. */
  settle: () => void;
  /** Glide to a step. */
  goTo: (step: number) => void;
  /** Play through the remaining steps, pausing on each; again to stop. */
  togglePlay: () => void;
}

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** How long a glide takes and how long play holds each step, in ms. */
const GLIDE_MS = 380;
const GLIDE_PER_STEP_MS = 420;
const PLAY_GLIDE_MS = 1500;
const PLAY_HOLD_MS = 1400;

/**
 * A continuous position through a cook's steps, for a scrubber: drags move
 * it freely, releases and buttons glide it to a step, and play walks it
 * through the cook. `onStep` hears each step it comes to rest on.
 */
export function useScrubber(count: number, start: number, onStep: (step: number) => void): Scrubber {
  const [pos, setPos] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [dest, setDest] = useState<number | null>(null);
  const posRef = useRef(start);
  const frameRef = useRef<number | null>(null);
  const holdRef = useRef<number | null>(null);
  const onStepRef = useRef(onStep);
  useEffect(() => {
    onStepRef.current = onStep;
  });

  const clamp = (v: number): number => Math.min(count - 1, Math.max(0, v));
  const set = (v: number): void => {
    posRef.current = v;
    setPos(v);
  };
  const stopMotion = (): void => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (holdRef.current !== null) window.clearTimeout(holdRef.current);
    frameRef.current = null;
    holdRef.current = null;
  };

  useEffect(() => stopMotion, []);

  const glide = (target: number, ms: number, done?: () => void): void => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    const to = clamp(Math.round(target));
    const from = posRef.current;
    if (reducedMotion() || from === to) {
      set(to);
      setDest(null);
      onStepRef.current(to);
      done?.();
      return;
    }
    setDest(to);
    const began = performance.now();
    const tick = (now: number): void => {
      const t = Math.min(1, (now - began) / ms);
      set(from + (to - from) * easeInOut(t));
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        frameRef.current = null;
        setDest(null);
        onStepRef.current(to);
        done?.();
      }
    };
    frameRef.current = requestAnimationFrame(tick);
  };

  const stop = (): void => {
    stopMotion();
    setDest(null);
    setPlaying(false);
  };

  const playFrom = (step: number): void => {
    if (step >= count - 1) {
      setPlaying(false);
      return;
    }
    glide(step + 1, PLAY_GLIDE_MS, () => {
      holdRef.current = window.setTimeout(() => playFrom(step + 1), PLAY_HOLD_MS);
    });
  };

  return {
    pos,
    step: dest ?? clamp(Math.round(pos)),
    playing,
    scrub: to => {
      stop();
      set(clamp(to));
    },
    settle: () => glide(posRef.current, GLIDE_MS),
    goTo: step => {
      stopMotion();
      setPlaying(false);
      const distance = Math.abs(clamp(step) - posRef.current);
      glide(step, Math.min(1400, GLIDE_MS + GLIDE_PER_STEP_MS * Math.max(0, distance - 1)));
    },
    togglePlay: () => {
      if (playing) {
        stop();
        glide(posRef.current, GLIDE_MS);
        return;
      }
      setPlaying(true);
      const at = Math.round(posRef.current);
      if (at >= count - 1) glide(0, 900, () => playFrom(0));
      else playFrom(at);
    },
  };
}
