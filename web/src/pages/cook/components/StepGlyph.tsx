import type { JSX } from 'react';
import clsx from 'clsx';
import type { StepMark } from '@/lib/guide/cooks';

/*
 * The line glyph beside each step on the run sheet, drawn like the app's icons
 * in the text colour, with heat in the drawings' ember. The moving part of
 * each (a flame, smoke, a clock hand, a knife) plays while its step is open
 * or hovered: the glyph sits inside the step's button, which is the `group`.
 */

/** Plays while the step is open or hovered, and never with reduced motion. */
const playClasses = {
  lick: 'motion-safe:group-hover:animate-lick motion-safe:group-aria-expanded:animate-lick',
  climb: 'motion-safe:group-hover:animate-climb motion-safe:group-aria-expanded:animate-climb',
  sweep: 'motion-safe:group-hover:animate-sweep motion-safe:group-aria-expanded:animate-sweep',
  chop: 'motion-safe:group-hover:animate-chop motion-safe:group-aria-expanded:animate-chop',
  drop1: 'motion-safe:group-hover:animate-drop-1 motion-safe:group-aria-expanded:animate-drop-1',
  drop2: 'motion-safe:group-hover:animate-drop-2 motion-safe:group-aria-expanded:animate-drop-2',
} as const;

/** Wisps and coals take turns, each a step behind the last. */
const waftClasses = [
  'motion-safe:group-hover:animate-waft-1 motion-safe:group-aria-expanded:animate-waft-1',
  'motion-safe:group-hover:animate-waft-2 motion-safe:group-aria-expanded:animate-waft-2',
  'motion-safe:group-hover:animate-waft-3 motion-safe:group-aria-expanded:animate-waft-3',
] as const;
const glowClasses = [
  'motion-safe:group-hover:animate-ember-1 motion-safe:group-aria-expanded:animate-ember-1',
  'motion-safe:group-hover:animate-ember-2 motion-safe:group-aria-expanded:animate-ember-2',
  'motion-safe:group-hover:animate-ember-3 motion-safe:group-aria-expanded:animate-ember-3',
] as const;

const FLAME = 'M12 4c3.4 3.2 5 5.8 5 8.4a5 5 0 0 1-10 0c0-1.7.8-3.3 2.5-4.2 0 1.7.8 2.5 1.7 2.5 0-2.5 0-4.2.8-6.7z';

/** Two or three wisps rising from `y`, one after another. */
function Wisps({ xs, y }: { xs: readonly number[]; y: number }): JSX.Element {
  return (
    <>
      {xs.map((x, i) => (
        <path key={x} d={`M${x} ${y}c-1-1 1-1.6 0-2.6s1-1.6 0-2.6`} strokeWidth={1.3} className={waftClasses[i % 3]} />
      ))}
    </>
  );
}

