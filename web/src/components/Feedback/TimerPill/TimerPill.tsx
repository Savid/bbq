import { useEffect, useState, type JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { useTimer, type RunningTimer } from '@/hooks/useTimer';
import type { TimerPillProps } from './TimerPill.types';

const RING = 2 * Math.PI * 20;

function clock(left: number): string {
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return left >= 3600 ? `${Math.floor(left / 3600)}:${mm}:${ss}` : `${mm}:${ss}`;
}

function secondsLeft(timer: RunningTimer, now: number): number {
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
}

/** The running timer, a ring that burns down in the corner; it buzzes and beeps when time's up. */
export function TimerPill({ raised }: TimerPillProps): JSX.Element | null {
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
        'fixed right-4 z-50 flex items-center gap-3 rounded-full p-1.5 shadow-lift motion-safe:animate-pop',
        raised ? 'max-lg:bottom-40 lg:bottom-6' : 'max-lg:bottom-24 lg:bottom-6',
        done ? 'bg-accent text-accent-foreground motion-safe:animate-buzz' : 'bg-foreground text-background'
      )}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true" className="size-12 -rotate-90">
        <circle cx="24" cy="24" r="20" fill="none" strokeWidth={4} opacity={0.25} stroke="currentColor" />
        <circle
          cx="24"
          cy="24"
          r="20"
          fill="none"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={((1 - left / timer.seconds) * RING).toFixed(2)}
          className={clsx(
            'transition-all duration-500 ease-linear',
            done ? 'stroke-accent-foreground' : 'stroke-art-ember'
          )}
        />
      </svg>
      <div className="min-w-0">
        <p className="font-mono text-title font-bold tabular-nums">{clock(left)}</p>
        <p className="max-w-40 truncate text-caption opacity-80">{done ? `Time: ${timer.label}` : timer.label}</p>
      </div>
      <button
        type="button"
        onClick={stop}
        aria-label="Stop timer"
        className="grid size-10 place-items-center rounded-full hover:bg-muted"
      >
        <Icon name="x" />
      </button>
    </div>
  );
}
