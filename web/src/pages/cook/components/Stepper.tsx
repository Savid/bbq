import { useEffect, useRef, type JSX, type PointerEvent } from 'react';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { useNow } from '@/hooks/useNow';
import { useStoredState } from '@/hooks/useStoredState';
import { useTimer } from '@/hooks/useTimer';
import { formatClock } from '@/lib/format';
import { stepKey } from '@/lib/guide/cooks';
import { accumulate, settings } from '@/lib/guide/kettle';
import { useScrubber } from '@/pages/cook/hooks/useScrubber';
import { RunSheet } from './RunSheet';
import { Scrubber } from './Scrubber';
import type { StepperProps } from './Stepper.types';

const isStep = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

/** The shared timer's time left and label, ticking; nothing when none is running. */
function TimerReadout({ only }: { only?: string }): JSX.Element | null {
  const { timer, stop } = useTimer();
  const now = useNow(500);
  if (!timer || (only !== undefined && timer.label !== only)) return null;
  const left = Math.min(timer.seconds, Math.max(0, Math.ceil((timer.endsAt - now) / 1000)));
  return (
    <span role="timer" className="flex min-w-0 items-center gap-2">
      <span
        className={left === 0 ? 'font-mono text-title font-medium text-accent' : 'font-mono text-title font-medium'}
      >
        {formatClock(left)}
      </span>
      <span className="min-w-0 truncate text-caption text-muted">
        {left === 0 ? `Time: ${timer.label}` : timer.label}
      </span>
      <button
        type="button"
        onClick={stop}
        aria-label="Stop timer"
        className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-sunken hover:text-foreground"
      >
        <Icon name="x" className="size-4" />
      </button>
    </span>
  );
}

/**
 * A cook in progress. The step you're on comes first, big, with its clock
 * time, the kettle's settings, the number to hit and its timer; the run
 * sheet of every step follows. The drawing sits beside it (above it on a
 * phone, kept short) and glides between steps with the scrubber: drag the
 * slider or the drawing, press play, or step with the buttons and arrow
 * keys. On a phone Back and Next sit in a bar at your thumb, with the timer.
 */
export function Stepper({ cook, steps, times, onFinish }: StepperProps): JSX.Element {
  const states = accumulate(steps.map(step => step.change));
  const count = steps.length;
  const [stored, setStored] = useStoredState(stepKey(cook), 0, isStep);
  const scrubber = useScrubber(count, Math.min(stored, count - 1), step => {
    if (step !== stored) setStored(step);
  });
  const { pos, goTo, scrub, settle } = scrubber;
  const index = Math.round(pos);
  const base = Math.min(Math.floor(pos), count - 1);
  const mix = pos - base;
  const state = states[base] ?? states[0];
  const step = steps[index] ?? steps[0];
  const { start, timer } = useTimer();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ x: number; y: number; from: number; width: number; on: boolean } | null>(null);
  const last = index === count - 1;

  const go = (to: number): void => {
    if (to < 0) return;
    if (to >= count) {
      onFinish();
      return;
    }
    goTo(to);
    // Bring the step card back into view if it has scrolled under the drawing.
    const card = cardRef.current?.getBoundingClientRect();
    if (card && card.top < 0) sectionRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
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
      if (e.key === 'ArrowRight' && index < count - 1) {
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

  if (!state || !step) throw new Error(`${cook} has no steps`);
  const at = times[index];
  const timing = step.timer && timer?.label === step.timer.label;

  return (
    <section
      ref={sectionRef}
      aria-label="Steps"
      className="mt-3 flex scroll-mt-11 flex-col gap-3 max-lg:pb-20 lg:flex-row-reverse lg:items-start lg:gap-6"
    >
      <div className="sticky top-11 z-10 -mx-4 bg-background px-4 pb-1 lg:top-14 lg:mx-0 lg:min-w-0 lg:flex-1 lg:px-0 lg:pb-0">
        <div
          className="cursor-grab touch-pan-y active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <KettleStage state={state} next={mix > 0 ? states[base + 1] : undefined} mix={mix} compact />
        </div>
        <Scrubber scrubber={scrubber} titles={steps.map(s => s.title)} />
      </div>

      <div className="flex flex-col gap-3 lg:w-steps lg:shrink-0">
        <article
          ref={cardRef}
          aria-current="step"
          className="relative overflow-hidden rounded-lg border border-border bg-surface p-4 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent"
        >
          <div className="flex items-center justify-between text-caption text-muted">
            <span>
              Step {index + 1} of {count}
            </span>
            {at && (
              <span className="font-mono">
                {at.daysBefore > 0 && <span className="mr-1.5 font-sans text-warn">day before</span>}
                {at.label}
              </span>
            )}
          </div>
          <div key={index} className="motion-safe:animate-fade-in">
            <h2 className="mt-1 text-heading">{step.title}</h2>
            <ul aria-label="Kettle settings" className="mt-2 flex flex-wrap gap-1">
              {settings(states[index] ?? state).map(s => (
                <li key={s} className="rounded-sm bg-sunken px-1.5 py-0.5 text-caption text-muted">
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-3">{step.text}</p>
            {step.target && (
              <p className="mt-3 flex items-center gap-2 rounded-md border border-border px-3 py-2">
                <Icon name="temps" className="size-4 text-target" />
                <span className="text-secondary text-muted">{step.target.label}</span>
                <span className="ml-auto font-mono text-title font-medium text-target">{step.target.value}</span>
              </p>
            )}
            {step.tip && <p className="mt-3 border-l-2 border-border pl-2.5 text-secondary text-muted">{step.tip}</p>}
            {step.timer && (
              <div className="mt-3">
                {timing ? (
                  <div className="flex h-11 items-center rounded-md border border-accent px-3">
                    <TimerReadout only={step.timer.label} />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => step.timer && start(step.timer.minutes, step.timer.label)}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-border-strong px-3 text-secondary font-medium hover:bg-sunken sm:w-auto sm:justify-start"
                  >
                    <Icon name="plan" className="size-4 text-accent" />
                    Start {step.timer.minutes}-minute timer
                  </button>
                )}
              </div>
            )}
          </div>
          <div
            data-cookbar=""
            className="mt-4 flex items-center gap-2 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:mt-0 max-lg:border-t max-lg:border-border max-lg:bg-background max-lg:px-3 max-lg:py-2.5"
          >
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="flex h-11 shrink-0 items-center gap-1 rounded-md border border-border bg-surface px-3 text-secondary font-medium hover:bg-sunken disabled:opacity-40 lg:h-9"
            >
              <Icon name="back" className="size-4" />
              Back
            </button>
            <div className="flex min-w-0 flex-1 justify-center lg:hidden">
              {timer ? (
                <TimerReadout />
              ) : (
                <span className="font-mono text-caption text-muted">
                  {index + 1} / {count}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="flex h-11 shrink-0 items-center gap-1 rounded-md bg-accent px-4 text-secondary font-medium text-accent-foreground lg:h-9"
            >
              {last ? 'Finish the cook' : 'Next step'}
              <Icon name={last ? 'finish' : 'arrow'} className="size-4" />
            </button>
          </div>
        </article>

        <RunSheet steps={steps} times={times} current={index} onPick={go} />
        <p className="text-caption text-muted max-lg:hidden">
          Drag the drawing or the slider to scrub between steps; ← → to step.
        </p>
      </div>
    </section>
  );
}
