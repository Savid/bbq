import { useRef, useState, type JSX, type ReactNode } from 'react';
import { TimerContext, type RunningTimer } from './TimerContext';

/** Holds the one kitchen timer the whole site shares. */
export function TimerProvider({ children }: { children: ReactNode }): JSX.Element {
  const [timer, setTimer] = useState<RunningTimer | null>(null);
  const [docked, setDocked] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const start = (minutes: number, label: string, id?: string): void => {
    // Browsers only allow sound that a tap started, so open the audio now.
    try {
      audioRef.current ??= new AudioContext();
      void audioRef.current.resume();
    } catch {
      audioRef.current = null;
    }
    setTimer({ endsAt: Date.now() + minutes * 60_000, seconds: minutes * 60, label, id });
  };

  const beep = (): void => {
    const ctx = audioRef.current;
    if (!ctx) return;
    for (const t of [0, 0.35, 0.7]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.3);
    }
  };

  return (
    <TimerContext value={{ timer, start, stop: () => setTimer(null), beep, docked, dock: setDocked }}>
      {children}
    </TimerContext>
  );
}
