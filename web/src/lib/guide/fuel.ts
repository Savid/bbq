/**
 * The fuel you're burning, which sets every amount, lighting time and snake.
 * Heat Beads' products (their fuel finder, product pages, temperature guide,
 * chimney and snake guides) go by weight; Weber briquettes by Weber's counts
 * for a 57 cm kettle. Firelighters: Heat Beads light a full chimney with 3,
 * Weber with 2–3; 2 do for half a chimney or less. A snake's start is lit
 * as about 15 in a chimney, piled over the firelighters: a handful (Heat Beads say
 * six or so, Weber 8–10) often won't catch on its own, so light more (Cook's
 * Country lights 15 for a snake) and put the makers' count on the head.
 */
import type { Question, Step } from './cooks';

export const FUEL_KEYS = ['classic', 'competition', 'wood', 'weber'] as const;
export type FuelKey = (typeof FUEL_KEYS)[number];

export const isFuelKey = (v: unknown): v is FuelKey => typeof v === 'string' && FUEL_KEYS.includes(v as FuelKey);

/** Classic is Heat Beads' all-rounder, and the bag most shops carry. */
export const DEFAULT_FUEL: FuelKey = 'classic';

/** Rows of beads on top of the snake's two-wide base. */
type SnakeTop = 0 | 1 | 2;

export interface Fuel {
  key: FuelKey;
  /** As on the bag: "Heat Beads Classic". */
  name: string;
  /** "Classic". */
  short: string;
  /** "red bag". */
  bag: string;
  /** Minutes in a chimney until ashed over, as said: "25–30 min". */
  ash: string;
  /** The same in minutes, the long end: the timer and the run sheet's clock. */
  wait: number;
  /** Quick chimney timers, in minutes. */
  timers: readonly number[];
  /** What one is called: "bead" or "briquette". */
  bead: string;
  beads: string;
  /** Weber briquettes go by count; Heat Beads by weight. */
  byCount: boolean;
  /** A bigger briquette than Heat Beads Classic: the drawings show it so. */
  big: boolean;
  /** How many lit ones go on the head of a snake: Heat Beads' six or so, Weber's 8–10. */
  head: string;
  /** The same for a snake three wide, whose head is half as wide again. */
  headWide: string;
  /** The snake's top rows: for 110–135 °C, and for 135–150 °C. */
  snakeTop: { low: SnakeTop; hot: SnakeTop };
  /** What its maker says about it, in a sentence. */
  about: string;
  /** What to have open for a snake: `long` for a snake two-thirds or more of the way round. */
  snakeBag: (long: boolean) => string;
}

const HEAT_BEADS_SNAKE = { low: 1, hot: 2 } as const;

export const FUELS: Readonly<Record<FuelKey, Fuel>> = {
  classic: {
    key: 'classic',
    name: 'Heat Beads Classic',
    short: 'Classic',
    bag: 'red bag',
    ash: '25–30 min',
    wait: 30,
    timers: [25, 30],
    bead: 'bead',
    beads: 'beads',
    byCount: false,
    big: false,
    head: '6–8',
    headWide: '9–12',
    snakeTop: HEAT_BEADS_SNAKE,
    about: 'Heat Beads’ all-rounder, and their pick for the snake: even briquettes make an even fuse. 5+ hours a load.',
    snakeBag: long =>
      `A ${long ? '7.5 or 10' : '4'} kg bag of Heat Beads Classic (red bag): Heat Beads start a snake with at least half a bag, and what doesn’t burn keeps for next time.`,
  },
  competition: {
    key: 'competition',
    name: 'Heat Beads Competition',
    short: 'Competition',
    bag: 'black bag',
    ash: 'about 40 min',
    wait: 40,
    timers: [40],
    bead: 'bead',
    beads: 'beads',
    byCount: false,
    big: true,
    head: '6–8',
    headWide: '9–12',
    snakeTop: HEAT_BEADS_SNAKE,
    about:
      'Heat Beads’ pick for low and slow: a bigger briquette, steady heat for 5+ hours and very little ash. Being bigger, it takes about 40 minutes to light.',
    snakeBag: () =>
      'A 10 kg bag of Heat Beads Competition (black bag), its only size: plenty, and what doesn’t burn keeps for next time.',
  },
  wood: {
    key: 'wood',
    name: 'Heat Beads Wood Charcoal',
    short: 'Wood Charcoal',
    bag: 'green bag',
    ash: '30–40 min',
    wait: 40,
    timers: [30, 40],
    bead: 'bead',
    beads: 'beads',
    byCount: false,
    big: false,
    head: '6–8',
    headWide: '9–12',
    snakeTop: HEAT_BEADS_SNAKE,
    about:
      'Briquettes of pure wood charcoal: lump flavour in an even shape that builds an even fuse. 5+ hours a load, 30–40 minutes to light.',
    snakeBag: long =>
      `Heat Beads Wood Charcoal (green bag) comes only in 3 kg bags: ${
        long ? 'have two open for this longer snake' : 'one does a snake half way round'
      }, and what doesn’t burn keeps for next time.`,
  },
  weber: {
    key: 'weber',
    name: 'Weber briquettes',
    short: 'Weber',
    bag: 'briquettes',
    ash: '20–25 min',
    wait: 25,
    timers: [20, 25],
    bead: 'briquette',
    beads: 'briquettes',
    byCount: true,
    big: true,
    head: '8–10',
    headWide: '12–15',
    snakeTop: { low: 0, hot: 1 },
    about:
      'Weber’s own, counted rather than weighed: they’re bigger than Heat Beads, so a chimney holds fewer. 20–25 minutes to light in a chimney.',
    snakeBag: () => 'A bag of Weber briquettes: what doesn’t burn keeps for next time.',
  },
};

