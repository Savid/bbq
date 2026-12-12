import { createContext } from 'react';

export interface RunningTimer {
  /** When it ends, in ms since the epoch. */
  endsAt: number;
  seconds: number;
  label: string;
  /** Who started it, such as a cook's step, so it can show its own timer. */
  id?: string;
}

export interface TimerControls {
  timer: RunningTimer | null;
  start: (minutes: number, label: string, id?: string) => void;
  stop: () => void;
  /** Cook mode shows the timer itself: the corner pill stays out of its way. */
  docked: boolean;
  dock: (on: boolean) => void;
  /** Three short beeps, once the timer is up. */
  beep: () => void;
}

export const TimerContext = createContext<TimerControls | null>(null);
