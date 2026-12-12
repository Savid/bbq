import type { RunningTimer } from '@/hooks/useTimer';
import { duration } from '@/lib/guide/planner';

/** Seconds as a kitchen-timer readout: "04:30", or "2:04:30" past the hour. */
export function clock(left: number): string {
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return left >= 3600 ? `${Math.floor(left / 3600)}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Whole seconds a timer has left at `now`. */
export function secondsLeft(timer: RunningTimer, now: number): number {
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
}

/** A timer's length: seconds for a short sear, minutes, or hours and minutes for a long wait. */
export function timerText(minutes: number): string {
  if (!Number.isInteger(minutes)) return `${Math.round(minutes * 60)} s`;
  return duration(minutes);
}
