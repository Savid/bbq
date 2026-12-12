import { useRef, type JSX, type PointerEvent } from 'react';
import clsx from 'clsx';
import { KettleStage } from '@/components/Graphics/KettleStage';
import type { KettleState } from '@/lib/guide/kettle';
import type { Scrubber as ScrubberState } from '@/pages/cook/hooks/useScrubber';
import { Scrubber } from './Scrubber';

interface ScrubStageProps {
  /** The kettle at each step. */
  states: readonly KettleState[];
  scrubber: ScrubberState;
  titles: readonly string[];
  /** Cook mode: no caption under the drawing and no step numbers under the slider, to save room. */
  compact?: boolean;
}

/**
 * The kettle drawings over the cook's timeline: drag the drawing sideways
 * or the slider, or press play, and it glides between steps.
 */
export function ScrubStage({ states, scrubber, titles, compact = false }: ScrubStageProps): JSX.Element {
  const { pos, scrub, settle } = scrubber;
  const count = states.length;
  const base = Math.min(Math.floor(pos), count - 1);
  const mix = pos - base;
  const state = states[base] ?? states[0];
  const dragRef = useRef<{ x: number; y: number; from: number; width: number; on: boolean } | null>(null);

  // Dragging the drawing sideways scrubs through the steps: its full width covers four.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    dragRef.current = { x: e.clientX, y: e.clientY, from: pos, width: e.currentTarget.clientWidth || 400, on: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      drag.on = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    scrub(drag.from - (dx / drag.width) * 4);
  };
  const onPointerEnd = (): void => {
    if (dragRef.current?.on) settle();
    dragRef.current = null;
  };

  if (!state) throw new Error('a cook needs steps');

  return (
    <div>
      <div
        className={clsx('cursor-grab touch-pan-y active:cursor-grabbing', compact && '[&_figcaption]:hidden')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <KettleStage state={state} next={mix > 0 ? states[base + 1] : undefined} mix={mix} />
      </div>
      <Scrubber scrubber={scrubber} titles={titles} ticks={!compact} />
    </div>
  );
}