/** How much fire a step calls for. */
export type Load = 'high' | 'medium' | 'basket' | 'baskets' | 'hotBaskets' | 'lowBasket' | 'snake';

export interface Amount {
  /** "3 kg of Heat Beads Classic", or "45–50 Weber briquettes". */
  amount: string;
  /** In a few words, for a stat: "3 kg, full chimney". */
  short: string;
  /** Just the amount: "3 kg", "45–50". */
  note: string;
  /** Whose amount it is, and for what. */
  why: string;
  /** How full the chimney is, for Heat Beads; Weber briquettes are counted. */
  fill?: string;
  /** Firelighters to light it. */
  cubes: number;
  /** A step title: "Light 3 kg of Classic". */
  title: string;
}

interface Row {
  kg: string;
  fill?: string;
  short: string;
  why: string;
  count: string;
  countShort: string;
  countWhy: string;
  cubes: number;
}

const ROWS: Record<Load, Row> = {
  high: {
    kg: '3 kg',
    fill: 'a full chimney, level with the top',
    short: 'full chimney',
    why: 'Heat Beads’ amount for direct high heat',
    count: '45–50',
    countShort: '45–50 briquettes',
    countWhy: 'Weber’s count for direct high heat',
    cubes: 3,
  },
  medium: {
    kg: '2.5 kg',
    fill: 'a chimney just under full',
    short: 'chimney just under full',
    why: 'Heat Beads’ amount for direct medium heat',
    count: '30–35',
    countShort: '30–35 briquettes',
    countWhy: 'Weber’s count for direct medium heat',
    cubes: 3,
  },
  basket: {
    kg: 'about 1.75 kg',
    fill: 'a chimney about half full',
    short: 'one basket heaped',
    why: 'one Char-Basket heaped, half of Heat Beads’ 3.5 kg for both baskets heaped (high indirect heat)',
    count: '22–24',
    countShort: '22–24, one basket',
    countWhy: 'Weber’s count for one Char-Basket of high indirect heat',
    cubes: 2,
  },
  baskets: {
    kg: '3 kg',
    fill: 'a full chimney, level with the top',
    short: 'both baskets level',
    why: 'both Char-Baskets level, Heat Beads’ amount for medium indirect heat',
    count: '36–40',
    countShort: '18–20 a basket',
    countWhy: 'Weber’s count for medium indirect heat, 18–20 a Char-Basket',
    cubes: 3,
  },
  hotBaskets: {
    kg: '3.5 kg',
    fill: 'a chimney filled as high as it goes',
    short: 'both baskets heaped',
    why: 'both Char-Baskets heaped, Heat Beads’ amount for high indirect heat',
    count: '44–48',
    countShort: '22–24 a basket',
    countWhy: 'Weber’s count for high indirect heat, 22–24 a Char-Basket',
    cubes: 3,
  },
  lowBasket: {
    kg: 'about 1 kg',
    fill: 'a chimney about a third full',
    short: '⅔ of one basket',
    why: 'one Char-Basket two-thirds full, Weber’s start for a reverse sear (a level basket is half Heat Beads’ 3 kg for two)',
    count: '14–16',
    countShort: '14–16, one basket',
    countWhy: 'Weber’s count for one Char-Basket of low heat, about two-thirds full',
    cubes: 2,
  },
  snake: {
    kg: 'about 15',
    short: '15 to light',
    why: 'a handful struggles to catch in a chimney, so light more than the snake needs',
    count: 'about 15',
    countShort: '15 to light',
    countWhy: 'a handful struggles to catch in a chimney, so light more than the snake needs',
    cubes: 2,
  },
};

/** How much of this fuel a load takes, and how many firelighters light it. */
export function amountOf(fuel: Fuel, load: Load): Amount {
  const row = ROWS[load];
  if (load === 'snake') {
    return {
      amount: `about 15 ${fuel.name}`,
      short: row.short,
      note: '15 to light',
      why: row.why,
      cubes: row.cubes,
      title: `Light about 15 ${fuel.beads}`,
    };
  }
  if (fuel.byCount) {
    return {
      amount: `${row.count} Weber briquettes`,
      short: row.countShort,
      why: row.countWhy,
      note: row.count,
      cubes: row.cubes,
      title: `Light ${row.count} briquettes`,
    };
  }
  // Wood Charcoal comes in 3 kg bags: a 3 kg load is a whole bag, and 3.5 kg needs some of a second.
  const whole =
    fuel.key === 'wood' && row.kg === '3 kg'
      ? ', the whole bag'
      : fuel.key === 'wood' && row.kg === '3.5 kg'
        ? ', a whole bag and some of a second'
        : '';
  return {
    amount: `${row.kg} of ${fuel.name}${whole}`,
    short: `${row.kg.replace('about ', '')}, ${row.short}`,
    note: row.kg.replace('about ', ''),
    why: row.why,
    fill: row.fill,
    cubes: row.cubes,
    title: `Light ${row.kg.replace('about ', '')} of ${fuel.short}`,
  };
}

