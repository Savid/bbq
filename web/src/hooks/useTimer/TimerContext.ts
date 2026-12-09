import { createContext } from 'react';

export interface RunningTimer {
  /** When it ends, in ms since the epoch. */
  endsAt: number;
  seconds: number;
  label: string;
}

export interface TimerControls {
  timer: RunningTimer | null;
  start: (minutes: number, label: string) => void;
  stop: () => void;
  /** Three short beeps, once the timer is up. */
  beep: () => void;
}

export const TimerContext = createContext<TimerControls | null>(null);
