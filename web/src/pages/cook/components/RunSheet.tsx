import type { JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { timerText } from '@/lib/clock';
import { totalMinutes, type Cook } from '@/lib/guide/cooks';
import { duration, type ClockTime, type Schedule } from '@/lib/guide/planner';

interface RunSheetProps {
  cook: Cook;
  plan: Schedule;
  /** The step open in the sheet, and drawn on the kettle. */
  selected: number;
  onSelect: (step: number) => void;
  /** Open cook mode at a step. */
  onStartAt: (step: number) => void;
}

function Day({ at, prev }: { at: ClockTime; prev?: ClockTime }): JSX.Element | null {
  if (at.day === 0 || at.day === prev?.day) return null;
  return <span className="block font-sans text-micro text-warn">{at.day < 0 ? 'day before' : 'next day'}</span>;
}

/**
 * Every step with the clock time it starts, from the docket's answers: a
 * restaurant run sheet. Tap a step to read it (and see it on the kettle), or
 * start cooking from there.
 */
export function RunSheet({ cook, plan, selected, onSelect, onStartAt }: RunSheetProps): JSX.Element {
  return (
    <section aria-labelledby="run-sheet">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="run-sheet" className="text-title">
          Run sheet
        </h2>
        <p className="text-caption text-muted">
          {cook.steps.length} steps · {duration(totalMinutes(cook))} all up
        </p>
      </div>
      <ol className="mt-2 overflow-hidden rounded-lg border border-border bg-surface">
        {cook.before && (
          <li className="flex gap-3 border-b border-border bg-sunken px-3 py-2">
            <span className="w-16 shrink-0 font-mono text-caption text-muted">Before</span>
            <p className="text-secondary">{cook.before}</p>
          </li>
        )}
        {cook.steps.map((step, i) => {
          const open = i === selected;
          const at = plan.steps[i];
          return (
            <li
              key={step.title}
              className={clsx(
                'relative border-t border-border first:border-t-0',
                open && 'bg-sunken before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent'
              )}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => onSelect(i)}
                className="flex min-h-11 w-full items-center gap-3 px-3 py-1.5 text-left hover:bg-sunken"
              >
                <span className="w-16 shrink-0 font-mono text-caption">
                  {at?.label}
                  {at && <Day at={at} prev={plan.steps[i - 1]} />}
                </span>
                <span className={clsx('min-w-0 flex-1 text-secondary', open ? 'font-semibold' : 'font-medium')}>
                  {step.title}
                </span>
                {step.target && (
                  <span className="font-mono text-caption whitespace-nowrap text-target">{step.target}</span>
                )}
                {step.timer && (
                  <span className="flex items-center gap-1 font-mono text-caption whitespace-nowrap text-muted">
                    <Icon name="plan" className="size-3.5" />
                    {timerText(step.timer.minutes)}
                  </span>
                )}
              </button>
              {open && (
                <div className="pr-3 pb-3 pl-22 motion-safe:animate-fade-in">
                  <p className="text-secondary">{step.text}</p>
                  <button
                    type="button"
                    onClick={() => onStartAt(i)}
                    className="mt-2 flex h-9 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 text-secondary font-medium hover:bg-background"
                  >
                    Cook from this step
                    <Icon name="arrow" className="size-4" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
        <li className="flex min-h-11 items-center gap-3 border-t border-border px-3 py-1.5">
          <span className="w-16 shrink-0 font-mono text-caption font-medium text-accent">
            {plan.finish.label}
            <Day at={plan.finish} prev={plan.steps.at(-1)} />
          </span>
          <span className="flex items-center gap-1.5 text-secondary font-semibold">
            <Icon name="flame" className="size-4 text-accent" />
            {cook.finish}
          </span>
        </li>
      </ol>
    </section>
  );
}
