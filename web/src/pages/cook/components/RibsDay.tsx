import type { JSX } from 'react';
import clsx from 'clsx';
import { RIBS_DAY, RIBS_PHASES } from '@/lib/guide/reference';

const HOURS = [0, 2, 4, 6, 8, 10];

const toneClasses = {
  smoke: 'bg-art-fill-strong text-foreground',
  stall: 'bg-sunken text-muted',
  tender: 'bg-accent text-accent-foreground',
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

/** How the short ribs' day runs: a bar of the phases from ribs-on, then a departure-board timeline. */
export function RibsDay(): JSX.Element {
  return (
    <section aria-labelledby="ribs-day" className="mt-8">
      <h2 id="ribs-day" className="text-title">
        How the day runs
      </h2>
      <p className="mt-0.5 text-secondary text-muted">Hours from when the ribs go on.</p>
      <div
        role="img"
        aria-label="Over about 10 hours: smoke to 4 hours, the stall about 4 to 6, the tender window 6 to 10"
        className="relative mt-2 h-6 overflow-hidden rounded-md border border-border bg-surface"
      >
        {RIBS_PHASES.map(phase => (
          <span
            key={phase.name}
            className={clsx(
              'absolute inset-y-0 flex items-center border-r border-surface px-2 text-caption font-medium whitespace-nowrap',
              toneClasses[phase.tone],
              startClasses[phase.from],
              widthClasses[phase.to - phase.from]
            )}
          >
            {phase.name}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between font-mono text-micro text-muted">
        {HOURS.map(h => (
          <span key={h}>{h}h</span>
        ))}
      </div>
      <table className="mt-4 w-full border-collapse text-left text-secondary">
        <tbody>
          {RIBS_DAY.map(item => (
            <tr key={item.title} className="border-t border-border align-top">
              <td className="w-28 py-1.5 pr-3 font-mono whitespace-nowrap text-accent">{item.at}</td>
              <td className="py-1.5 pr-3 font-medium sm:w-48">
                {item.title}
                <span className="block font-normal text-muted sm:hidden">{item.text}</span>
              </td>
              <td className="py-1.5 text-muted max-sm:hidden">{item.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
