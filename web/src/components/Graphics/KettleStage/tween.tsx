import type { ReactNode } from 'react';
import type { KettleState } from '@/lib/guide/kettle';
import { NUDGED } from './geometry';

/**
 * A drawing is a fixed list of layers. Between two steps, a layer whose key
 * is the same in both is drawn once; one that differs fades out while the
 * new one fades in, travelling into place (the lid lowers, the grate and
 * food go on) unless only its look changed (coals catching, a vent turning).
 */
export interface Layer {
  id: string;
  /** `kind:variant`; empty when the layer is absent at this step. */
  key: string;
  node: ReactNode;
  /** How far (drawing units) it travels down into place as it arrives. */
  travel?: number;
}

/** The values that change smoothly between steps rather than switching. */
export interface Cont {
  /** How far round the snake has burnt. */
  burn: number;
  /** The One-Touch handle: 0 open, 1 smoke, 2 shut. */
  vents: number;
  /** The lid damper tab: -1 open, 0 half, 1 shut. */
  lv: number;
  /** The chimney tipping over to pour: 0 upright, 1 poured. */
  tip: number;
  /** How browned the food is. */
  char: number;
}

const VENTS = { open: 0, smoke: NUDGED, closed: 2 } as const;
const LV = { open: -1, half: 0, closed: 1 } as const;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const tipOf = (s: KettleState): number => (s.chim === 'pour' ? 1 : 0);
const tips = (s: KettleState): boolean => s.chim === 'onLit' || s.chim === 'pour';

/** The smooth values `mix` of the way from `a` to `b`. */
export function contBetween(a: KettleState, b: KettleState | undefined, mix: number): Cont {
  const to = b ?? a;
  return {
    burn: lerp(a.burn, to.burn, mix),
    vents: lerp(VENTS[a.vents], VENTS[to.vents], mix),
    lv: lerp(LV[a.lv], LV[to.lv], mix),
    // Only a chimney on the grate in both steps swings; one coming or going keeps its own angle.
    tip: tips(a) && tips(to) ? lerp(tipOf(a), tipOf(to), mix) : tips(a) ? tipOf(a) : tipOf(to),
    char: lerp(a.char, to.char, mix),
  };
}

/** Ease in and out, so movement starts and lands softly. */
const ease = (t: number): number => t * t * (3 - 2 * t);

/** A layer `p` of the way present: faded, and short of its place by what it has left to travel. */
function present(p: number, travel: number, children: ReactNode): ReactNode {
  if (p <= 0.001) return null;
  const e = ease(p);
  return (
    <g opacity={e.toFixed(3)} transform={travel ? `translate(0 ${(-travel * (1 - e)).toFixed(1)})` : undefined}>
      {children}
    </g>
  );
}

const kind = (key: string): string => key.split(':')[0] ?? '';

/** The layers of step `a` turning into those of step `b`, `mix` of the way there. */
export function compose(a: readonly Layer[], b: readonly Layer[] | undefined, mix: number): ReactNode {
  return a.map((la, i) => {
    const lb = b?.[i];
    if (!lb || mix <= 0) return la.key ? <g key={la.id}>{la.node}</g> : null;
    if (la.key === lb.key) return lb.key ? <g key={la.id}>{lb.node}</g> : null;
    const travel = la.key && lb.key && kind(la.key) === kind(lb.key) ? 0 : (lb.travel ?? la.travel ?? 0);
    return (
      <g key={la.id}>
        {la.key && present(1 - mix, travel, la.node)}
        {lb.key && present(mix, travel, lb.node)}
      </g>
    );
  });
}