function Glyph({ mark }: { mark: StepMark }): JSX.Element {
  switch (mark) {
    case 'prep':
      // A knife chopping on the board, a pinch of salt falling.
      return (
        <>
          <path d="M3 19h18" />
          <g className={clsx('origin-top-right transform-fill', playClasses.chop)}>
            <path d="M20 9l-3 1.2" strokeWidth={2.4} />
            <path d="M17 10.2 5.5 15.5c3 .6 7-.4 11.5-3.6z" />
          </g>
          <circle cx={7} cy={6} r={0.8} className={playClasses.drop1} />
          <circle cx={10} cy={4.5} r={0.8} className={playClasses.drop2} />
        </>
      );
    case 'kettle':
      // The bowl on its legs, ash dropping out of the vents.
      return (
        <>
          <path d="M4 10h16a8 6.5 0 0 1-16 0z" />
          <path d="M9 16.5 7 21M15 16.5l2 4.5" />
          <path d="M12 18.5v1" className={playClasses.drop1} />
          <path d="M10.5 19v1M13.5 19v1" className={playClasses.drop2} />
        </>
      );
    case 'chimney':
      // The chimney with flame licking out of the top and smoke above.
      return (
        <>
          <path d="M7.5 11h8v10h-8z" />
          <path d="M15.5 14h3v4h-3" />
          <g className={clsx('origin-bottom transform-fill', playClasses.lick)}>
            <path
              d="M11.5 4.5c1.9 1.6 2.6 3.4 1.6 5.2-.4.8-2.8.8-3.2 0-1-1.8-.3-3.6 1.6-5.2z"
              className="stroke-art-hot"
            />
          </g>
        </>
      );
    case 'coals':
      // Two rows of Heat Beads, glowing one after another.
      return (
        <>
          {[
            [6, 15],
            [11, 15],
            [16, 15],
            [8.5, 10.5],
            [13.5, 10.5],
          ].map(([x, y], i) => (
            <ellipse
              key={`${x}`}
              cx={x}
              cy={y}
              rx={2.3}
              ry={1.9}
              className={clsx('fill-art-hot stroke-current', glowClasses[i % 3])}
              fillOpacity={0.35}
            />
          ))}
          <path d="M3 19h18" />
        </>
      );
    case 'wood':
      // A chunk of cherry, smoking.
      return (
        <>
          <path d="M5 13a2.5 4 0 1 0 0 8 2.5 4 0 0 0 0-8zM5 13h13a2.5 4 0 0 1 0 8H5" />
          <Wisps xs={[9, 13, 17]} y={10.5} />
        </>
      );
    case 'pan':
      // The water pan, a drop falling in.
      return (
        <>
          <path d="M3 13h18l-2.5 6h-13z" />
          <path d="M6.5 15.5h11" strokeWidth={1} className="stroke-art-ink-soft" />
          <path d="M12 4.5c1.3 1.7 1.3 3.1 0 4.2-1.3-1.1-1.3-2.5 0-4.2z" className={playClasses.drop1} />
        </>
      );
    case 'lid':
      // The lid on, its vent open, heat rising out.
      return (
        <>
          <path d="M3.5 18a8.5 8 0 0 1 17 0z" />
          <path d="M10 10.2h4" />
          <Wisps xs={[9, 15]} y={7.5} />
        </>
      );
    case 'fire':
      // A flame catching.
      return (
        <g className={clsx('origin-bottom transform-fill', playClasses.lick)}>
          <path d={FLAME} className="stroke-art-hot" />
        </g>
      );
    case 'food':
      // On the grate, sizzling.
      return (
        <>
          <path d="M3 17h18" />
          <rect x={6} y={11.5} width={12} height={5.5} rx={2} />
          <Wisps xs={[9, 12, 15]} y={9} />
        </>
      );
    case 'wait':
      // A clock, its hand sweeping round.
      return (
        <>
          <circle cx={12} cy={13} r={8} />
          <path d="M9 2.5h6" />
          <path d="M12 13V8.5" className={clsx('origin-bottom transform-fill', playClasses.sweep)} />
        </>
      );
    case 'wrap':
      // A parcel of butcher paper, its ends folding in.
      return (
        <>
          <path d="M3 8h18v10H3z" />
          <g className={clsx('origin-left transform-fill', playClasses.lick)}>
            <path d="M3 8l5 5-5 5" />
          </g>
          <g className={clsx('origin-right transform-fill', playClasses.lick)}>
            <path d="M21 8l-5 5 5 5" />
          </g>
        </>
      );
    case 'probe':
      // A thermometer, its reading climbing.
      return (
        <>
          <path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z" />
          <path
            d="M12 9v8"
            strokeWidth={2.2}
            className={clsx('origin-bottom stroke-art-hot transform-fill', playClasses.climb)}
          />
        </>
      );
    case 'shut':
      // The lid with every vent turning shut.
      return (
        <>
          <path d="M3.5 18a8.5 8 0 0 1 17 0z" />
          <circle cx={12} cy={13.5} r={2.4} />
          <path d="M12 11.1v4.8" className={clsx('origin-center transform-fill', playClasses.chop)} />
        </>
      );
  }
}

/** A step's glyph, 24 × 24 in the text colour. */
export function StepGlyph({ mark, className }: { mark: StepMark; className?: string }): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <Glyph mark={mark} />
    </svg>
  );
}
