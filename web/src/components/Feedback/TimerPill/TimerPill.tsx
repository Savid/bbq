import { useEffect, useState, type JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { useTimer, type RunningTimer } from '@/hooks/useTimer';

const RING = 2 * Math.PI * 13;

function clock(left: number): string {
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return left >= 3600 ? `${Math.floor(left / 3600)}:${mm}:${ss}` : `${mm}:${ss}`;
}

function secondsLeft(timer: RunningTimer, now: number): number {
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
}

/** The running timer in the corner, a ring that empties as it runs; it beeps and says so when time's up. */
export function TimerPill(): JSX.Element | null {
  const { timer, stop, beep } = useTimer();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!timer) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (secondsLeft(timer, t) === 0) {
        window.clearInterval(id);
        beep();
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [timer, beep]);

  if (!timer) return null;
  // A timer started since the last tick reads from its own start until the next one.
  const left = Math.min(timer.seconds, secondsLeft(timer, now));
  const done = left === 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx(
        'fixed right-3 bottom-3 z-50 flex items-center gap-2.5 rounded-lg border bg-surface py-1.5 pr-1.5 pl-2 shadow-float motion-safe:animate-fade-in',
        done ? 'border-accent' : 'border-border'
      )}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-7 -rotate-90">
        <circle cx="16" cy="16" r="13" fill="none" strokeWidth={3} className="stroke-sunken" />
        <circle
          cx="16"
          cy="16"
          r="13"
          fill="none"
          strokeWidth={3}
          strokeDasharray={RING}
          strokeDashoffset={((1 - left / timer.seconds) * RING).toFixed(2)}
          className="stroke-accent"
        />
      </svg>
      <div className="min-w-0">
        <p className={clsx('font-mono text-title font-medium', done && 'text-accent')}>{clock(left)}</p>
        <p className="max-w-40 truncate text-caption text-muted">{done ? `Time: ${timer.label}` : timer.label}</p>
      </div>
      <button
        type="button"
        onClick={stop}
        aria-label="Stop timer"
        className="grid size-7 place-items-center rounded-md text-muted hover:bg-sunken hover:text-foreground"
      >
        <Icon name="x" className="size-4" />
      </button>
    </div>
  );
}
