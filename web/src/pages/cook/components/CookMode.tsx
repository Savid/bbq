import { useEffect, useRef, useState, type JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { useNow } from '@/hooks/useNow';
import { useTimer } from '@/hooks/useTimer';
import { clock, secondsLeft, timerText } from '@/lib/clock';
import { prepLead, type Cook, type Step } from '@/lib/guide/cooks';
import { settings, type KettleState } from '@/lib/guide/kettle';
import type { Schedule } from '@/lib/guide/planner';
import type { Scrubber } from '@/pages/cook/hooks/useScrubber';
import { canWakeLock, useWakeLock } from '@/pages/cook/hooks/useWakeLock';
import { StepDiagram } from './StepDiagram';
import { PrepTag } from './PrepTag';
import { ScrubStage } from './ScrubStage';

interface CookModeProps {
  cook: Cook;
  states: readonly KettleState[];
  scrubber: Scrubber;
  plan: Schedule;
  /** Leave cook mode, keeping the step. */
  onClose: () => void;
  /** Past the last step: the cook's done. */
  onFinish: () => void;
}

const RING = 2 * Math.PI * 15;

/** The step's timer as the first readout: tap to start, then it counts down in place. */
function TimerTile({ step, id }: { step: Step; id: string }): JSX.Element | null {
  const { timer, start, stop } = useTimer();
  const now = useNow(250);
  if (!step.timer) return null;
  const { minutes, label } = step.timer;
  const mine = timer?.id === id ? timer : null;
  const left = mine ? Math.min(mine.seconds, secondsLeft(mine, now)) : minutes * 60;
  const done = mine !== null && left === 0;

  return (
    <button
      type="button"
      onClick={() => (mine ? stop() : start(minutes, label, id))}
      className={clsx(
        'flex w-full items-center gap-2.5 bg-surface px-3 py-2 text-left hover:bg-sunken',
        done && 'ring-2 ring-accent ring-inset'
      )}
    >
      <svg viewBox="0 0 36 36" aria-hidden="true" className="size-9 shrink-0 -rotate-90">
        <circle cx="18" cy="18" r="15" fill="none" strokeWidth={3} className="stroke-sunken" />
        {mine && (
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            strokeWidth={3}
            strokeDasharray={RING}
            strokeDashoffset={((1 - left / mine.seconds) * RING).toFixed(2)}
            className="stroke-accent"
          />
        )}
        {!mine && <path d="M14 11v14l12-7z" transform="rotate(90 18 18)" className="fill-accent" />}
      </svg>
      <span className="min-w-0">
        <span className="block truncate text-caption text-muted">
          {done ? 'Time’s up' : mine ? label : `Timer · ${timerText(minutes)}`}
        </span>
        <span
          aria-live={mine ? 'polite' : undefined}
          className={clsx('block font-mono text-display font-medium', done && 'text-accent')}
        >
          {clock(left)}
        </span>
      </span>
      <span className="ml-auto text-caption text-muted">{mine ? (done ? 'Clear' : 'Stop') : 'Start'}</span>
    </button>
  );
}

/** A timer left running from another step, in the top bar. */
function OtherTimer({ id }: { id: string }): JSX.Element | null {
  const { timer, stop } = useTimer();
  const now = useNow(500);
  if (!timer || timer.id === id) return null;
  const left = Math.min(timer.seconds, secondsLeft(timer, now));
  return (
    <div
      role="status"
      className={clsx(
        'flex h-8 items-center gap-1.5 rounded-md border pr-0.5 pl-2',
        left === 0 ? 'border-accent' : 'border-border'
      )}
    >
      <span className="max-w-28 truncate text-caption text-muted">
        {left === 0 ? `Time: ${timer.label}` : timer.label}
      </span>
      <span className={clsx('font-mono text-secondary font-medium', left === 0 && 'text-accent')}>{clock(left)}</span>
      <button
        type="button"
        onClick={stop}
        aria-label="Stop timer"
        className="grid size-7 place-items-center rounded-sm text-muted hover:bg-sunken"
      >
        <Icon name="x" className="size-3.5" />
      </button>
    </div>
  );
}

/**
 * The cook, one step at a time, filling the screen: the drawing and its
 * scrubber, the step's numbers big enough to read from the grill (its timer,
 * the heat to hold, the temperature to take it off at), and Back and Next
 * under your thumb. The screen stays on while it's open.
 */
export function CookMode({ cook, states, scrubber, plan, onClose, onFinish }: CookModeProps): JSX.Element {
  const { goTo } = scrubber;
  const count = cook.steps.length;
  const index = Math.min(scrubber.step, count - 1);
  const step = cook.steps[index];
  const next = cook.steps[index + 1];
  const [awake, setAwake] = useState(true);
  const { dock } = useTimer();
  const dialogRef = useRef<HTMLDivElement>(null);
  useWakeLock(awake);

  // The page under cook mode stays still, the corner timer makes way, and focus moves in.
  useEffect(() => {
    document.documentElement.classList.add('overflow-hidden');
    dock(true);
    dialogRef.current?.focus();
    return () => {
      document.documentElement.classList.remove('overflow-hidden');
      dock(false);
    };
  }, [dock]);

  const go = (to: number): void => {
    if (to < 0) return;
    if (to >= count) onFinish();
    else goTo(to);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target && /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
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

  const state = states[index];
  if (!step || !state) throw new Error(`${cook.key} has no steps`);
  const id = `${cook.key}:${index}`;
  const at = plan.steps[index];
  const nextAt = plan.steps[index + 1] ?? plan.finish;
  const tiles = (['timer', 'grill', 'target'] as const).filter(t => step[t] !== undefined);
  const aim = cook.readouts.find(r => r.target);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Cooking: ${cook.title}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-background outline-none"
    >
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-2 lg:px-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Leave cook mode"
          className="grid size-10 place-items-center rounded-md text-muted hover:bg-sunken hover:text-foreground"
        >
          <Icon name="x" className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-secondary font-semibold">{cook.title}</p>
          <p className="truncate text-caption text-muted">{cook.order}</p>
        </div>
        <OtherTimer id={id} />
        {aim && (
          <p className="flex flex-col items-end border-l border-border pl-2.5">
            <span className="max-w-28 truncate text-micro text-muted">{aim.label}</span>
            <span className="font-mono text-title font-medium whitespace-nowrap text-target">{aim.value}</span>
          </p>
        )}
        {canWakeLock() && (
          <button
            type="button"
            aria-pressed={awake}
            onClick={() => setAwake(!awake)}
            title={awake ? 'The screen stays on' : 'The screen can sleep'}
            className={clsx(
              'flex h-8 items-center gap-1 rounded-md px-2 text-caption',
              awake ? 'text-foreground' : 'text-muted line-through'
            )}
          >
            <Icon name="sun" className="size-4" />
            <span className="max-sm:sr-only">Screen on</span>
          </button>
        )}
      </div>

      <ol aria-label="Steps" className="flex shrink-0 gap-1 px-3 pt-2 lg:px-4">
        {cook.steps.map((s, i) => (
          <li key={s.title} className="flex-1">
            <button
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === index ? 'step' : undefined}
              className="group flex h-4 w-full items-center"
            >
              <span
                className={clsx(
                  'block w-full rounded-full transition-colors',
                  i === index
                    ? 'h-1.5 bg-accent'
                    : i < index
                      ? 'h-1 bg-foreground'
                      : 'h-1 bg-border group-hover:bg-border-strong'
                )}
              />
            </button>
          </li>
        ))}
      </ol>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <div className="order-2 shrink-0 px-3 lg:order-1 lg:min-w-0 lg:flex-1 lg:overflow-y-auto lg:px-6 lg:pt-4">
          {step.diagram && (
            <div className="mx-auto max-w-panel motion-safe:animate-fade-in">
              <StepDiagram spec={step.diagram} />
            </div>
          )}
          {/* The hands-on picture takes the kettle's place: away from the grill it's empty, and a phone has room for one. */}
          <div className={clsx(step.diagram && (step.prep ? 'hidden' : 'mt-3 max-lg:hidden'))}>
            <ScrubStage states={states} scrubber={scrubber} titles={cook.steps.map(s => s.title)} compact />
          </div>
          <ol aria-label="Run sheet" className="mt-4 mb-6 max-w-narrow max-lg:hidden">
            {cook.steps.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className={clsx(
                    'flex w-full items-baseline gap-2 border-t py-1.5 text-left text-secondary',
                    i === index ? 'border-accent font-semibold' : 'border-border text-muted hover:text-foreground'
                  )}
                >
                  <span className="w-14 shrink-0 font-mono text-caption">{plan.steps[i]?.label}</span>
                  <span className="truncate">{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* On a phone the panel's parts sit round the drawing: the step above it, the detail below. */}
        <div className="contents lg:order-2 lg:flex lg:w-panel lg:flex-none lg:flex-col lg:overflow-y-auto lg:border-l lg:border-border">
          <div key={`head${index}`} className="order-1 px-4 pt-3 pb-2 motion-safe:animate-fade-in lg:px-5 lg:pt-5">
            <p className="flex items-center gap-2 text-caption text-muted">
              <span>
                Step {index + 1} of {count}
              </span>
              {at && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    planned <span className="font-mono text-foreground">{at.label}</span>
                  </span>
                </>
              )}
            </p>
            <h2 className="mt-0.5 text-heading font-semibold lg:text-display">{step.title}</h2>
            {tiles.length > 0 && (
              <div className="mt-2.5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
                {tiles.map(tile => (
                  <div
                    key={tile}
                    className={clsx(
                      'flex bg-surface',
                      (tile === 'timer' || tiles.length - (tiles[0] === 'timer' ? 1 : 0) === 1) && 'col-span-2'
                    )}
                  >
                    {tile === 'timer' && <TimerTile key={id} step={step} id={id} />}
                    {tile === 'grill' && (
                      <div className="px-3 py-2">
                        <p className="text-caption text-muted">Grill</p>
                        <p className="font-mono text-title font-medium whitespace-nowrap">{step.grill}</p>
                      </div>
                    )}
                    {tile === 'target' && (
                      <div className="px-3 py-2">
                        <p className="text-caption text-muted">Off at</p>
                        <p className="font-mono text-display font-medium whitespace-nowrap text-target">
                          {step.target}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div key={`body${index}`} className="order-3 flex-1 px-4 pt-2 pb-4 motion-safe:animate-fade-in lg:px-5">
            {step.prep ? (
              <p className="text-caption text-muted">
                <PrepTag />
                {prepLead(cook, index)}
              </p>
            ) : (
              <ul aria-label="Kettle settings" className="flex flex-wrap gap-x-3 text-caption text-muted">
                {settings(state).map(s => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            <p className="mt-1.5 text-title font-normal">{step.text}</p>
            {step.tip && <p className="mt-3 border-l-2 border-border pl-2.5 text-secondary text-muted">{step.tip}</p>}

            <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-secondary">
              <span className="text-caption text-muted">Next</span>
              <span className="min-w-0 flex-1 truncate font-medium">{next ? next.title : cook.finish}</span>
              <span className="font-mono text-caption text-muted">{nextAt.label}</span>
            </div>
          </div>

          <div className="sticky bottom-0 order-4 flex shrink-0 gap-2 border-t border-border bg-background px-3 py-2.5 lg:px-5">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label="Back"
              className="grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-surface hover:bg-sunken disabled:opacity-40"
            >
              <Icon name="back" className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-title font-semibold text-accent-foreground"
            >
              <span className="truncate">{next ? 'Next step' : `Done: ${cook.finish.toLowerCase()}`}</span>
              <Icon name={next ? 'arrow' : 'flame'} className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
