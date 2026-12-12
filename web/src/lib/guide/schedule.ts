/** Clock times for a cook's steps, counted forward from lighting up or back from when you eat. */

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
  /** How many days before the meal this falls: 0 the same day, 1 the day before. */
  daysBefore: number;
}

const formatter = new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

/** The clock time `offset` minutes from `anchor` (minutes after midnight). */
export function clockAt(anchor: number, offset: number): ClockTime {
  const at = anchor + offset;
  const daysBefore = at < 0 ? Math.ceil(-at / DAY) : 0;
  const inDay = ((at % DAY) + DAY) % DAY;
  return { label: formatter.format(new Date(inDay * 60_000)), daysBefore };
}

/** Each step's start, in minutes from lighting up, and the whole cook's length. */
export function offsets(steps: readonly { minutes: number }[]): { starts: number[]; total: number } {
  let total = 0;
  const starts = steps.map(step => {
    const start = total;
    total += step.minutes;
    return start;
  });
  return { starts, total };
}

/** "1 h 05 min", "45 min". */
export function duration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest === 0 ? `${h} h` : `${h} h ${String(rest).padStart(2, '0')} min`;
}
