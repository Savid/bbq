import { describe, expect, it } from 'vitest';
import { planFor } from './cooks';
import { clockAt, duration, offsets, parseTime } from './schedule';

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
    // Lunch at 12:30 for short ribs means lighting up the night before.
    const { total } = offsets(planFor('short-ribs').steps);
    expect(clockAt(12 * 60 + 30, -total)).toEqual({ label: '11:30 pm', daysBefore: 1 });
  });

  it('keeps an exact midnight on the meal day', () => {
    expect(clockAt(60, -60)).toEqual({ label: '12:00 am', daysBefore: 0 });
  });
});

describe('offsets', () => {
  it('starts each step when the ones before it are done', () => {
    expect(offsets([{ minutes: 30 }, { minutes: 2 }, { minutes: 8 }])).toEqual({ starts: [0, 30, 32], total: 40 });
  });
});

describe('duration', () => {
  it('reads minutes, then hours and minutes', () => {
    expect([45, 60, 65, 780].map(duration)).toEqual(['45 min', '1 h', '1 h 05 min', '13 h']);
  });
});
