import type { JSX } from 'react';
import clsx from 'clsx';
import { ribsDay, type Answers } from '@/lib/guide/cooks';
import type { FuelKey } from '@/lib/guide/fuel';

const toneClasses = {
  smoke: 'bg-art-fill-strong text-foreground',
  stall: 'bg-sunken text-muted',
  tender: 'bg-accent text-accent-foreground',
} as const;

// The bar is a grid of half hours, from ribs on to the long end: 4 to 10 hours.
const colsClasses: Record<number, string> = {
  8: 'grid-cols-8',
  10: 'grid-cols-10',
  12: 'grid-cols-12',
  14: 'grid-cols-14',
  16: 'grid-cols-16',
  18: 'grid-cols-18',
  20: 'grid-cols-20',
};
const spanClasses = [
  'hidden',
  'col-span-1',
  'col-span-2',
  'col-span-3',
  'col-span-4',
  'col-span-5',
  'col-span-6',
  'col-span-7',
  'col-span-8',
  'col-span-9',
  'col-span-10',
  'col-span-11',
  'col-span-12',
  'col-span-13',
  'col-span-14',
  'col-span-15',
  'col-span-16',
  'col-span-17',
  'col-span-18',
  'col-span-19',
  'col-span-20',
] as const;

/** How the short ribs' day runs for the docket's answers: a bar of the phases from ribs-on, then a departure-board timeline. */
export function RibsDay({ answers, fuel }: { answers: Answers; fuel: FuelKey }): JSX.Element {
  const day = ribsDay(answers, fuel);
  return (
    <section aria-labelledby="ribs-day" className="mt-8">
      <h2 id="ribs-day" className="text-title">
        How the day runs
      </h2>
      <p className="mt-0.5 text-secondary text-muted">Hours from when the ribs go on.</p>
      <div
        role="img"
        aria-label={day.summary}
        className={clsx(
          'mt-2 grid h-6 overflow-hidden rounded-md border border-border bg-surface',
          colsClasses[day.hours * 2]
        )}
      >
        {day.phases.map(phase => (
          <span
            key={phase.name}
            className={clsx(
              'flex items-center overflow-hidden border-r border-surface px-2 text-caption font-medium whitespace-nowrap last:border-r-0',
              toneClasses[phase.tone],
              spanClasses[(phase.to - phase.from) * 2]
            )}
          >
            {phase.name}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between font-mono text-micro text-muted">
        {Array.from({ length: day.hours + 1 }, (_, h) => (
          <span key={h}>{h}h</span>
        ))}
      </div>
      <table className="mt-4 w-full border-collapse text-left text-secondary">
        <tbody>
          {day.rows.map(item => (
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
