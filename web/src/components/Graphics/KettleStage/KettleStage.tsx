import { useId, useRef, useState, type JSX, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Part, Point } from '@/lib/guide/parts';
import { paintFor, type NoteSpec } from './geometry';
import { sideNotes, topNotes } from './notes';
import { Defs, Note, THIN } from './paint';
import { SideView } from './SideView';
import { TopView } from './TopView';
import type { KettleStageProps, View } from './KettleStage.types';

/** Below this width one drawing shows at a time, picked with a toggle. */
const NARROW = '(max-width: 79.99rem)';
const PHONE = '(max-width: 39.99rem)';
/** The side cutaway's window: the whole kettle, or on a phone the lid down to the ash catcher. */
const SIDE_BOX = { wide: [-40, 30, 780, 750], phone: [0, 44, 600, 500] } as const;
const TOP_BOX = [-34, 0, 496, 420] as const;

/** One numbered part on a drawing, a button you can tab to. */
function Badge({
  n,
  at,
  k,
  name,
  selected,
  onSelect,
}: {
  n: number;
  at: Point;
  /** How much larger than its top-view size, to suit the drawing's scale. */
  k: number;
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
      transform={`translate(${at[0]} ${at[1]}) scale(${k})`}
      className="group cursor-pointer outline-none"
    >
      <circle r="20" fill="none" pointerEvents="all" />
      <circle
        r="13"
        strokeWidth={THIN}
        className={clsx(
          'transition-colors duration-150 group-hover:stroke-accent group-focus-visible:stroke-accent',
          selected ? 'fill-accent stroke-accent' : 'fill-surface stroke-art-ink'
        )}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        className={clsx(
          'pointer-events-none font-mono text-title font-medium',
          selected ? 'fill-accent-foreground' : 'fill-foreground'
        )}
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
  compact,
  children,
}: {
  label: string;
  hidden: boolean;
  viewBox: readonly number[];
  ratio: 'side' | 'top';
  compact: boolean;
  children: ReactNode;
}): JSX.Element {
  return (
    <figure
      className={clsx(
        'm-0 min-w-0 overflow-hidden rounded-lg border border-border bg-surface',
        ratio === 'side' ? 'flex-104' : 'flex-118',
        hidden && 'hidden'
      )}
    >
      <svg
        viewBox={viewBox.join(' ')}
        role="group"
        aria-label={label}
        className={clsx('block w-full', compact ? 'h-auto max-sm:h-52' : 'h-auto')}
      >
        {children}
      </svg>
      <figcaption
        className={clsx('border-t border-border px-3 py-1 text-caption text-muted', compact && 'max-sm:hidden')}
      >
        {label}
      </figcaption>
    </figure>
  );
}

/**
 * The kettle drawn two ways, side cutaway and top down: side by side on a
 * wide screen, one at a time on a narrower one. Labels and part numbers sit
 * on the drawings; a sideways swipe steps the lesson.
 */
export function KettleStage({
  state,
  next,
  mix = 0,
  notes = true,
  parts,
  only,
  compact = false,
  onSwipe,
}: KettleStageProps): JSX.Element {
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, '');
  const paint = paintFor(prefix);
  const narrow = useMediaQuery(NARROW);
  const phone = useMediaQuery(PHONE);
  // The view the toggle chose, and which picked part it was chosen for.
  const [chosen, setChosen] = useState<{ view: View; forPart?: number }>({ view: 'side' });
  const startRef = useRef<{ x: number; y: number } | null>(null);

  // A newly picked part that only one drawing shows switches to that drawing.
  const picked: Part | undefined = parts?.list[parts.selected];
  const view: View =
    picked && chosen.forPart !== parts?.selected && !picked[chosen.view]
      ? chosen.view === 'side'
        ? 'top'
        : 'side'
      : chosen.view;
  const single = !only && narrow;
  const sideBox = phone ? SIDE_BOX.phone : SIDE_BOX.wide;

  // The side drawing spans more units for the same width, so its labels are set larger.
  const k = (where: View): number => (where === 'side' ? 1.35 : 1);
  const badges = (where: View): ReactNode =>
    parts?.list.map((part, i) => {
      const at = part[where];
      return at ? (
        <Badge
          key={part.name}
          n={i + 1}
          at={at}
          k={k(where)}
          name={part.name}
          selected={i === parts.selected}
          onSelect={() => parts.onSelect(i)}
        />
      ) : null;
    });
  // Mid-way between steps the labels hand over: the old ones fade out, the new ones in.
  const labelled = next && mix >= 0.5 ? next : state;
  const labelOpacity = next ? Math.abs(1 - 2 * mix) : 1;
  const notesFor = (where: View, list: NoteSpec[]): ReactNode =>
    notes && !parts ? (
      <g opacity={labelOpacity.toFixed(2)}>
        {list.map(note => (
          <Note key={`${note.text}${note.x}`} {...note} size={16 * k(where)} />
        ))}
      </g>
    ) : null;

  return (
    <div
      className="flex touch-pan-y flex-col gap-2 select-none"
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
      {single && (
        <div
          role="group"
          aria-label="View"
          className="flex gap-px self-start rounded-md border border-border bg-border"
        >
          {(['side', 'top'] as const).map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setChosen({ view: v, forPart: parts?.selected })}
              className={clsx(
                'h-7 px-2.5 text-caption font-medium first:rounded-l-md last:rounded-r-md',
                view === v ? 'bg-foreground text-background' : 'bg-surface text-muted hover:text-foreground'
              )}
            >
              {v === 'side' ? 'Side cutaway' : 'Top down'}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-start gap-2">
        <Figure
          label="Side cutaway"
          hidden={only ? only !== 'side' : single && view !== 'side'}
          viewBox={sideBox}
          ratio="side"
          compact={compact}
        >
          <Defs prefix={prefix} />
          <SideView state={state} next={next} mix={mix} paint={paint} />
          {notesFor('side', sideNotes(labelled))}
          {badges('side')}
        </Figure>
        <Figure
          label="Top down"
          hidden={only ? only !== 'top' : single && view !== 'top'}
          viewBox={TOP_BOX}
          ratio="top"
          compact={compact}
        >
          <TopView state={state} next={next} mix={mix} />
          {notesFor('top', topNotes(labelled))}
          {badges('top')}
        </Figure>
      </div>
    </div>
  );
}