/** "3 firelighters". */
export const firelighters = (n: number): string => `${n} firelighter${n === 1 ? '' : 's'}`;

/**
 * Lighting a snake's start: about 15 in a chimney on the charcoal grate, clear
 * of the snake, and what to do when they won't catch.
 */
export function snakeLighting(fuel: Fuel): { where: string; wait: string; stuck: string } {
  return {
    where: `Stand the chimney over ${firelighters(
      2
    )} in the middle of the charcoal grate, as far from the snake as it goes, with the bottom vents wide open and the lid off; or on a paver beside the kettle, out of the wind. Pile the ${
      fuel.beads
    } on the side of the chimney over the firelighters, so the flames reach them all, and light the firelighters.`,
    wait: `Wait until they’re completely ashed over: ${fuel.ash.replace(' min', ' minutes')} for ${fuel.short}${
      fuel.key === 'competition' ? ', being bigger, and longer on a cold day' : ''
    }, and a small batch can take 10 minutes more.`,
    stuck: `Not catching? If there’s no flame at the top after 15 minutes, the firelighters have burnt out first: lift the chimney off with gloves on, put 2 fresh firelighters under it, light them and stand it back. Keep it out of the wind, and the ${fuel.beads} dry.`,
  };
}

/**
 * Where the lit beads go on the snake. Heat Beads leave 4 bare at the start,
 * a launching pad: the lit ones are piled on them, where the top row would
 * be, so they sit on and touch unlit ones. Weber's snake has no top row, so
 * they're heaped on and against one end, some touching the unlit ones.
 */
export function snakeHead(fuel: Fuel, top: SnakeTop, base: 2 | 3 = 2, count?: string): string {
  const rest = 'The rest go in your lidded metal ash bucket, and the chimney onto a paver to cool.';
  const wide = base === 3;
  const head = count ?? (wide ? fuel.headWide : fuel.head);
  if (top === 0) {
    return `Tongs and gloves. Weber’s snake has no top row, so there’s no bare head: heap ${head} lit briquettes on top of the first 3 or 4 briquettes at one end${
      wide ? ', all three rows of them' : ''
    }, and lean a couple against the end itself, so every lit one sits on or touches an unlit one. The fire creeps along the snake from there. ${rest}`;
  }
  const rows = top === 2 ? 'the two top rows' : 'the top row';
  return `Tongs and gloves. The ${wide ? '4 bare rows of 3' : '4 bare'} ${fuel.beads} at the start, with no top row on them, are the launching pad. Pile ${head} lit ${fuel.beads} on top of those ${
    wide ? '12, a few more than a two-wide snake because the head is half as wide again' : '4'
  }, filling the gap where ${rows} would be, and push the last ones up hard against the first ${fuel.beads} of ${rows}. On top, not just against the end: sitting on and touching unlit ${fuel.beads} is what lets the fire climb onto the snake and creep along it. ${rest}`;
}

/** Minutes the run sheet gives a snake's start: the fuel's time, and 10 more for a small batch. */
export const snakeWait = (fuel: Fuel): number => fuel.wait + 10;

/** When a chimney's ready, for this fuel. */
export const readyWhen = (fuel: Fuel): string =>
  fuel.byCount ? 'mostly ashed over' : 'the top beads are covered in light grey ash';

/**
 * A cook's one lighting step: how much of this fuel, how many firelighters,
 * and how long until it's ready. The Light it page goes through it step by step.
 */
export function lightStep(fuel: Fuel, load: Load): Step {
  const a = amountOf(fuel, load);
  const what = a.fill
    ? `${a.fill.charAt(0).toUpperCase()}${a.fill.slice(1)}: ${a.amount}, ${a.why}.`
    : `${a.amount}, ${a.why}.`;
  return {
    title: a.title,
    text: `${what} ${firelighters(a.cubes)} in the V of the charcoal grate, lit, with the chimney stood over them. ${fuel.ash.charAt(0).toUpperCase()}${fuel.ash.slice(1).replace(' min', ' minutes')} until ${readyWhen(fuel)}; the Light it page walks you through it.`,
    change: { chim: 'onLit', cubes: 0 },
    timer: { minutes: fuel.wait, label: 'Chimney' },
    minutes: fuel.wait,
  };
}

/** The docket's fuel row: the site-wide choice, shown on every cook. */
export const FUEL_QUESTION: Question = {
  key: 'fuel',
  label: 'Which fuel?',
  art: 'beads',
  options: FUEL_KEYS.map(key => ({ value: key, label: FUELS[key].short, note: FUELS[key].bag })),
};
