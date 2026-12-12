import type { KettleState } from '@/lib/guide/kettle';
import type { Part } from '@/lib/guide/parts';

export interface KettleStageProps {
  /** The kettle to draw. */
  state: KettleState;
  /** The kettle at the next step, when the drawing is part way there. */
  next?: KettleState;
  /** How far from `state` to `next`, 0 to 1. */
  mix?: number;
  /** Handwritten notes naming what's on the drawing. Default true. */
  notes?: boolean;
  /** Numbered parts to pick on the drawings, instead of notes. */
  parts?: {
    list: readonly Part[];
    selected: number;
    onSelect: (index: number) => void;
  };
  /** Draw only this view, on every screen. */
  only?: View;
  /** On a phone, draw shorter and drop the caption, to leave room for the step under it. */
  compact?: boolean;
  /** A sideways swipe on the drawings: 1 for next, -1 for back. */
  onSwipe?: (direction: 1 | -1) => void;
}

export type View = 'side' | 'top';
