import { useLayoutEffect, useRef, type JSX, type ReactNode } from 'react';
import type { Food } from '@/lib/guide/kettle';

interface FoodSlideProps {
  food: Food;
  /** The food at the step before. */
  from: Food | null;
  /** How far the food moved from `from` to `food`, when it slides rather than appears. */
  offset: (from: Food, to: Food) => readonly [number, number] | undefined;
  /** Fade in instead, because new food went on. */
  fadeIn: boolean;
  children: ReactNode;
}

/** Food that slides across the grate when it moves, and fades in when it's new. */
export function FoodSlide({ food, from, offset, fadeIn, children }: FoodSlideProps): JSX.Element {
  const ref = useRef<SVGGElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !from || from === food || typeof el.animate !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const delta = offset(from, food);
    if (!delta) return;
    el.animate([{ transform: `translate(${delta[0]}px, ${delta[1]}px)` }, { transform: 'translate(0, 0)' }], {
      duration: 150,
      easing: 'ease-out',
    });
    // Only a change of food moves it; `from` and `offset` change with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate once per move, not per render
  }, [food]);

  return (
    <g ref={ref} className={fadeIn ? 'motion-safe:animate-fade-in' : undefined}>
      {children}
    </g>
  );
}
