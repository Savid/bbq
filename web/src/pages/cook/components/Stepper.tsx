import { useEffect, useState, type JSX } from 'react';
import clsx from 'clsx';
import { useNavigate } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { useStoredState } from '@/hooks/useStoredState';
import { useTimer } from '@/hooks/useTimer';
import { COOKS, cookStates, stepKey } from '@/lib/guide/cooks';
import { settings } from '@/lib/guide/kettle';
import { nextLesson } from '@/lib/guide/lessons';
import { WakeLockToggle } from './WakeLockToggle';
import type { StepperProps } from './Stepper.types';

const isStep = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

/**
 * A cook, one step at a time: the drawings change with each step, the card
 * says what to do and offers its timer. Arrow keys and a swipe on the
 * drawings step through; past the last step is the next lesson.
 */
export function Stepper({ cook }: StepperProps): JSX.Element {
  const def = COOKS[cook];
  const states = cookStates(cook);
  const count = def.steps.length;
  const [stored, setStored] = useStoredState(stepKey(cook), 0, isStep);
  const [prev, setPrev] = useState<number | undefined>();
  const index = Math.min(stored, count - 1);
  const step = def.steps[index] ?? def.steps[0];
  const state = states[index] ?? states[0];
  const next = nextLesson(cook);
  const navigate = useNavigate();
  const { start } = useTimer();

  const go = (to: number): void => {
    if (to < 0) return;
    if (to >= count) {
      void navigate({ to: next.path });
      return;
    }
    setPrev(index);
    setStored(to);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target && (/^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName) || target.closest('summary'))) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(index - 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (!step || !state) throw new Error(`${cook} has no steps`);
  const forward = prev === undefined || prev < index;

  return (
    <section aria-label="Steps" className="mt-8 flex flex-col gap-4 xl:flex-row xl:items-stretch">
      <div className="min-w-0 xl:flex-1">
        <KettleStage
          state={state}
          prev={prev === undefined ? undefined : states[prev]}
          onSwipe={dir => go(index + dir)}
        />
      </div>

      <div className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-lift xl:w-card xl:shrink-0">
        <ol className="flex items-center" aria-label="Progress">
          {def.steps.map((s, i) => (
            <li key={s.title} className="relative flex flex-1 justify-center first:flex-none first:justify-start">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={clsx(
                    'absolute top-1/2 right-1/2 left-0 h-0.5 -translate-1/2 transition-colors',
                    i <= index ? 'bg-accent' : 'bg-border'
                  )}
                />
              )}
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Step ${i + 1}: ${s.title}`}
                aria-current={i === index ? 'step' : undefined}
                title={s.title}
                className={clsx(
                  'relative z-10 grid size-7 place-items-center rounded-full border-2 font-mono text-micro font-bold transition-all',
                  i < index && 'border-accent bg-accent text-accent-foreground',
                  i === index && 'scale-125 border-accent bg-surface text-accent shadow-ember',
                  i > index && 'border-border bg-surface text-muted hover:border-border-strong'
                )}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>

        <div
          key={index}
          className={clsx(
            'mt-6 flex flex-1 flex-col gap-3',
            prev !== undefined && (forward ? 'motion-safe:animate-slide-in' : 'motion-safe:animate-slide-in-back')
          )}
        >
          <div className="flex items-baseline gap-3">
            <span aria-hidden="true" className="font-display text-display font-black text-accent italic">
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className="font-mono text-micro font-semibold tracking-wide text-muted uppercase">
              Step {index + 1} of {count}
            </p>
          </div>
          <h2 className="text-title font-bold lg:text-heading">{step.title}</h2>
          <ul aria-label="Kettle settings" className="flex flex-wrap gap-1.5">
            {settings(state).map(s => (
              <li key={s} className="rounded-full bg-sunken px-2.5 py-0.5 text-micro font-semibold">
                {s}
              </li>
            ))}
          </ul>
          <p className="text-lead">{step.text}</p>
          {step.tip && (
            <p className="flex gap-2 rounded-md border border-border bg-background px-3 py-2 text-caption text-muted">
              <Icon name="flame" className="mt-0.5 size-4 text-accent" />
              <span>{step.tip}</span>
            </p>
          )}
          {step.timer && (
            <button
              type="button"
              onClick={() => step.timer && start(step.timer.minutes, step.timer.label)}
              className="flex min-h-11 items-center gap-2 self-start rounded-full border-2 border-accent px-4 font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Icon name="plan" className="size-4.5" />
              Start {step.timer.minutes}-minute timer
            </button>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-16 z-30 flex items-center gap-2 border-t border-border bg-background px-4 py-2.5 lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md border-2 border-border-strong font-semibold transition-opacity disabled:opacity-40 lg:flex-none lg:px-5"
          >
            <Icon name="back" className="size-4.5" />
            Back
          </button>
          <span className="w-14 text-center font-mono text-caption font-semibold text-muted lg:hidden">
            {index + 1}/{count}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="flex min-h-12 flex-2 items-center justify-center gap-2 rounded-md bg-accent px-5 font-semibold text-accent-foreground shadow-ember transition-transform active:scale-95 lg:flex-1"
          >
            {index < count - 1 ? 'Next step' : `Next: ${next.name}`}
            <Icon name="arrow" className="size-4.5" />
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-caption text-muted">
          <p className="max-lg:hidden">Arrow keys or a swipe on the drawing step through.</p>
          <WakeLockToggle />
        </div>
      </div>
    </section>
  );
}
