import type { JSX } from 'react';
import clsx from 'clsx';
import { RIBS_DAY, RIBS_PHASES } from '@/lib/guide/reference';

const HOURS = [0, 2, 4, 6, 8, 10];

const toneClasses = {
  smoke: 'bg-art-wood text-art-paper',
  stall: 'bg-art-iron text-art-paper',
  tender: 'bg-art-ember-deep text-art-paper',
} as const;

// Each phase's place on the 10-hour bar, as whole tenths.
const startClasses = [
  'left-0',
  'left-1/10',
  'left-2/10',
  'left-3/10',
  'left-4/10',
  'left-5/10',
  'left-6/10',
  'left-7/10',
  'left-8/10',
  'left-9/10',
] as const;
const widthClasses = [
  'w-0',
  'w-1/10',
  'w-2/10',
  'w-3/10',
  'w-4/10',
  'w-5/10',
  'w-6/10',
  'w-7/10',
  'w-8/10',
  'w-9/10',
  'w-full',
] as const;

/** How the short ribs' day runs: a bar of the phases from ribs-on, then the timeline. */
export function RibsDay(): JSX.Element {
  return (
    <section aria-labelledby="ribs-day" className="mt-12">
      <h2 id="ribs-day" className="text-heading font-black">
        How the day runs
      </h2>
      <p className="mt-1 text-muted">Hours from when the ribs go on.</p>
      <div
        role="img"
        aria-label="Over about 10 hours: smoke to 4 hours, the stall about 4 to 6, the tender window 6 to 10"
        className="relative mt-5 h-12 overflow-hidden rounded-md bg-sunken"
      >
        {RIBS_PHASES.map(phase => (
          <span
            key={phase.name}
            className={clsx(
              'absolute inset-y-0 flex origin-left items-center px-3 text-caption font-semibold whitespace-nowrap motion-safe:animate-grow',
              toneClasses[phase.tone],
              startClasses[phase.from],
              widthClasses[phase.to - phase.from]
            )}
          >
            {phase.name}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex justify-between font-mono text-micro text-muted">
        {HOURS.map(h => (
          <span key={h}>{h} h</span>
        ))}
      </div>
      <ol className="mt-8 grid gap-0">
        {RIBS_DAY.map((item, i) => (
          <li
            key={item.title}
            className="relative grid gap-1 border-l-2 border-border py-3 pl-6 sm:grid-cols-6 sm:gap-6"
          >
            <span
              aria-hidden="true"
              className={clsx(
                'absolute top-5 -left-2 size-3.5 rounded-full border-2',
                i === RIBS_DAY.length - 1 ? 'border-accent bg-accent' : 'border-accent bg-background'
              )}
            />
            <time className="font-mono text-lead font-bold text-accent">{item.at}</time>
            <div className="sm:col-span-5">
              <strong className="block">{item.title}</strong>
              <span className="text-muted">{item.text}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
