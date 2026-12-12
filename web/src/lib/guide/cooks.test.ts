import { describe, expect, it } from 'vitest';
import { answersFor, COOKS, planFor, type CookKey, type Step } from './cooks';
import { offsets } from './schedule';

const step = (cook: CookKey, title: string, answers: Record<string, string> = {}): Step => {
  const found = planFor(cook, answersFor(cook, answers)).steps.find(s => s.title === title);
  if (!found) throw new Error(`${cook} has no step ${title}`);
  return found;
};

describe('answersFor', () => {
  it('keeps answers the cook offers and fills the rest with its defaults', () => {
    expect(answersFor('steak', { thickness: '4', doneness: 'blue', fuel: 7 })).toEqual({
      thickness: '4',
      doneness: 'medium-rare',
      meat: 'plain',
      fuel: 'heat-beads',
    });
  });
});

describe('the steak plan', () => {
  it('times the sear by thickness, from Weber’s chart', () => {
    expect(step('steak', 'Sear over the coals', { thickness: '2' }).text).toContain('2–3 minutes a side');
    expect(step('steak', 'Sear over the coals', { thickness: '3' }).text).toContain('4–5 minutes a side');
    expect(step('steak', 'Sear over the coals', { thickness: '3' }).timer?.minutes).toBe(4);
  });

  it('sends a 4 cm steak to the cool side for 10–15 minutes', () => {
    const thin = step('steak', 'Finish on the cool side', { thickness: '2.5' });
    const thick = step('steak', 'Finish on the cool side', { thickness: '4' });
    expect(thin.timer).toBeUndefined();
    expect(thick.text).toContain('10–15 minutes');
    expect(thick.timer?.minutes).toBe(10);
    expect(thick.minutes).toBeGreaterThan(thin.minutes);
  });

  it('takes it off at the doneness’s number, or 75 °C when marinated', () => {
    expect(step('steak', 'Sear over the coals', { doneness: 'rare' }).target?.value).toBe('46 °C');
    expect(step('steak', 'Sear over the coals', { doneness: 'medium' }).target?.value).toBe('57 °C');
    expect(step('steak', 'Rest, then shut down', { doneness: 'medium' }).text).toContain('about 60 °C, medium');
    expect(step('steak', 'Sear over the coals', { doneness: 'rare', meat: 'marinated' }).target?.value).toBe('75 °C');
  });

  it('counts the fuel the way the bag does', () => {
    expect(step('steak', 'Light a full chimney', { fuel: 'weber' }).text).toMatch(/^45–50 Weber briquettes/);
    expect(step('steak', 'Light a full chimney').text).toMatch(/^About 3 kg of Heat Beads/);
  });
});

describe('every plan', () => {
  it('keeps the same steps whatever the answers, so a cook in progress keeps its place', () => {
    for (const cook of Object.values(COOKS)) {
      const counts = cook.questions.flatMap(q =>
        q.choices.map(c => cook.plan(answersFor(cook.key, { [q.key]: c.value })).steps.length)
      );
      expect(new Set(counts).size, cook.key).toBeLessThanOrEqual(1);
    }
  });

  it('runs about as long as the cook should', () => {
    const total = (cook: CookKey, answers: Record<string, string> = {}): number =>
      offsets(planFor(cook, answersFor(cook, answers)).steps).total;
    expect(total('steak')).toBe(55);
    expect(total('chicken', { size: 'large' })).toBeGreaterThan(total('chicken'));
    expect(total('light', { beads: 'competition' })).toBe(total('light') + 10);
  });
});
