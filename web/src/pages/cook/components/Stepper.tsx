import { useEffect, useRef, type JSX, type PointerEvent } from 'react';
import clsx from 'clsx';
import { useNavigate } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { useStoredState } from '@/hooks/useStoredState';
import { useTimer } from '@/hooks/useTimer';
import { COOKS, cookStates, stepKey } from '@/lib/guide/cooks';
import { settings } from '@/lib/guide/kettle';
import { nextLesson } from '@/lib/guide/lessons';
import { useScrubber } from '@/pages/cook/hooks/useScrubber';
import { Scrubber } from './Scrubber';
import { WakeLockToggle } from './WakeLockToggle';
import type { StepperProps } from './Stepper.types';

const isStep = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

/**
 * A cook as one list of steps: the current step open in place with its
 * settings, tip and timer, the others one line each. The drawing beside it
 * (above it on a phone) moves continuously with the scrubber under it:
 * drag the slider or the drawing itself, press play, or step with the
 * buttons and arrow keys, and it glides between steps. Past the last step is
 * the next lesson.
 */
export function Stepper({ cook }: StepperProps): JSX.Element {
  const def = COOKS[cook];
  const states = cookStates(cook);
  const count = def.steps.length;
  const [stored, setStored] = useStoredState(stepKey(cook), 0, isStep);
  const scrubber = useScrubber(count, Math.min(stored, count - 1), step => {
    if (step !== stored) setStored(step);
  });
  const { pos, goTo, scrub, settle } = scrubber;
  const index = Math.round(pos);
  const base = Math.min(Math.floor(pos), count - 1);
  const mix = pos - base;
  const state = states[base] ?? states[0];
  const next = nextLesson(cook);
  const navigate = useNavigate();
  const { start } = useTimer();
  const dragRef = useRef<{ x: number; y: number; from: number; width: number; on: boolean } | null>(null);

  const go = (to: number): void => {
    if (to < 0) return;
    if (to >= count) {
      void navigate({ to: next.path });
      return;
    }
    goTo(to);
  };

  // Dragging the drawing sideways scrubs through the steps: its full width covers four.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    dragRef.current = { x: e.clientX, y: e.clientY, from: pos, width: e.currentTarget.clientWidth || 400, on: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      drag.on = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    scrub(drag.from - (dx / drag.width) * 4);
  };
  const onPointerEnd = (): void => {
    if (dragRef.current?.on) settle();
    dragRef.current = null;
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

  if (!state) throw new Error(`${cook} has no steps`);

  return (
    <section aria-label="Steps" className="mt-4 flex flex-col gap-4 lg:flex-row-reverse lg:items-start">
      <div className="sticky top-21 z-10 -mx-4 bg-background px-4 pb-2 lg:top-14 lg:mx-0 lg:min-w-0 lg:flex-1 lg:px-0 lg:pb-0">
        <div
          className="cursor-grab touch-pan-y active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <KettleStage state={state} next={mix > 0 ? states[base + 1] : undefined} mix={mix} />
        </div>
        <Scrubber scrubber={scrubber} titles={def.steps.map(step => step.title)} />
      </div>

      <div className="lg:w-steps lg:shrink-0">
        <div className="flex h-7 items-center justify-between text-caption text-muted">
          <span>
            Step {index + 1} of {count}
          </span>
          <WakeLockToggle />
        </div>
        <ol className="mt-1 overflow-hidden rounded-lg border border-border bg-surface">
          {def.steps.map((step, i) =>
            i === index ? (
              <li
                key={step.title}
                aria-current="step"
                className="relative border-t border-border p-3 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent first:border-t-0"
              >
                <div className="flex gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent font-mono text-micro font-medium text-accent-foreground">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 motion-safe:animate-fade-in">
                    <h2 className="text-title">{step.title}</h2>
                    <ul aria-label="Kettle settings" className="mt-1 flex flex-wrap gap-x-3 text-caption text-muted">
                      {settings(states[index] ?? state).map(s => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <p className="mt-2">{step.text}</p>
                    {step.tip && (
                      <p className="mt-2 border-l-2 border-border pl-2.5 text-secondary text-muted">{step.tip}</p>
                    )}
                    {step.timer && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => step.timer && start(step.timer.minutes, step.timer.label)}
                          className="flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-secondary hover:bg-sunken"
                        >
                          <Icon name="plan" className="size-4 text-muted" />
                          Start {step.timer.minutes}-minute timer
                        </button>
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => go(index - 1)}
                        disabled={index === 0}
                        className="flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-secondary font-medium hover:bg-sunken disabled:opacity-40"
                      >
                        <Icon name="back" className="size-4" />
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => go(index + 1)}
                        className="flex h-8 items-center gap-1 rounded-md bg-accent px-3 text-secondary font-medium text-accent-foreground"
                      >
                        {index < count - 1 ? 'Next step' : `Next: ${next.name}`}
                        <Icon name="arrow" className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ) : (
              <li key={step.title} className="border-t border-border first:border-t-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  className="flex min-h-8 w-full items-center gap-2.5 px-3 py-1.5 text-left text-secondary hover:bg-sunken"
                >
                  <span className="sr-only">
                    Step {i + 1}: {step.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'grid size-5 shrink-0 place-items-center rounded-full border font-mono text-micro text-muted',
                      i < index ? 'border-border-strong' : 'border-border'
                    )}
                  >
                    {i < index ? '✓' : i + 1}
                  </span>
                  <span aria-hidden="true" className={clsx('flex-1', i < index && 'text-muted')}>
                    {step.title}
                  </span>
                  {step.timer && (
                    <span aria-hidden="true" className="font-mono text-caption text-muted">
                      {step.timer.minutes} min
                    </span>
                  )}
                </button>
              </li>
            )
          )}
        </ol>
        <p className="mt-2 text-caption text-muted max-lg:hidden">
          Drag the drawing or the slider to scrub between steps; ← → to step.
        </p>
      </div>
    </section>
  );
}
