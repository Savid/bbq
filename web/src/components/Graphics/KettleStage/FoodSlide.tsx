import { useLayoutEffect, useRef, type JSX, type ReactNode } from 'react';
import type { Food } from '@/lib/guide/kettle';

interface FoodSlideProps {
  food: Food;
  /** The food at the step before. */
  from: Food | null;
  /** How far the food moved from `from` to `food`, when it slides rather than appears. */
  offset: (from: Food, to: Food) => readonly [number, number] | undefined;
  /** Drop in from above instead, because new food went on. */
  dropIn: boolean;
  children: ReactNode;
}

/** Food that slides across the grate when it moves, and drops on when it's new. */
export function FoodSlide({ food, from, offset, dropIn, children }: FoodSlideProps): JSX.Element {
  const ref = useRef<SVGGElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !from || from === food || typeof el.animate !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const delta = offset(from, food);
    if (!delta) return;
    el.animate([{ transform: `translate(${delta[0]}px, ${delta[1]}px)` }, { transform: 'translate(0, 0)' }], {
      duration: 700,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    });
    // Only a change of food moves it; `from` and `offset` change with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate once per move, not per render
  }, [food]);

  return (
    <g ref={ref} className={dropIn ? 'motion-safe:animate-drop' : undefined}>
      {children}
    </g>
  );
}
