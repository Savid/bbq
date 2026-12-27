import { describe, expect, it } from 'vitest';
import {
  COOK_KEYS,
  COOKS,
  cookFor,
  cookStates,
  fireStep,
  ribsDay,
  settle,
  stepMarks,
  type Answers,
  type Cook,
  type CookKey,
} from './cooks';
import { FUEL_KEYS, FUELS, type FuelKey } from './fuel';
import type { KettleState } from './kettle';
import { MEAT_TEMPS } from './reference';

/**
 * Every set of answers a cook can be given: each question's every option, in
 * turn, asking again after each answer since a question can depend on an
 * earlier one (a cut that asks how thick, a rack that asks how big).
 */
function everyAnswer(key: CookKey, fuel: FuelKey = 'classic'): Answers[] {
  const all = new Map<string, Answers>();
  const walk = (answers: Answers): void => {
    const next = COOKS[key].questions(answers, FUELS[fuel]).find(q => !(q.key in answers));
    if (!next) {
      const settled = settle(key, answers, fuel);
      all.set(JSON.stringify(settled), settled);
      return;
    }
    for (const o of next.options) walk({ ...answers, [next.key]: o.value });
  };
  walk({});
  return [...all.values()];
}

describe('cooks', () => {
  it.each(COOK_KEYS)('%s: every answer and fuel gives distinct steps, each with time on the clock', key => {
    for (const fuel of FUEL_KEYS) {
      for (const answers of everyAnswer(key, fuel)) {
        const cook = cookFor(key, answers, fuel);
        const titles = cook.steps.map(s => s.title);
        expect(new Set(titles).size).toBe(titles.length);
        for (const step of cook.steps) expect(step.minutes).toBeGreaterThan(0);
      }
    }
  });

  it.each(COOK_KEYS)('%s: lights only the fuel picked, with its firelighters and its time', key => {
    for (const fuel of FUEL_KEYS) {
      const others = FUEL_KEYS.filter(k => k !== fuel).map(k => FUELS[k].name);
      for (const answers of everyAnswer(key, fuel)) {
        const cook = cookFor(key, answers, fuel);
        const text = cook.steps.map(s => `${s.title} ${s.text}`).join(' ');
        for (const name of others) expect(text).not.toContain(name);
        // The step that lights the chimney says how many firelighters, and times this fuel.
        const lighting = cook.steps.filter(s => s.change.chim === 'onLit' || s.change.chim === 'groundLit');
        expect(lighting.length).toBeGreaterThan(0);
        expect(cook.steps.some(s => /\b[23] firelighters\b/.test(s.text))).toBe(true);
        for (const step of lighting) {
          if (step.timer) expect(step.timer.minutes).toBe(FUELS[fuel].wait);
        }
      }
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

  it.each(COOK_KEYS)('%s: the baskets are drawn as full as the lighting step says', key => {
    for (const answers of everyAnswer(key)) {
      const cook = cookFor(key, answers);
      const baskets = cookStates(cook).filter(s => s.coals === 'b1' || s.coals === 'b2');
      if (!baskets.length) continue;
      const fuel = cook.stats.find(s => s.label === 'Fuel')?.value ?? '';
      const fill = fuel.includes('heaped') ? 'heaped' : fuel.includes('level') ? 'level' : 'low';
      if (fill === 'low') expect(fuel).toContain('⅔');
      expect(new Set(baskets.map(s => s.fill))).toEqual(new Set([fill]));
    }
  });

  it('puts the mustard on just before the rub, while the beads light', () => {
    const titles = (answers: Answers): string[] => cookFor('short-ribs', answers).steps.map(s => s.title);
    const mustard = titles({ mustard: 'yes' });
    expect(mustard.indexOf('Mustard, then the rub')).toBe(mustard.indexOf('Light about 15 beads') + 1);
    expect(mustard.indexOf('Mustard, then the rub')).toBe(mustard.indexOf('Lit beads onto the head') - 1);
    // Salted the night before, the rub is just pepper, but the step still calls it the rub.
    const night = cookFor('short-ribs', { mustard: 'yes', season: 'night' }).steps.find(
      s => s.title === 'Mustard, then the rub'
    );
    expect(night?.text).toContain('the rub is just coarse cracked pepper');
    expect(night?.text).not.toContain('kosher salt');
    // Salted and rubbed the night before, nothing more goes on in the morning.
    expect(titles({ season: 'night' }).filter(t => /rub/i.test(t))).toEqual(['Trim and rub, then the fridge']);
  });

  it('starts big with a three-wide snake, two wide kept for a mild day, without changing the clock', () => {
    const ribs = (answers: Answers, fuel: FuelKey = 'classic'): Cook => cookFor('short-ribs', answers, fuel);
    const snake = (answers: Answers, fuel?: FuelKey): KettleState | undefined =>
      cookStates(ribs(answers, fuel)).find(s => s.coals === 'snake');
    // Heat Beads: three wide with two on top, a pyramid, run further round than the two-wide snake.
    expect(snake({ base: 'three' })).toMatchObject({ snakeBase: 3, snakeTop: 2 });
    expect(snake({})).toMatchObject({ snakeBase: 3, snakeTop: 2 });
    expect(snake({ base: 'three', wrap: 'none' })?.sweep).toBeGreaterThan(
      snake({ base: 'two', wrap: 'none' })?.sweep ?? 0
    );
    expect(snake({ base: 'two' })).toMatchObject({ snakeBase: 2, snakeTop: 1 });
    // Weber's own flat snake stays flat, one row wider.
    expect(snake({ base: 'three' }, 'weber')).toMatchObject({ snakeBase: 3, snakeTop: 0 });
    // It's for holding the heat, so the plan doesn't move; more lit beads go on its wider head.
    expect(ribs({ base: 'three' }).readouts[1]?.value).toBe(ribs({ base: 'two' }).readouts[1]?.value);
    const head = ribs({ base: 'three' }).steps.find(s => s.title === 'Lit beads onto the head')?.text;
    expect(head).toContain('Pile 9–12 lit beads');
    expect(ribs({}).steps.find(s => s.title === 'Build the snake')?.text).toContain('Start big and throttle down');
    // It's brought down with the bottom vents, the lid vent left at least half open.
    const settle = ribs({}).steps.findIndex(s => s.title === 'Let it settle, then throttle down');
    expect(cookStates(ribs({}))[settle]).toMatchObject({ vents: 'smoke', lv: 'half' });
    expect(ribs({}).steps[settle]?.text).toContain('Wait 15 minutes before the next change');
    expect(cookStates(ribs({ heat: 'hot' }))[settle]).toMatchObject({ vents: 'smoke', lv: 'open' });
  });

  it('lays out how many ribs, says when they won’t fit, and adds time for a big load', () => {
    const note = (answers: Answers, value: string): string | undefined =>
      COOKS['short-ribs']
        .questions(answers, FUELS.classic)
        .find(q => q.key === 'count')
        ?.options.find(o => o.value === value)?.note;
    // The big snake leaves room for one plate rack with its ends in foil, not two.
    expect(note({}, '2')).toBe('won’t fit');
    expect(note({ cut: 'single' }, '8')).toBe('won’t fit');
    // Chuck ribs are shorter: 8 go on with the ends nearest the snake in foil, an hour longer.
    expect(note({ rack: 'chuck', cut: 'single' }, '8')).toBe('ends in foil, +1 h');
    expect(note({ rack: 'chuck', cut: 'single', base: 'two' }, '6')).toBe('fits, +1 h');
    const hours = (answers: Answers): string | undefined => cookFor('short-ribs', answers).readouts[1]?.value;
    expect(hours({ rack: 'chuck', cut: 'single', count: '8' })).toBe('5–8 h');
    expect(hours({ rack: 'chuck', cut: 'single', count: '4' })).toBe('5–7 h');
    // The drawing gets every rib, laid out to scale.
    const eight = cookFor('short-ribs', { rack: 'chuck', cut: 'single', count: '8' });
    const on = eight.steps.findIndex(st => st.title === 'Ribs on');
    expect(cookStates(eight)[on]?.ribs).toHaveLength(8);
    expect(eight.steps[on]?.text).toContain('shield them with foil');
    // A probe goes in from an end whose handle sits clear of the beads, never an end on a foil tray.
    const ribsIn = cookStates(eight)[on + 1]?.ribs ?? [];
    expect(eight.steps[on + 1]?.title).toBe('Probes in');
    const probed = ribsIn.filter(p => p.probe);
    expect(probed.length).toBeGreaterThan(0);
    for (const p of probed) expect(p.entry && (p.entry > 0 ? p.foil?.hi : p.foil?.lo)).toBe(0);
    // The three-wide snake's throttle-down has its picture too, the lid vent at half for 110–135 °C.
    expect(eight.steps.flatMap(st => st.diagram ?? [])).toEqual([
      { kind: 'ribVents', lid: 'half' },
      { kind: 'ribFoil', paper: true },
      { kind: 'ribProbe', single: true, foil: true },
      { kind: 'ribWrap', single: true },
    ]);
    // Four go on in two rows, one over the pan and one out in the snake's gap, clear of the beads: no foil.
    const four = cookFor('short-ribs', { rack: 'chuck', cut: 'single', count: '4', heat: 'hot' }, 'competition');
    const fourOn = four.steps.findIndex(st => st.title === 'Ribs on');
    expect(four.steps[fourOn]?.text).toContain('clear of it');
    // At 135–150 °C the lid vent stays wide open while the bottom vents throttle down.
    expect(four.steps.flatMap(st => st.diagram ?? [])).toEqual([
      { kind: 'ribVents', lid: 'open' },
      { kind: 'ribProbe', single: true, foil: false },
      { kind: 'ribWrap', single: true },
    ]);
    expect(cookStates(four)[fourOn + 1]?.ribs.every(p => p.probe && !p.foil && p.entry)).toBe(true);
  });

  it('builds the default snake a row wider and half as long again', () => {
    const snake = cookStates(cookFor('short-ribs', {})).find(st => st.coals === 'snake');
    expect(snake).toMatchObject({ snakeBase: 3, snakeTop: 2, sweep: 285 });
    const build = cookFor('short-ribs', {}).steps.find(st => st.title === 'Build the snake')?.text;
    expect(build).toMatch(
      /half as long again as Heat Beads’ own snake half way round, and a row wider, about 2\.5 times the fuel/
    );
    expect(build).toContain('about 20 cm between the tail and the head');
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
      // Two wide, with a row on top, or two for 135–150 °C; three wide always has two on top.
      expect(Math.max(...states.map(s => (s.coals === 'snake' ? s.snakeTop : 0)))).toBe(
        answers.heat === 'hot' || answers.base === 'three' ? 2 : 1
      );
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

  it('builds each fuel its own snake, lit by its own count', () => {
    const top = (fuel: FuelKey, heat: string): number =>
      Math.max(
        ...cookStates(cookFor('short-ribs', { heat, base: 'two' }, fuel)).map(s =>
          s.coals === 'snake' ? s.snakeTop : 0
        )
      );
    // Weber's own snake is two rows with nothing on top; Heat Beads put one on top, and one more bead across is
    // about 25 °C hotter.
    expect([top('weber', 'low'), top('weber', 'hot')]).toEqual([0, 1]);
    expect([top('competition', 'low'), top('competition', 'hot')]).toEqual([1, 2]);
    // A handful won't catch in a chimney: about 15 are lit on the charcoal grate, clear of the snake, and only the
    // makers' count goes on the head.
    const weber = cookFor('short-ribs', { base: 'two' }, 'weber');
    const lighting = weber.steps.find(s => s.title === 'Light about 15 briquettes');
    expect(lighting?.text).toContain('2 firelighters');
    expect(lighting?.text).toContain('middle of the charcoal grate');
    expect(lighting?.timer?.minutes).toBe(25);
    // Lit ones go on the snake, not beside it: on Heat Beads' 4 bare beads, or heaped on Weber's end.
    expect(weber.steps.find(s => s.title === 'Lit briquettes onto the end')?.text).toContain(
      'heap 8–10 lit briquettes on top of the first 3 or 4 briquettes'
    );
    expect(
      cookFor('short-ribs', { base: 'two' }, 'classic').steps.find(s => s.title === 'Lit beads onto the head')?.text
    ).toContain('Pile 6–8 lit beads on top of those 4, filling the gap where the top row would be');
    // The Light it page lights Weber's own snake too.
    const lightWeber = cookFor('light', { for: 'snake' }, 'weber');
    expect(cookStates(lightWeber).at(-1)?.snakeTop).toBe(0);
    const states = cookStates(weber);
    const lit = weber.steps.indexOf(lighting as (typeof weber.steps)[number]);
    expect(states[lit]).toMatchObject({ chim: 'onLit', mid: true, pan: null });
    // The run sheet lights up the fuel's ash-over time, and 10 minutes for a small batch, ahead of the hour's settle.
    expect(ribsDay({}, 'competition').rows[0]?.at).toBe('−1:50');
    expect(ribsDay({}, 'classic').rows[0]?.at).toBe('−1:40');
    // The bigger briquettes are drawn bigger.
    expect(cookStates(cookFor('steak', {}, 'competition'))[0]?.big).toBe(true);
    expect(cookStates(cookFor('steak', {}, 'wood'))[0]?.big).toBe(false);
  });

  it('lights a full chimney with 3 firelighters and a basket with 2, by weight or by count', () => {
    const light = (answers: Answers, fuel: FuelKey): Cook => cookFor('light', answers, fuel);
    expect(light({ for: 'direct' }, 'classic').readouts).toEqual([
      { label: 'Wait', value: '25–30 min' },
      { label: 'Firelighters', value: '3' },
    ]);
    expect(light({ for: 'one' }, 'weber').readouts[1]?.value).toBe('2');
    expect(light({ for: 'direct' }, 'wood').steps[1]?.text).toContain(
      '3 kg of Heat Beads Wood Charcoal, the whole bag'
    );
    expect(light({ for: 'direct' }, 'weber').steps[1]?.text).toContain('45–50 Weber briquettes');
    expect(light({ for: 'snake' }, 'competition').steps.find(s => s.timer?.label === 'Chimney')?.timer?.minutes).toBe(
      40
    );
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
      'chimney: Light about 15 beads',
      'prep: Pat dry, then the rub',
      'fire: Lit beads onto the head',
      'pan: Water pan in the middle',
      'lid: Let it settle, then throttle down',
      'food: Ribs on',
      'wait: Probes in',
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
    // The temperature cheat sheet gives lamb the same numbers as the cook.
    const rows = MEAT_TEMPS.filter(t => t.food.startsWith('Lamb, '));
    expect(rows).toHaveLength(5);
    ['rare', 'medium-rare', 'medium', 'medium-well', 'well'].forEach((doneness, i) => {
      expect(lamb({ doneness }).readouts[0]).toMatchObject({
        value: rows[i]?.off,
        note: `rests to ${rows[i]?.target}`,
      });
    });
    // Weber gives 4 cm loin chops 8–10 minutes for medium-rare.
    expect(lamb({ thickness: '4' }).readouts[1]).toMatchObject({
      value: '9–12 min',
      note: expect.stringContaining('medium-rare'),
    });
    // Weber: a 2 cm chop 4–6 minutes, turning once; loin chops start at 2.5 cm, cutlets at 2.
    expect(lamb({ cut: 'cutlet' }).order).toBe('Cutlets · 2 cm · Medium-rare');
    expect(lamb({ cut: 'cutlet' }).steps.find(s => s.title === 'Sear the first side')?.timer?.minutes).toBe(2);
    expect(lamb({}).order).toBe('Loin chops · 2.5 cm · Medium-rare');
    // Loin chops stand on their fat edge first, and the drawings stand them up, then lay them flat.
    const fatEdge = lamb({}).steps.findIndex(s => s.title === 'Fat edge down first');
    expect(cookStates(lamb({})).slice(fatEdge, fatEdge + 2)).toMatchObject([{ edge: true }, { edge: false }]);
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
    const keys = (answers: Answers): string[] => COOKS.corn.questions(answers, FUELS.classic).map(q => q.key);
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

  it('sets the chicken’s fire by the cut, and keeps sugar and crumb off the coals', () => {
    const chicken = (answers: Answers): Cook => cookFor('chicken', answers);
    const placed = (answers: Answers): string[] =>
      cookStates(chicken(answers))
        .map(s => s.food)
        .filter((f): f is NonNullable<typeof f> => !!f);
    const coals = (answers: Answers): string | null | undefined =>
      cookStates(chicken(answers)).find(s => s.food)?.coals;

    // A whole bird roasts between two baskets; bone-in pieces beside one; boneless grill over half a grate.
    expect(coals({})).toBe('b2');
    expect(coals({ cut: 'marylands' })).toBe('b1');
    expect(coals({ cut: 'breast' })).toBe('bank');
    expect(placed({ cut: 'breast' })[0]).toBe('breastL');
    // A crumb bakes on the cool side, so boneless pieces move to a basket.
    expect(coals({ cut: 'breast', prep: 'crumbed' })).toBe('b1');
    // Nothing crumbed or sweet sits over the coals until it's cooked: crumbed never, sweet only for a last glaze.
    for (const answers of everyAnswer('chicken')) {
      const foods = placed(answers);
      if (answers.prep === 'crumbed') expect(foods.every(f => !f.endsWith('L'))).toBe(true);
      if (answers.sugar === 'sweet') expect(foods[0]?.endsWith('L')).toBe(false);
      // Everything reaches the Food Safety Information Council's 75 °C.
      expect(Number(chicken(answers).readouts[0]?.value.match(/\d+/)?.[0])).toBeGreaterThanOrEqual(75);
    }
    // A crumb won't stay on a whole bird.
    const prep = (answers: Answers): string[] =>
      COOKS.chicken
        .questions(answers, FUELS.classic)
        .find(q => q.key === 'prep')
        ?.options.map(o => o.value) ?? [];
    expect(prep({})).toEqual(['plain', 'marinated']);
    expect(prep({ cut: 'wings' })).toEqual(['plain', 'marinated', 'crumbed']);
    expect(chicken({ prep: 'crumbed' }).order).toBe('Whole, under 2 kg · plain');

    // Weber AU: a bird under 2 kg 60–75 minutes, wings 25–35 on the cool side then a crisp, tender ones longer.
    expect(chicken({}).readouts[1]?.value).toBe('1–1¼ h');
    expect(chicken({ size: 'large' }).readouts[1]?.value).toBe('1¼–1½ h');
    expect(chicken({ cut: 'wings', done: 'safe' }).readouts).toMatchObject([
      { value: '75 °C' },
      { value: '30–40 min' },
      {},
    ]);
    expect(chicken({ cut: 'wings' }).readouts[0]?.value).toBe('77–80 °C');
    expect(chicken({ cut: 'drumsticks' }).readouts[0]?.value).toBe('80–85 °C');
  });

  it('sets the pork’s fire by the cut, keeps glaze off the coals and every cut at a safe temperature', () => {
    const pork = (answers: Answers): Cook => cookFor('pork', answers);
    const firstOn = (answers: Answers): KettleState | undefined => cookStates(pork(answers)).find(s => s.food);

    // Chops and steaks grill over half a grate; thick belly strips render beside one basket; a roast crackles
    // between two heaped baskets over a drip tray; belly bites go low and slow on a snake over water.
    expect(firstOn({})).toMatchObject({ coals: 'bank', food: 'porkL', pork: 'chop' });
    expect(firstOn({ cut: 'strips', thickness: '2' })).toMatchObject({ coals: 'b1', pan: 'dripR', food: 'porkR' });
    expect(firstOn({ cut: 'strips', thickness: '1' })).toMatchObject({ coals: 'bank', food: 'porkL' });
    expect(firstOn({ cut: 'belly' })).toMatchObject({ coals: 'b2', pan: 'dripC', food: 'roast', pork: 'belly' });
    expect(firstOn({ cut: 'bites' })).toMatchObject({ coals: 'snake', pan: 'water', food: 'bites' });
    expect(pork({ cut: 'rack' }).steps.find(s => s.title.startsWith('Light'))?.text).toContain(
      '3.5 kg of Heat Beads Classic'
    );

    for (const answers of everyAnswer('pork')) {
      const cook = pork(answers);
      const off = Number(cook.readouts[0]?.value.match(/\d+/)?.[0] ?? NaN);
      // Australian Pork's 63 °C at the least; FSANZ's 75 °C for a rolled roast; 77 °C for belly.
      if (answers.cut !== 'bites') expect(off).toBeGreaterThanOrEqual(63);
      if (answers.cut === 'loin') expect(off).toBe(75);
      if (answers.cut === 'belly' || answers.cut === 'strips') expect(off).toBeGreaterThanOrEqual(77);
      // A glaze on chops, steaks or fillet only ever sits on the cool side.
      if (answers.glaze === 'sweet' && answers.cut !== 'strips') {
        const glazed = cookStates(cook).filter(s => s.food && s.coat === 'sweet');
        expect(glazed.length).toBeGreaterThan(0);
        expect(glazed.every(s => s.food === 'porkR')).toBe(true);
      }
      // The run sheet's time with the pork on the grill, rest aside, lands in the readout's span, glaze and all.
      const states = cookStates(cook);
      const onGrill = cook.steps
        .filter((s, i) => states[i]?.food && !/^Rest|^Serve/.test(s.title))
        .reduce((sum, s) => sum + s.minutes, 0);
      const [lo = NaN, hi = lo] = (cook.readouts[1]?.value.match(/[\d¼½¾]+/g) ?? []).map(n =>
        cook.readouts[1]?.value.endsWith(' h')
          ? 60 * (parseInt(n || '0') + ({ '¼': 0.25, '½': 0.5, '¾': 0.75 }[n.slice(-1)] ?? 0))
          : Number(n)
      );
      expect(onGrill).toBeGreaterThanOrEqual(lo);
      expect(onGrill).toBeLessThanOrEqual(hi + 2);
    }

    // Stood on the fat edge, lid off, then laid flat with the lid down: the drawings follow the words.
    for (const cut of ['chops', 'steaks', 'scotch']) {
      const cook = pork({ cut });
      const edge = cook.steps.findIndex(s => s.title === 'Fat edge down first');
      expect(cookStates(cook)[edge]).toMatchObject({ edge: true, lid: 'off', food: 'porkL' });
      expect(cookStates(cook)[edge + 1]).toMatchObject({ edge: false, lid: 'on' });
    }
    // A whole fillet takes Weber's 25-odd minutes, not a steak's ten.
    expect(pork({ cut: 'fillet' }).readouts[1]?.value).toBe('18–24 min');

    // Roasts crackle at indirect high, then the lid vent eases them to roasting heat.
    const roast = pork({ cut: 'loin', size: '10' });
    const on = roast.steps.findIndex(s => s.change.food === 'roast');
    expect(roast.steps[on]?.grill).toBe('230–260 °C');
    expect(cookStates(roast)[on + 1]).toMatchObject({ lv: 'half' });
    // Weber's minute a millimetre: a 10 cm roll is 100 minutes, 20% more for 75 °C.
    expect(roast.readouts[1]?.value).toBe('1¾–2 h');
    expect(pork({}).readouts.map(r => r.value)).toEqual(['63 °C', '8–11 min', '200–230 °C']);
  });

  it('reheats a cooked ham gently, keeps sugar off until the end and never heats a cold one for long', () => {
    const ham = (answers: Answers): Cook => cookFor('ham', answers);
    for (const answers of everyAnswer('ham')) {
      const cook = ham(answers);
      const states = cookStates(cook);
      const on = states.findIndex(s => s.food === 'ham');
      const off = states.findIndex((s, i) => i > on && s.food !== 'ham');
      const coat = states.findIndex(s => s.coat === 'sweet');
      const minutes = (from: number, to: number): number =>
        cook.steps.slice(from, to).reduce((sum, s) => sum + s.minutes, 0);
      // Between two baskets with water under it, at the weight picked.
      expect(states[on]).toMatchObject({ coals: 'b2', pan: 'dripWater', lid: 'on', lv: 'half' });
      expect(states[on]?.ham).toBe(Number(answers.size));
      // Weber glazes a cooked ham for its last 45 minutes; honey browns sooner, so it waits for the last 30.
      expect(minutes(coat, off)).toBe(answers.glaze === 'hoisin' ? 30 : 45);
      // The rind gets its 60–90 minutes beside the ham, then a hot finish without it; or never goes on.
      const rind = states.findIndex(s => s.strips);
      if (answers.skin === 'crisp') {
        expect(minutes(rind, off)).toBe(answers.serve === 'hot' ? 90 : 60);
        expect(states[off]).toMatchObject({ food: 'rind', lv: 'open', strips: false });
      } else {
        expect(rind).toBe(-1);
        expect(states.some(s => s.food === 'rind')).toBe(false);
      }
      // Everything your hands do has its picture; the probe goes in before the ham's over the heat, if it's heated.
      const pictured = cook.steps.flatMap(s => s.diagram?.kind ?? []);
      expect(pictured).toEqual([
        'peel',
        'score',
        'foil',
        ...(answers.serve === 'hot' ? ['probe'] : []),
        'sit',
        'glaze',
        'glaze',
      ]);
      // One chunk while the ham's cold, or none.
      expect(states[on]?.chunks).toBe(answers.smoke === 'one');
      expect(states[coat + 1]?.chunks).toBe(false);
      if (answers.serve === 'hot') {
        expect(cook.steps[off - 1]?.target).toBe('57 °C');
        // Weber tops the fuel up every hour or so: no stretch runs much past that.
        expect(Math.max(...cook.steps.slice(on, off).map(s => s.minutes))).toBeLessThanOrEqual(95);
      } else {
        // FSANZ's 2 hours out of the fridge, prep and carving included, so the rest can go back.
        const prep = cook.steps.filter(s => /^(Check|Score|Foil)/.test(s.title)).reduce((sum, s) => sum + s.minutes, 0);
        expect(prep + minutes(on, cook.steps.length)).toBeLessThanOrEqual(120);
      }
    }

    // Planned on the long end: about 33–40 minutes a kilo at 6 kg (USDA, Smoked BBQ Source), more for a small one.
    const planned = (size: string): number => {
      const cook = ham({ size });
      const states = cookStates(cook);
      return cook.steps.reduce((sum, s, i) => sum + (states[i]?.food === 'ham' ? s.minutes : 0), 0);
    };
    expect(['3', '4.5', '6', '8', '10'].map(planned)).toEqual([135, 180, 225, 270, 300]);
    expect(ham({}).order).toBe('Half leg, 6 kg · hot through · marmalade glaze · rind on the side');
    expect(ham({}).readouts.map(r => r.value)).toEqual(['57 °C', '2¾–3¾ h', '160–180 °C']);
    // The glaze's amounts follow the size and the pick; the ones that boil down for half an hour come before the fire.
    const glaze = (answers: Answers): { text: string; beforeFire: boolean } => {
      const cook = ham(answers);
      const at = cook.steps.findIndex(s => /the glaze$/.test(s.title));
      return { text: cook.steps[at]?.text ?? '', beforeFire: at < fireStep(cook) };
    };
    expect(glaze({ glaze: 'vinegar' }).text).toContain('400 g of brown sugar, 200 ml of sherry vinegar');
    expect(glaze({ glaze: 'vinegar', size: '8' }).text).toContain('500 g of brown sugar, 250 ml of sherry vinegar');
    expect(glaze({ glaze: 'vinegar' }).beforeFire).toBe(false);
    expect(glaze({ glaze: 'ginger' }).beforeFire).toBe(true);
    expect(glaze({ glaze: 'pineapple' }).beforeFire).toBe(true);
    expect(ham({ size: '8' }).order).toMatch(/^Whole leg, 8 kg/);
    expect(ham({ serve: 'cold', size: '10' }).readouts[1]?.value).toBe('about 1 h');
    // The cheat sheet agrees with the cook.
    expect(MEAT_TEMPS.find(t => t.food === 'Ham, already cooked')).toMatchObject({ off: '57 °C', target: '60 °C' });
  });

  it('times the steak by Weber’s thickness chart', () => {
    const sear = (thickness: string): string | undefined =>
      cookFor('steak', { thickness }).steps.find(s => s.title === 'Sear the first side')?.text;
    expect(sear('2')).toContain('2–3 minutes');
    expect(sear('3')).toContain('4–5 minutes');
    expect(cookFor('steak', { thickness: '3' }).readouts[1]?.value).toBe('8–10 min');
    // Salt goes on at least 45 minutes ahead, never in the 5–45 minute window, whatever the fuel takes to light.
    for (const fuel of FUEL_KEYS) {
      for (const key of ['steak', 'lamb-chops'] as const) {
        const cook = cookFor(key, {}, fuel);
        const on = cook.steps.findIndex(s => s.change.food);
        expect(cook.steps.slice(0, on).reduce((sum, s) => sum + s.minutes, 0)).toBeGreaterThanOrEqual(45);
      }
    }
    // A marinated steak reaches 75 °C on the cool side: a 90-second sear can't carry the centre there.
    expect(cookFor('steak', { thickness: '5', kind: 'marinated' }).readouts[0]?.value).toBe('75 °C');
    // Bad stored answers fall back to the defaults.
    expect(cookFor('steak', { thickness: '9', doneness: 'blue' }).order).toBe('2.5 cm · Medium-rare');
  });
});
