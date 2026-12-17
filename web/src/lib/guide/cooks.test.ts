import { describe, expect, it } from 'vitest';
import {
  COOK_KEYS,
  COOKS,
  cookFor,
  cookStates,
  fireStep,
  settle,
  stepMarks,
  type Answers,
  type Cook,
  type CookKey,
} from './cooks';

/** Every set of answers a cook can be given, following questions that depend on earlier answers. */
function everyAnswer(key: CookKey): Answers[] {
  const unique = (list: Answers[]): Answers[] => [
    ...new Map(list.map(a => [JSON.stringify(settle(key, a)), settle(key, a)])).values(),
  ];
  let all: Answers[] = [{}];
  for (let round = 0; round < 3; round++) {
    all = unique(
      all.flatMap(a =>
        COOKS[key]
          .questions(a)
          .reduce<Answers[]>((acc, q) => acc.flatMap(x => q.options.map(o => ({ ...x, [q.key]: o.value }))), [a])
      )
    );
  }
  return all;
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

  it.each(COOK_KEYS)('%s: prep comes first and the fire step follows it', key => {
    for (const answers of everyAnswer(key)) {
      const cook = cookFor(key, answers);
      const fire = fireStep(cook);
      expect(cook.steps.slice(0, fire).every(s => s.prep)).toBe(true);
      // Salting the night before puts a night in the fridge ahead of the fire.
      expect(cook.steps[0]?.minutes === 12 * 60).toBe(answers.season === 'night');
    }
  });

  it('puts the mustard on just before the rub, while the beads light', () => {
    const titles = (answers: Answers): string[] => cookFor('short-ribs', answers).steps.map(s => s.title);
    const mustard = titles({ mustard: 'yes' });
    expect(mustard.indexOf('Mustard, then the rub')).toBe(mustard.indexOf('Light about 6 beads') + 1);
    expect(mustard.indexOf('Mustard, then the rub')).toBe(mustard.indexOf('Lit beads onto the head') - 1);
    // Salted the night before, only the pepper goes on with the mustard.
    expect(titles({ mustard: 'yes', season: 'night' })).toContain('Mustard, then the pepper');
    expect(titles({ season: 'night' }).some(t => /pepper|rub/i.test(t))).toBe(false);
  });

  it('takes each short-rib shortcut off the clock, and the drawings follow it', () => {
    const onGrill = (answers: Answers): string | undefined => cookFor('short-ribs', answers).readouts[1]?.value;
    // Weber AU's 8–10 hours low and unwrapped; 135–150 °C saves about an hour (Franklin's 8–9 at 140 °C); all three
    // shortcuts together 5–7, against Weber's 6–10 for single dino ribs wrapped. Chuck is 7–9 unwrapped.
    expect(onGrill({ wrap: 'none' })).toBe('8–10 h');
    expect(onGrill({ wrap: 'none', heat: 'hot' })).toBe('7–9 h');
    expect(onGrill({ wrap: 'paper', heat: 'hot', cut: 'single' })).toBe('5–7 h');
    expect(onGrill({ rack: 'chuck', wrap: 'none' })).toBe('7–9 h');
    expect(onGrill({ rack: 'chuck', wrap: 'paper', heat: 'hot', cut: 'single' })).toBe('4–6 h');

    for (const answers of everyAnswer('short-ribs')) {
      const ribs = cookFor('short-ribs', answers);
      // From ribs on to the rest, the run sheet plans on the long end.
      const on = ribs.steps.findIndex(s => s.title === 'Ribs on');
      const cooking = ribs.steps.slice(on, -1).reduce((sum, s) => sum + s.minutes, 0);
      expect(`${cooking / 60} h`).toBe(ribs.readouts[1]?.value.replace(/^\d+–/, ''));

      const states = cookStates(ribs);
      expect(states.some(s => s.hotSnake)).toBe(answers.heat === 'hot');
      expect(states[on]?.lv).toBe(answers.heat === 'hot' ? 'open' : 'half');
      // The bark needs at least 3 hours before it's wrapped.
      const wrapAt = ribs.steps
        .slice(
          on,
          ribs.steps.findIndex(s => s.change.wrapped)
        )
        .reduce((m, s) => m + s.minutes, 0);
      if (answers.wrap === 'paper') expect(wrapAt).toBeGreaterThanOrEqual(180);
      expect(states[on]?.food).toBe(answers.cut === 'single' ? 'ribsCut' : 'ribs');
      expect(states.some(s => s.wrapped)).toBe(answers.wrap === 'paper');
    }
  });

  it('marks each step by what it does at the kettle', () => {
    const marks = (key: CookKey, answers: Answers): string[] => {
      const cook = cookFor(key, answers);
      return stepMarks(cook).map((mark, i) => `${mark}: ${cook.steps[i]?.title}`);
    };
    expect(marks('short-ribs', {})).toEqual([
      'prep: Trim the rack',
      'coals: Build the snake',
      'wood: Cherry chunks on the top row',
      'pan: Water pan in the middle',
      'chimney: Light about 6 beads',
      'prep: Salt and pepper',
      'fire: Lit beads onto the head',
      'lid: Let it settle',
      'food: Ribs on',
      'wait: Hands off, then top up',
      'wrap: Wait for the bark, then wrap',
      'probe: Probe for tender',
      'shut: Rest, then shut down',
    ]);
    // A reverse sear takes the steak off to fire up, then puts it back on to sear.
    expect(marks('steak', { thickness: '5' }).slice(4, 7)).toEqual([
      'food: Steak on the cool side',
      'fire: Off, and fire it up',
      'food: Sear hard',
    ]);
  });

  it('times lamb by Weber’s chart and takes it off 3 °C under Australian Lamb’s doneness', () => {
    const lamb = (answers: Answers): Cook => cookFor('lamb-chops', answers);
    // Australian Lamb: medium-rare 60–65 °C, well done 75 °C.
    expect(lamb({ doneness: 'medium-rare' }).readouts[0]).toMatchObject({ value: '60 °C', note: 'rests to 63 °C' });
    expect(lamb({ doneness: 'well' }).readouts[0]?.value).toBe('72 °C');
    // Weber: a 2 cm chop 4–6 minutes, turning once; loin chops start at 2.5 cm, cutlets at 2.
    expect(lamb({ cut: 'cutlet' }).order).toBe('Cutlets · 2 cm · Medium-rare');
    expect(lamb({ cut: 'cutlet' }).steps.find(s => s.title === 'Sear the first side')?.timer?.minutes).toBe(2);
    expect(lamb({}).order).toBe('Loin chops · 2.5 cm · Medium-rare');
    // Forequarter isn't served pink: a stored rare falls back to medium-well.
    expect(lamb({ cut: 'forequarter', doneness: 'rare' }).order).toBe('Forequarter chops · 2 cm · Medium-well');
    // Loin and forequarter render the fat first; cutlets go straight on.
    expect(lamb({}).steps.some(s => s.title === 'Fat edge down first')).toBe(true);
    expect(lamb({ cut: 'cutlet' }).steps.some(s => s.title === 'Fat edge down first')).toBe(false);
    // A 4 cm chop finishes on the cool side, and the drawings show the chop picked.
    const thick = lamb({ cut: 'cutlet', thickness: '4' });
    const states = cookStates(thick);
    const finish = thick.steps.findIndex(s => s.title === 'Finish on the cool side');
    expect(states[finish]).toMatchObject({ food: 'chopsR', chop: 'cutlet' });
  });

  it('times the corn by Weber, and asks about the husk only when it stays on', () => {
    const keys = (answers: Answers): string[] => COOKS.corn.questions(answers).map(q => q.key);
    expect(keys({})).toEqual(['husk', 'butter']);
    expect(keys({ husk: 'on' })).toEqual(['husk', 'zone', 'soak', 'butter']);

    // From the corn going on to the butter: Weber's 10–15 minutes husked, about 25 in the husk over the coals, and
    // 35–40 beside them. The food goes where the lid vent is.
    const cases = [
      { answers: { husk: 'off' }, food: 'cornL', vent: 'l', on: '10–15 min', within: [10, 15] },
      { answers: { husk: 'on' }, food: 'huskL', vent: 'l', on: '25–30 min', within: [24, 28] },
      { answers: { husk: 'on', zone: 'indirect' }, food: 'huskR', vent: 'r', on: '35–40 min', within: [35, 40] },
    ] as const;
    for (const { answers, food, vent, on, within } of cases) {
      const corn = cookFor('corn', answers);
      const states = cookStates(corn);
      const at = states.findIndex(s => s.food);
      expect(states[at]).toMatchObject({ food, vent, coals: 'bank' });
      expect(corn.readouts[0]?.value).toBe(on);
      const grilling = corn.steps.slice(at, -1).reduce((sum, s) => sum + s.minutes, 0);
      expect(grilling).toBeGreaterThanOrEqual(within[0]);
      expect(grilling).toBeLessThanOrEqual(within[1]);
    }

    // Soaked husks get Weber's hour in the water before they go on.
    const soaked = cookFor('corn', { husk: 'on', soak: 'yes' });
    const soak = soaked.steps.findIndex(s => s.title === 'Trim and soak the cobs');
    const corn = cookStates(soaked).findIndex(s => s.food);
    expect(soaked.steps.slice(soak, corn).reduce((sum, s) => sum + s.minutes, 0)).toBeGreaterThanOrEqual(60);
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
