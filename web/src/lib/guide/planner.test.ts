import { describe, expect, it } from 'vitest';
import { clockAt, parseTime, PLANS } from './planner';

describe('parseTime', () => {
  it('reads a 24-hour time and rejects anything else', () => {
    expect(parseTime('18:30')).toBe(1110);
    expect(parseTime('0:05')).toBe(5);
    expect(parseTime('24:00')).toBeUndefined();
    expect(parseTime('18:60')).toBeUndefined();
    expect(parseTime('')).toBeUndefined();
  });
});

describe('clockAt', () => {
  it('counts back from the meal on the same day', () => {
    expect(clockAt(18 * 60 + 30, -55)).toEqual({ label: '5:35 pm', daysBefore: 0 });
  });

  it('crosses midnight into the day before', () => {
    // Lunch at 12:30 for short ribs means lighting up 12 h 40 min earlier.
    const first = PLANS['short-ribs'].items[0]?.offset ?? 0;
    expect(clockAt(12 * 60 + 30, first)).toEqual({ label: '11:50 pm', daysBefore: 1 });
  });

  it('keeps an exact midnight on the meal day', () => {
    expect(clockAt(60, -60)).toEqual({ label: '12:00 am', daysBefore: 0 });
  });
});
