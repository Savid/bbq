import type { KettleState } from '@/lib/guide/kettle';
import type { Part } from '@/lib/guide/parts';

export interface KettleStageProps {
  /** The kettle to draw. */
  state: KettleState;
  /** The kettle at the step before, so changed parts move in. */
  prev?: KettleState;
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
  /** A sideways swipe on the drawings: 1 for next, -1 for back. */
  onSwipe?: (direction: 1 | -1) => void;
}

export type View = 'side' | 'top';
