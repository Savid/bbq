import { describe, expect, it } from 'vitest';
import { cookFor } from './cooks';
import { clockAt, duration, parseTime, schedule } from './planner';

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
    expect(clockAt(18 * 60 + 30, -55)).toEqual({ label: '5:35 pm', day: 0, minute: 1055 });
  });

  it('crosses midnight both ways', () => {
    expect(clockAt(12 * 60 + 30, -760)).toEqual({ label: '11:50 pm', day: -1, minute: 1430 });
    expect(clockAt(22 * 60, 150)).toEqual({ label: '12:30 am', day: 1, minute: 30 });
  });

  it('keeps an exact midnight on the meal day', () => {
    expect(clockAt(60, -60)).toEqual({ label: '12:00 am', day: 0, minute: 0 });
  });
});

describe('schedule', () => {
  it('runs back from when you eat, so the last step ends on the meal', () => {
    const plan = schedule([30, 10, 5], { mode: 'at', time: '18:30' }, 0);
    expect(plan.steps.map(s => s.label)).toEqual(['5:45 pm', '6:15 pm', '6:25 pm']);
    expect(plan.finish.label).toBe('6:30 pm');
  });

  it('runs forward from now', () => {
    const plan = schedule([30, 10, 5], { mode: 'now' }, 17 * 60);
    expect(plan.steps.map(s => s.label)).toEqual(['5:00 pm', '5:30 pm', '5:40 pm']);
    expect(plan.finish.label).toBe('5:45 pm');
  });

  it('lights short ribs for a 12:30 lunch the night before', () => {
    const ribs = cookFor('short-ribs', { rack: 'plate', wrap: 'none' });
    const plan = schedule(
      ribs.steps.map(s => s.minutes),
      { mode: 'at', time: '12:30' },
      0
    );
    expect(plan.steps[0]?.day).toBe(-1);
    expect(plan.finish).toEqual({ label: '12:30 pm', day: 0, minute: 750 });
  });
});

describe('duration', () => {
  it('reads as minutes, then hours and minutes', () => {
    expect(duration(55)).toBe('55 min');
    expect(duration(60)).toBe('1 h');
    expect(duration(778)).toBe('12 h 58 min');
  });
});
