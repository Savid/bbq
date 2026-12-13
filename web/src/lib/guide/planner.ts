/** Clock times for a cook's run sheet: forward from now, or back from when you eat. */

const DAY = 24 * 60;

/** "18:30" → minutes after midnight, or undefined if it isn't a time. */
export function parseTime(value: string): number | undefined {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return undefined;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return undefined;
  return hours * 60 + minutes;
}

export interface ClockTime {
  /** Like "6:30 pm". */
  label: string;
  /** Which day, from the base time's: -1 the day before, 1 the day after. */
  day: number;
  /** Minutes after midnight, for a clock face. */
  minute: number;
}

const formatter = new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

/** The clock time `offset` minutes from `base` (minutes after midnight). */
export function clockAt(base: number, offset: number): ClockTime {
  const at = base + offset;
  const inDay = ((at % DAY) + DAY) % DAY;
  return { label: formatter.format(new Date(inDay * 60_000)), day: Math.floor(at / DAY), minute: inDay };
}

/** When a cook is for: starting now, or eating at a time. */
export type When = { mode: 'now' } | { mode: 'at'; time: string };

export interface Schedule {
  /** When each step starts. */
  steps: ClockTime[];
  /** When the food's ready. */
  finish: ClockTime;
}

/**
 * Each step's clock time. Starting now, the steps run forward from `now`
 * (minutes after midnight); eating at a time, they run back from it.
 */
export function schedule(minutes: readonly number[], when: When, now: number): Schedule {
  const total = minutes.reduce((sum, m) => sum + m, 0);
  const eat = when.mode === 'at' ? parseTime(when.time) : undefined;
  const base = eat ?? now;
  const startOffset = eat === undefined ? 0 : -total;
  let elapsed = 0;
  const steps = minutes.map(m => {
    const at = clockAt(base, startOffset + elapsed);
    elapsed += m;
    return at;
  });
  return { steps, finish: clockAt(base, startOffset + total) };
}

/** Minutes as "55 min" or "12 h 40 min". */
export function duration(minutes: number): string {
  const m = Math.round(minutes);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

/** Minutes after midnight, local time, for a moment in ms. */
export function minutesOfDay(ms: number): number {
  const d = new Date(ms);
  return d.getHours() * 60 + d.getMinutes();
}
