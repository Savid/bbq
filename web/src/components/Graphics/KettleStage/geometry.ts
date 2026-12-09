import type { Food, KettleState } from '@/lib/guide/kettle';

/** Gradient references for one drawing: `url(#<prefix>-<name>)`. */
export type Paint = (name: GradientName) => string;

export type GradientName =
  'cavityL' | 'cavityC' | 'cavityDark' | 'hot' | 'glow' | 'bowl' | 'enamel' | 'steel' | 'flame' | 'arrow';

export function paintFor(prefix: string): Paint {
  return name => `url(#${prefix}-${name})`;
}

export interface NoteSpec {
  text: string;
  x: number;
  y: number;
  align?: 'start' | 'middle';
}

/** Food's x on the side cutaway, so it can slide from spot to spot. */
export const SIDE_FOOD_X: Record<Food, number> = {
  steakL: 240,
  steakR: 410,
  wingsR: 410,
  wingsL: 230,
  ribs: 318,
  chicken: 320,
};

/** The top view's centre. */
export const C = 210;

/** A point at `angle` degrees (clockwise from 3 o'clock) and radius `r` from the centre. */
export function polar(angle: number, r: number): [number, number] {
  return [C + r * Math.cos((angle * Math.PI) / 180), C + r * Math.sin((angle * Math.PI) / 180)];
}

/** Where the lid vent sits over the top view. */
export function ventAt(s: KettleState): [number, number] {
  if (s.food === 'ribs') return [252, 190];
  if (s.food === 'chicken') return [C, C];
  return s.vent === 'l' ? [120, 140] : [300, 140];
}
