import { useEffect, useRef, useState } from 'react';

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How long a move takes, in ms. */
const SPRING_MS = 700;

/**
 * A damped spring let go from rest, over the move's time 0 to 1: it is most
 * of the way there by a third of the time, runs about 9% past, and settles.
 */
const springEase = (t: number): number => {
  const decay = 4.8; // damping ratio 0.6 × natural frequency 8
  const freq = 6.4; // the frequency it rings at
  return 1 - Math.exp(-decay * t) * (Math.cos(freq * t) + (decay / freq) * Math.sin(freq * t));
};

/**
 * A number that follows `target` like a spring: when the target changes it
 * moves there over about 0.6 s, overshooting a little, one frame at a time.
 * With reduced motion it jumps. `period` makes it take the short way round a
 * value that wraps, such as minutes in a day.
 */
export function useSpring(target: number, period?: number): number {
  const [value, setValue] = useState(target);
  const valueRef = useRef(target);

  useEffect(() => {
    const from = valueRef.current;
    let to = target;
    if (period) to += Math.round((from - target) / period) * period;
    if (from === to) return;
    const start = performance.now();
    const instant = reducedMotion();
    let frame = requestAnimationFrame(function step(now) {
      const t = instant ? 1 : Math.min((now - start) / SPRING_MS, 1);
      const v = t >= 1 ? to : from + (to - from) * springEase(t);
      valueRef.current = v;
      setValue(v);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, period]);

  return value;
}
