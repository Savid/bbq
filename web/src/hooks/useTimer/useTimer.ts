import { use } from 'react';
import { TimerContext, type TimerControls } from './TimerContext';

/** The shared timer: start one from any step, and read it in the timer pill. */
export function useTimer(): TimerControls {
  const ctx = use(TimerContext);
  if (!ctx) throw new Error('useTimer needs a TimerProvider');
  return ctx;
}
