import type { JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { StepDiagram } from './StepDiagram';
import { PrepTag } from './PrepTag';
import { StepGlyph } from './StepGlyph';
import { Ticker } from './Ticker';
import { timerText } from '@/lib/clock';
import { prepLead, stepMarks, totalMinutes, type Cook } from '@/lib/guide/cooks';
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

/** The rail's stretch in one row, through the glyphs: each row draws its own, under its glyph. */
const railClasses = 'pointer-events-none absolute left-25.5 w-px bg-border-strong';

/** The ring round a step's glyph, on the rail: dashed for prep, away from the fire. */
const nodeClasses =
  'relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border motion-safe:transition-colors motion-safe:duration-300';

/**
 * Every step with the clock time it starts, from the docket's answers: a
 * restaurant run sheet. Tap a step to read it (and see it on the kettle), or
 * start cooking from there. A rail runs down the steps through each one's
 * glyph; the times roll over as the answers change them.
 */
export function RunSheet({ cook, plan, selected, onSelect, onStartAt }: RunSheetProps): JSX.Element {
  const marks = stepMarks(cook);
  return (
    <section aria-labelledby="run-sheet">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="run-sheet" className="text-title">
          Run sheet
        </h2>
        <p className="text-caption text-muted">
          {cook.steps.length} steps · <Ticker text={duration(totalMinutes(cook))} /> all up
        </p>
      </div>
      <ol className="relative isolate mt-2 overflow-hidden rounded-lg border border-border bg-surface">
        {cook.steps.map((step, i) => {
          const open = i === selected;
          const at = plan.steps[i];
          return (
            <li
              key={step.title}
              className={clsx(
                'relative border-t border-border first:border-t-0 motion-safe:animate-settle',
                open && 'bg-sunken before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent'
              )}
            >
              <span aria-hidden="true" className={clsx(railClasses, i === 0 ? 'top-5.5' : 'top-0', 'bottom-0')} />
              <button
                type="button"
                aria-expanded={open}
                onClick={() => onSelect(i)}
                className="group flex min-h-11 w-full items-center gap-3 px-3 py-1.5 text-left hover:bg-sunken"
              >
                <span className="w-16 shrink-0 font-mono text-caption">
                  {at && <Ticker text={at.label} />}
                  {at && <Day at={at} prev={plan.steps[i - 1]} />}
                </span>
                <span
                  className={clsx(
                    nodeClasses,
                    step.prep ? 'border-dashed' : 'border-solid',
                    open
                      ? 'border-accent bg-sunken text-foreground'
                      : 'border-border-strong bg-surface text-muted group-hover:bg-sunken group-hover:text-foreground'
                  )}
                >
                  <StepGlyph mark={marks[i] ?? 'wait'} className="size-4.5" />
                </span>
                <span className={clsx('min-w-0 flex-1 text-secondary', open ? 'font-semibold' : 'font-medium')}>
                  {step.prep && <PrepTag />}
                  {step.title}
                  {step.prep && <span className="block text-caption font-normal text-muted">{prepLead(cook, i)}</span>}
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
              {open && step.diagram && (
                <div className="relative z-10 px-3 pt-1 pb-3 motion-safe:animate-fade-in">
                  <StepDiagram spec={step.diagram} />
                </div>
              )}
              {open && (
                <div className="pr-3 pb-3 pl-32 motion-safe:animate-fade-in">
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
        <li className="relative flex min-h-11 items-center gap-3 border-t border-border px-3 py-1.5">
          <span aria-hidden="true" className={clsx(railClasses, 'top-0 h-5.5')} />
          <span className="w-16 shrink-0 font-mono text-caption font-medium text-accent">
            <Ticker text={plan.finish.label} />
            <Day at={plan.finish} prev={plan.steps.at(-1)} />
          </span>
          <span className={clsx(nodeClasses, 'border-accent bg-accent text-accent-foreground')}>
            <Icon name="flame" className="size-4 motion-safe:animate-ember-2" />
          </span>
          <span className="text-secondary font-semibold">{cook.finish}</span>
        </li>
      </ol>
    </section>
  );
}
