import { describe, expect, it } from 'vitest';
import { COOK_KEYS, COOKS, cookFor, settle, type Answers, type CookKey } from './cooks';

/** Every set of answers a cook can be given, following questions that depend on earlier answers. */
function everyAnswer(key: CookKey): Answers[] {
  let all: Answers[] = [{}];
  for (let round = 0; round < 3; round++) {
    all = all.flatMap(a =>
      COOKS[key]
        .questions(a)
        .reduce<Answers[]>((acc, q) => acc.flatMap(x => q.options.map(o => ({ ...x, [q.key]: o.value }))), [a])
    );
  }
  return [...new Map(all.map(a => [JSON.stringify(settle(key, a)), settle(key, a)])).values()];
}

describe('cooks', () => {
  it.each(COOK_KEYS)('%s: every answer gives distinct steps, each with time on the clock', key => {
    for (const answers of everyAnswer(key)) {
      const cook = cookFor(key, answers);
      const titles = cook.steps.map(s => s.title);
      expect(new Set(titles).size).toBe(titles.length);
      for (const step of cook.steps) expect(step.minutes).toBeGreaterThan(0);
    }
  });

  it('times the steak by Weber’s thickness chart', () => {
    const sear = (thickness: string): string | undefined =>
      cookFor('steak', { thickness }).steps.find(s => s.title === 'Sear the first side')?.text;
    expect(sear('2')).toContain('2–3 minutes');
    expect(sear('3')).toContain('4–5 minutes');
    expect(cookFor('steak', { thickness: '3' }).readouts[1]?.value).toBe('8–10 min');
    // Bad stored answers fall back to the defaults.
    expect(cookFor('steak', { thickness: '9', doneness: 'blue' }).order).toBe('2.5 cm · Medium-rare');
  });
});
