import { useId, useRef, useState, type JSX, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Part, Point } from '@/lib/guide/parts';
import { paintFor, type NoteSpec } from './geometry';
import { sideNotes, topNotes } from './notes';
import { Defs, Note } from './paint';
import { SideView } from './SideView';
import { TopView } from './TopView';
import type { KettleStageProps, View } from './KettleStage.types';

const NARROW = '(max-width: 63.99rem)';
/** The side cutaway's window: the whole scene, or cropped closer on a narrow screen. */
const SIDE_BOX = { wide: [0, 0, 640, 520], narrow: [0, 34, 560, 476] } as const;

/** One numbered part on a drawing, a button you can tab to. */
function Badge({
  n,
  at,
  name,
  selected,
  onSelect,
}: {
  n: number;
  at: Point;
  name: string;
  selected: boolean;
  onSelect: () => void;
}): JSX.Element {
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  };
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${n}. ${name}`}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      transform={`translate(${at[0]} ${at[1]})`}
      className="group cursor-pointer outline-none"
    >
      <circle r="24" fill="none" pointerEvents="all" />
      {selected && (
        <circle
          r="17"
          fill="none"
          strokeWidth={3}
          className="origin-center stroke-art-flame-tip transform-fill motion-safe:animate-ping"
        />
      )}
      <circle
        r={selected ? 18 : 15}
        strokeWidth={3}
        className={clsx(
          'transition-all group-hover:stroke-art-flame-tip group-focus-visible:stroke-accent',
          selected ? 'fill-art-flame-tip stroke-stage' : 'fill-art-paper stroke-stage'
        )}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        className="pointer-events-none fill-stage font-mono text-caption font-bold"
      >
        {n}
      </text>
    </g>
  );
}

function Figure({
  label,
  hidden,
  viewBox,
  ratio,
  children,
}: {
  label: string;
  hidden: boolean;
  viewBox: readonly number[];
  ratio: 'side' | 'top';
  children: ReactNode;
}): JSX.Element {
  return (
    <figure
      className={clsx(
        'relative m-0 overflow-hidden rounded-lg border border-stage-raised bg-stage',
        ratio === 'side' ? 'flex-123' : 'flex-100',
        hidden && 'hidden'
      )}
    >
      <svg viewBox={viewBox.join(' ')} role="group" aria-label={label} className="block h-auto w-full">
        {children}
      </svg>
      <figcaption className="pointer-events-none absolute top-3 left-4 font-mono text-micro font-semibold tracking-wide text-stage-muted uppercase">
        {label}
      </figcaption>
    </figure>
  );
}

/**
 * The kettle drawn two ways, side cutaway and top down, side by side on a
 * wide screen and one at a time on a narrow one. Notes and part numbers sit
 * on the drawings; a swipe steps the lesson.
 */
export function KettleStage({ state, prev, notes = true, parts, only, onSwipe }: KettleStageProps): JSX.Element {
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, '');
  const sidePaint = paintFor(`${prefix}s`);
  const topPaint = paintFor(`${prefix}t`);
  const narrow = useMediaQuery(NARROW);
  // The view the toggle chose, and which picked part it was chosen for.
  const [chosen, setChosen] = useState<{ view: View; forPart?: number }>({ view: 'side' });
  const startRef = useRef<{ x: number; y: number } | null>(null);

  // A newly picked part that only one drawing shows switches a narrow screen to that drawing.
  const picked: Part | undefined = parts?.list[parts.selected];
  const view: View =
    picked && chosen.forPart !== parts?.selected && !picked[chosen.view]
      ? chosen.view === 'side'
        ? 'top'
        : 'side'
      : chosen.view;
  const sideBox = narrow ? SIDE_BOX.narrow : SIDE_BOX.wide;

  const badges = (where: View): ReactNode =>
    parts?.list.map((part, i) => {
      const at = part[where];
      return at ? (
        <Badge
          key={part.name}
          n={i + 1}
          at={at}
          name={part.name}
          selected={i === parts.selected}
          onSelect={() => parts.onSelect(i)}
        />
      ) : null;
    });
  const notesFor = (list: NoteSpec[]): ReactNode =>
    notes && !parts ? list.map(note => <Note key={`${note.text}${note.x}`} {...note} />) : null;

  return (
    <div
      className="relative flex touch-pan-y gap-3 select-none max-lg:flex-col"
      onPointerDown={e => (startRef.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={e => {
        const from = startRef.current;
        startRef.current = null;
        if (!from || !onSwipe) return;
        const dx = e.clientX - from.x;
        const dy = e.clientY - from.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) onSwipe(dx < 0 ? 1 : -1);
      }}
    >
      <Figure
        label="Side cutaway"
        hidden={only ? only !== 'side' : narrow && view !== 'side'}
        viewBox={sideBox}
        ratio="side"
      >
        <Defs prefix={`${prefix}s`} />
        <SideView state={state} prev={prev} paint={sidePaint} />
        {notesFor(sideNotes(state))}
        {badges('side')}
      </Figure>
      <Figure
        label="Top down"
        hidden={only ? only !== 'top' : narrow && view !== 'top'}
        viewBox={[0, 0, 420, 420]}
        ratio="top"
      >
        <Defs prefix={`${prefix}t`} />
        <TopView state={state} prev={prev} paint={topPaint} />
        {notesFor(topNotes(state))}
        {badges('top')}
      </Figure>
      {narrow && !only && (
        <div
          role="group"
          aria-label="View"
          className="absolute bottom-3 left-3 flex gap-1 rounded-full border border-stage-raised bg-stage p-1"
        >
          {(['side', 'top'] as const).map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setChosen({ view: v, forPart: parts?.selected })}
              className={clsx(
                'min-h-9 rounded-full px-3 text-caption font-semibold',
                view === v ? 'bg-art-flame-tip text-stage' : 'text-stage-foreground'
              )}
            >
              {v === 'side' ? 'Side' : 'Top down'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
