import type { JSX } from 'react';
import clsx from 'clsx';
import type { Step } from '@/lib/guide/cooks';
import { duration, type ClockTime } from '@/lib/guide/schedule';

interface RunSheetProps {
  steps: readonly Step[];
  times: readonly ClockTime[];
  /** The step you're on; none before the cook starts. */
  current?: number;
  /** Open a step; without it the sheet is read-only. */
  onPick?: (step: number) => void;
}

/** Every step against the clock, like a kitchen's run sheet: when it starts, what it is, about how long it runs. */
export function RunSheet({ steps, times, current, onPick }: RunSheetProps): JSX.Element {
  return (
    <ol aria-label="Run sheet" className="overflow-hidden rounded-lg border border-border bg-surface">
      {steps.map((step, i) => {
        const at = times[i];
        const here = i === current;
        const done = current !== undefined && i < current;
        const row = (
          <>
            <span
              aria-hidden="true"
              className={clsx('w-17 shrink-0 font-mono text-caption', here ? 'text-accent' : 'text-muted')}
            >
              {at?.label}
              {at && at.daysBefore > 0 && <span className="block font-sans text-micro text-warn">day before</span>}
            </span>
            <span
              aria-hidden="true"
              className={clsx(
                'grid size-5 shrink-0 place-items-center rounded-full border font-mono text-micro',
                here
                  ? 'border-accent bg-accent text-accent-foreground'
                  : done
                    ? 'border-border-strong text-muted'
                    : 'border-border text-muted'
              )}
            >
              {done ? '✓' : i + 1}
            </span>
            <span aria-hidden="true" className={clsx('min-w-0 flex-1', done && 'text-muted', here && 'font-medium')}>
              {step.title}
            </span>
            <span aria-hidden="true" className="shrink-0 font-mono text-caption text-muted">
              {duration(step.minutes)}
            </span>
          </>
        );
        return (
          <li
            key={step.title}
            aria-current={here ? 'step' : undefined}
            className={clsx(
              'relative border-t border-border first:border-t-0',
              here && 'bg-sunken before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent'
            )}
          >
            {onPick ? (
              <button
                type="button"
                onClick={() => onPick(i)}
                className="flex min-h-10 w-full items-center gap-2.5 px-3 py-1.5 text-left text-secondary hover:bg-sunken"
              >
                <span className="sr-only">
                  Step {i + 1}: {step.title}
                </span>
                {row}
              </button>
            ) : (
              <div className="flex min-h-9 items-center gap-2.5 px-3 py-1.5 text-secondary">
                <span className="sr-only">
                  {at?.label} {step.title}
                </span>
                {row}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
