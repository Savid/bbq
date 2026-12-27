import { chickenCook, CHICKEN_QUESTIONS } from './chicken';
import { cornCook, CORN_QUESTIONS } from './corn';
import {
  amountOf,
  DEFAULT_FUEL,
  firelighters,
  FUELS,
  readyWhen,
  snakeHead,
  snakeLighting,
  snakeWait,
  type Fuel,
  type FuelKey,
} from './fuel';
import { accumulate, BASE, snakeBeads, type KettleState } from './kettle';
import { hamCook, HAM_QUESTIONS } from './ham';
import type { HamDiagramSpec } from './hamdiagram';
import type { RibsDiagramSpec } from './ribsdiagram';
import { ribLayout, type Layout } from './ribfit';
import { lambCook, LAMB_QUESTIONS } from './lamb';
import { porkCook, PORK_QUESTIONS } from './pork';
import { duration } from './planner';
import { steakCook, STEAK_QUESTIONS } from './steak';

export type CookKey = 'light' | 'steak' | 'lamb-chops' | 'chicken' | 'pork' | 'ham' | 'short-ribs' | 'corn';

export interface Step {
  title: string;
  text: string;
  /** What changes on the kettle at this step. */
  change: Partial<KettleState>;
  tip?: string;
  /** A one-tap timer: minutes and what it's for. */
  timer?: { minutes: number; label: string };
  /** Planned minutes from this step to the next, or on the last step to eating: the run sheet's clock. */
  minutes: number;
  /** The heat to hold at the grate during this step. */
  grill?: string;
  /** The temperature inside the food to take it off at. */
  target?: string;
  /** A big picture of what your hands do, when the kettle drawing can't show it. */
  diagram?: HamDiagramSpec | RibsDiagramSpec;
  /** Getting the food ready, away from the kettle: the fire isn't lit for it. */
  prep?: boolean;
}

export interface Option {
  value: string;
  label: string;
  /** A few words under the label, such as the time it means. */
  note?: string;
}

/** Something the cook asks before it starts, whose answer changes the steps. */
export interface Question {
  key: string;
  label: string;
  options: readonly Option[];
  /**
   * Draw the options as a picture: steak cross-sections, slabs to scale, where
   * the coals go, each lamb chop, each cut of chicken or pork, what's on the
   * chicken, a pork roast or leg ham to scale, or what's
   * in the ham's glaze.
   */
  look?: 'doneness' | 'thickness' | 'fire' | 'chop' | 'piece' | 'coat' | 'porkCut' | 'roast' | 'ham' | 'hamGlaze';
  /** Lay the options out in rows of this many, when there are too many for one. */
  columns?: number;
  /** A drawing beside the question that shows the picked answer. */
  art?: QuestionArt;
  /** The answer until one is picked, if not the first option. */
  initial?: string;
}

/**
 * The drawings beside a question, each showing its picked answer: the rack in
 * section, the sun or moon over the day, the grill's dial, and so on.
 */
export type QuestionArt =
  | 'rack'
  | 'cut'
  | 'season'
  | 'mustard'
  | 'heat'
  | 'snake'
  | 'wrap'
  | 'probe'
  | 'probeLeg'
  | 'bird'
  | 'sugar'
  | 'marinade'
  | 'sear'
  | 'beads'
  | 'husk'
  | 'zone'
  | 'soak'
  | 'butter'
  | 'glaze'
  | 'hamServe'
  | 'hamSkin'
  | 'hamSmoke';

/** The answers to a cook's questions, by question key. */
export type Answers = Readonly<Record<string, string>>;

/** A cook tailored to its answers. */
export interface Cook {
  key: CookKey;
  title: string;
  summary: string;
  /** The answers in a few words, such as "2.5 cm · Medium-rare". */
  order: string;
  /** The numbers that matter, biggest first: the take-off temperature, the time on the grill. */
  readouts: readonly { label: string; value: string; target?: boolean; note?: string }[];
  stats: readonly { label: string; value: string }[];
  steps: readonly Step[];
  /** What the run sheet's last time is called: eating, or the fire being ready. */
  finish: string;
  /** The fuel it's written for. */
  fuel: FuelKey;
}

/** The parts of a cook that come from its answers. */
export type Tailored = Omit<Cook, 'key' | 'title' | 'summary' | 'finish' | 'fuel'>;

interface CookDef {
  key: CookKey;
  title: string;
  summary: string;
  finish: string;
  /** The questions, which can depend on earlier answers and on the fuel. */
  questions: (answers: Answers, fuel: Fuel) => readonly Question[];
  build: (answers: Answers, fuel: Fuel) => Tailored;
}

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

/** Overnight in the fridge, planned as 12 hours from seasoning to the next step. */
const OVERNIGHT = 12 * 60;

/** Whether to salt the night before: drier skin or a deeper season, or all on the day. */
const SEASON: Question = {
  key: 'season',
  label: 'Season when?',
  art: 'season',
  options: [
    { value: 'night', label: 'Night before', note: 'overnight' },
    { value: 'day', label: 'On the day', note: 'just before' },
  ],
  initial: 'day',
};

/** The option a question settles on: the answer if it is one, else its initial or first option. */
export function pick(question: Question, answers: Answers): string {
  const given = answers[question.key];
  if (question.options.some(o => o.value === given)) return given as string;
  return question.initial ?? question.options[0]?.value ?? '';
}

const label = (question: Question, value: string): string =>
  question.options.find(o => o.value === value)?.label ?? value;

/* ---------- Light the chimney ---------- */

const LIGHT_LOADS = { direct: 'high', one: 'basket', two: 'baskets', snake: 'snake' } as const;
type Purpose = keyof typeof LIGHT_LOADS;

/** What the fire's for, each with how much of this fuel it takes. */
const lightFor = (fuel: Fuel): Question => ({
  key: 'for',
  label: 'What’s it for?',
  look: 'fire',
  options: (
    [
      ['direct', 'Steak'],
      ['one', 'Chicken pieces'],
      ['two', 'Whole chicken'],
      ['snake', 'Short ribs'],
    ] as const
  ).map(([value, name]) => {
    const a = amountOf(fuel, LIGHT_LOADS[value]);
    return { value, label: name, note: a.note };
  }),
});

/** Where a chimney's pour goes; a snake's lit beads go on with tongs instead. */
const POUR: Record<
  Exclude<Purpose, 'snake'>,
  { pour: string; coals: KettleState['coals']; fill?: KettleState['fill'] }
> = {
  direct: {
    pour: 'Tip the coals straight onto one half of the charcoal grate and spread them out. The empty half is the cool zone.',
    coals: 'bank',
  },
  one: { pour: 'Tip the coals into one Char-Basket and push it against the wall.', coals: 'b1', fill: 'heaped' },
  two: {
    pour: 'Tip the coals into both Char-Baskets and push them against the wall on opposite sides.',
    coals: 'b2',
  },
};

const light: CookDef = {
  key: 'light',
  title: 'Light the chimney',
  summary: 'Firelighters on the charcoal grate, chimney over the top. No lighter fluid.',
  finish: 'Ready to cook',
  questions: (_answers, fuel) => [lightFor(fuel)],
  build: (answers, fuel) => {
    const question = lightFor(fuel);
    const purpose = pick(question, answers) as Purpose;
    const a = amountOf(fuel, LIGHT_LOADS[purpose] ?? 'high');
    const { pour, coals, fill = 'level' } = purpose === 'snake' ? POUR.direct : (POUR[purpose] ?? POUR.direct);
    const snake = purpose === 'snake';
    const lights = firelighters(a.cubes);
    const small = snakeLighting(fuel);
    const amount = snake
      ? `Only ${a.amount}: ${a.why}, and ${fuel.head} of them go on the snake. The short ribs page builds the snake first.`
      : a.fill
        ? `${a.amount}: ${a.fill}, ${a.why}.`
        : `Count in ${a.amount}, ${a.why}. They’re bigger than Heat Beads, so go by count, not by how full it looks.`;
    return {
      order: `${label(question, purpose)} · ${fuel.short}`,
      readouts: [
        { label: 'Wait', value: fuel.ash },
        { label: 'Firelighters', value: String(a.cubes) },
      ],
      stats: [
        { label: 'Fuel', value: a.short },
        { label: 'Ready when', value: snake ? 'ashed over' : fuel.byCount ? 'mostly ashed over' : 'light grey ash' },
        { label: 'Gear', value: 'welding gloves' },
      ],
      steps: [
        {
          title: 'Get the kettle ready',
          text: 'Swing the One-Touch handle side to side to sweep old ash into the catcher, then leave the bottom vents wide open. Lid off and into the Tuck-Away holder with its vent open. Lift out the cooking grate.',
          change: {},
          minutes: 3,
        },
        {
          title: 'Fill the chimney',
          text: `Stand it on a paver beside the kettle. ${amount}`,
          change: { chim: 'ground' },
          minutes: 2,
        },
        {
          title: `Light ${lights}`,
          text: snake
            ? `${lights} side by side in the middle of the charcoal grate, as far from the snake as they go, bottom vents wide open; or on a paver beside the kettle, out of the wind. Light them with a long match.`
            : `${lights} in the V of the charcoal grate, on the side where the fire will go. Light them with a long match.`,
          change: { cubes: a.cubes, mid: snake },
          minutes: 1,
        },
        {
          title: 'Sit the chimney over them',
          text: snake
            ? `Gloves on. Stand the chimney straight down over the ${a.cubes} burning firelighters, with the ${fuel.beads} piled on the side above them so the flames reach them all.`
            : `Gloves on. Lift the full chimney by its handle and stand it straight down over the ${a.cubes} burning firelighters.`,
          change: { chim: 'on' },
          minutes: 1,
        },
        {
          title: 'Wait for grey',
          text: snake
            ? `${small.wait} ${small.stuck}`
            : `${fuel.name} take ${fuel.ash.replace(' min', ' minutes')} in a chimney${
                fuel.key === 'competition' ? ': bigger briquettes take longer' : ''
              }. Ready when flames lick out the top and ${readyWhen(fuel)}.`,
          change: { chim: 'onLit' },
          timer: { minutes: fuel.wait, label: 'Chimney' },
          minutes: snake ? snakeWait(fuel) : fuel.wait,
        },
        {
          title: snake ? 'Lit beads onto the snake' : 'Pour where the fire belongs',
          text: snake ? `Tongs, not a pour. ${snakeHead(fuel, fuel.snakeTop.low)}` : `Gloves on, both hands. ${pour}`,
          change: snake
            ? { chim: null, mid: false, cubes: 0, coals: 'snake', snakeTop: fuel.snakeTop.low, burn: 0.07 }
            : { chim: 'pour', coals, fill, cubes: 0 },
          minutes: 2,
        },
        {
          title: snake ? 'Grate on, lid on, settle' : 'Grate on, lid on, preheat',
          text: snake
            ? 'Water pan in the middle, cooking grate in, lid on with the lid vent over where the food will go. Give it up to an hour to settle before the food goes on.'
            : 'Cooking grate in, lid on with the lid vent over where the food will go. Preheat 5–10 minutes, then brush the grate clean.',
          change: { chim: null, grate: true, lid: 'on', ...(snake ? { pan: 'water' as const } : {}) },
          timer: snake ? { minutes: 60, label: 'Settling' } : { minutes: 5, label: 'Preheat' },
          minutes: snake ? 60 : 8,
        },
      ],
    };
  },
};

/* ---------- Short ribs ---------- */

const RIBS_RACK: Question = {
  key: 'rack',
  label: 'Which rack?',
  art: 'rack',
  options: [
    { value: 'plate', label: '3-bone plate' },
    { value: 'chuck', label: '4-bone chuck' },
  ],
};

const RIBS_CUT: Question = {
  key: 'cut',
  label: 'Whole or cut?',
  art: 'cut',
  options: [
    { value: 'whole', label: 'Whole rack' },
    { value: 'single', label: 'Single ribs' },
  ],
};

const RIBS_HEAT: Question = {
  key: 'heat',
  label: 'How hot?',
  art: 'heat',
  options: [
    { value: 'low', label: '110–135 °C' },
    { value: 'hot', label: '135–150 °C' },
  ],
};

/**
 * How wide the snake's base is. Three wide is the default: build big and
 * throttle down with the bottom vents, since a fire that runs hot can be
 * choked down but one that runs cold needs more lit fuel. Heat Beads reckon
 * each bead across adds about 25 °C. Two wide is for a mild, still day.
 */
const RIBS_BASE: Question = {
  key: 'base',
  label: 'Snake base?',
  art: 'snake',
  initial: 'three',
  options: [
    { value: 'two', label: '2 wide', note: 'mild, still day' },
    { value: 'three', label: '3 wide', note: 'start big' },
  ],
};

const RIBS_WRAP: Question = {
  key: 'wrap',
  label: 'At the stall?',
  art: 'wrap',
  options: [
    { value: 'paper', label: 'Wrap in paper' },
    { value: 'none', label: 'Ride it out' },
  ],
};

const RIBS_MUSTARD: Question = {
  key: 'mustard',
  label: 'Mustard binder?',
  art: 'mustard',
  options: [
    { value: 'none', label: 'Just the rub', note: 'salt + pepper' },
    { value: 'yes', label: 'Mustard first', note: 'holds the rub' },
  ],
};

/**
 * How many: one or two racks whole, or 3 to 8 single ribs. Each answer's
 * note says whether that many fit inside the snake (see `ribLayout`) and
 * whether the load adds time.
 */
function ribsCountQ(answers: Answers): Question {
  const single = pick(RIBS_CUT, answers) === 'single';
  const plate = pick(RIBS_RACK, answers) === 'plate';
  return single
    ? {
        key: 'count',
        label: 'How many ribs?',
        initial: plate ? '3' : '4',
        options: ['3', '4', '6', '8'].map(n => ({ value: n, label: `${n} ribs` })),
      }
    : {
        key: 'count',
        label: 'How many racks?',
        options: [
          { value: '1', label: '1 rack' },
          { value: '2', label: '2 racks' },
        ],
      };
}

interface RibsChoice {
  plate: boolean;
  single: boolean;
  hot: boolean;
  wrap: boolean;
  /** A snake three wide at the base. */
  wide: boolean;
  /** Racks, or single ribs. */
  count: number;
  /** More than a rack's worth of cold meat: it pulls the heat down and adds time. */
  heavy: boolean;
}

function ribsChoice(answers: Answers): RibsChoice {
  const plate = pick(RIBS_RACK, answers) === 'plate';
  const single = pick(RIBS_CUT, answers) === 'single';
  const count = Number(pick(ribsCountQ(answers), answers));
  return {
    plate,
    single,
    hot: pick(RIBS_HEAT, answers) === 'hot',
    wrap: pick(RIBS_WRAP, answers) === 'paper',
    wide: pick(RIBS_BASE, answers) === 'three',
    count,
    heavy: single ? count > (plate ? 3 : 4) : count > 1,
  };
}

/**
 * Hours from ribs on until they're probe-tender: when to start probing, and
 * the long end the run sheet plans on, so you're never late.
 */
function ribsHours(c: RibsChoice): [number, number] {
  // Weber AU: 3-bone racks 8–10 hours at 110–130 °C. Chuck racks run 7–9 unwrapped (Pitwright), 6–8 at 135–150 °C
  // (Virtual Weber Bullet).
  const [from, to] = c.plate ? [8, 10] : [7, 9];
  // 135–150 °C saves about an hour (Franklin's plate ribs at 140 °C still take 8–9); paper takes 1–2 hours off the
  // stall (planned at 1); single ribs get done sooner than the rack they came from, but the meat on top of the bone
  // still sets the clock: Weber's single dino ribs, wrapped, take 6–10 hours at 107–135 °C.
  const off = (c.hot ? 1 : 0) + (c.wrap ? 1 : 0) + (c.single ? 1 : 0);
  // More than a rack's worth takes longer to come up to heat and to cook: AmazingRibs plan 10–20% more, so an hour on
  // the long end.
  return [from - off, to - off + (c.heavy ? 1 : 0)];
}

/** Rounded to the half hour, in minutes. */
const halfHour = (minutes: number): number => Math.round(minutes / 30) * 30;

/** Minutes from ribs on that each part of the cook starts. */
function ribsTimes(c: RibsChoice): { from: number; to: number; stall: number; wrap: number; topUp: number } {
  const [from, to] = ribsHours(c).map(h => h * 60) as [number, number];
  // Weber's dino ribs go 4–6 hours before the paper and 2–4 after: wrap on the hour about 60% of the way through,
  // never before 3 hours, when the bark can have set, and at least an hour before probing.
  const wrap = Math.max(180, Math.floor((to * 0.6) / 60) * 60);
  return {
    from,
    to,
    stall: halfHour(to * 0.4),
    wrap,
    // Weber tops the water pan up after 3–4 hours.
    topUp: 180,
  };
}

/**
 * How far round the snake runs, in degrees. The default three-wide snake runs
 * 285°, half as long again as the old half-way snake, as near a full ring as
 * is safe: the 75° left open, about 20 cm, keeps the head from lighting the
 * tail. Two wide: a low snake for 9 hours or more runs two-thirds round, since
 * half way gives Heat Beads 6–10 hours; Weber gets 8–12 from its own half way.
 */
const BIG_SNAKE = 285;
function ribsSweep(c: RibsChoice, fuel: Fuel): number {
  if (c.wide) return BIG_SNAKE;
  if (c.hot) return 270;
  return !fuel.byCount && ribsTimes(c).to >= 9 * 60 ? 240 : 190;
}

/** "6 single ribs", "2 racks". */
const count = (c: RibsChoice): string =>
  c.single ? `${c.count} single ribs` : c.count === 1 ? 'whole rack' : `${c.count} racks`;

/** How the ribs go on, laid out inside the snake, and what to do when they don't fit. */
function ribsOnText(c: RibsChoice, spread: Layout): string {
  const rows = new Set(
    spread.pieces.map(
      p => `${Math.round(p.x * Math.cos((p.angle * Math.PI) / 180) + p.y * Math.sin((p.angle * Math.PI) / 180))}`
    )
  ).size;
  const how = c.single
    ? `The ${c.count} ribs bone side down over the water, ${rows > 1 ? `in ${rows} rows, bones pointing out, ` : 'side by side, '}a finger or two apart so the bark forms all round.`
    : c.count === 1
      ? 'Bone side down in the centre over the water.'
      : 'The 2 racks bone side down over the water, side by side about 5 cm apart, so each cooks as if it were alone.';
  const fit =
    spread.fit === 'clear'
      ? ' They fit inside the snake, clear of it, as drawn.'
      : spread.fit === 'foil'
        ? ` The ends nearest the snake sit over it or right beside it, about ${Math.max(1, spread.overCm)} cm: shield them with foil, as Weber do. Fold a strip of foil double, about a hand wide, sit each of those ends on it and turn its edges up the sides like a small tray, running in past where the beads stop. The heat comes from below, so leave the top bare for the smoke, and leave ends over the pan or the gap bare too. Turn the grate at the top-up.`
        : ` ${count(c)} won’t fit in one layer inside this snake: fewer, a two-wide snake, or chuck ribs make room. Cook what fits, as drawn, and the rest another day.`;
  return how + fit;
}

/**
 * Wrapping in paper with the probe left in, as Reynolds and MeatLogic fold
 * it: near edge over, sides in, roll, seam down. Inkbird say the probe should
 * pass through the paper, not sit under it, so the handle stays outside.
 */
function wrapHow(single: boolean): string {
  return `${
    single
      ? 'One rib at a time, on a sheet about 45 cm square: bone side down near the edge closest to you'
      : 'A sheet about 90 cm long, or two overlapped: the rack bone side down near the edge closest to you'
  }, the probe handle pointing off one side. Fold the near edge over the top and pull it snug, fold in the side without the probe, then roll it away from you and tuck the end of the paper underneath. Pinch the paper round the probe where it comes out, so the handle stays outside: paper over the handle weakens the signal. Back on the grate seam side down, handle away from the beads. Probe in the way? Pull it out, wrap, and push it back through the paper into the same hole.`;
}

/** The ribs laid out inside this snake, and whether they fit. */
function ribsLayoutOf(c: RibsChoice, fuel: Fuel): Layout {
  return ribLayout(
    { big: fuel.big, snakeBase: c.wide ? 3 : 2, snakeTop: snakeTopOf(fuel, c), sweep: ribsSweep(c, fuel) },
    c.plate ? 'plate' : 'chuck',
    !c.single,
    c.count
  );
}

/**
 * Rows on top of the snake's base, for this fuel and heat. Three wide, a
 * snake with a top keeps its pyramid: two on top, each in a dip of the three
 * below. Weber's own snake stays flat, now three rows side by side.
 */
function snakeTopOf(fuel: Fuel, c: RibsChoice): 0 | 1 | 2 {
  const top = c.hot ? fuel.snakeTop.hot : fuel.snakeTop.low;
  return c.wide && top > 0 ? 2 : top;
}

/** 330 → "5:30". */
const clock = (minutes: number): string => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
/** 150 → "2½". */
const hoursOf = (minutes: number): string => `${Math.floor(minutes / 60)}${minutes % 60 ? '½' : ''}`;
const hoursWords = (minutes: number): string => `${hoursOf(minutes)} ${minutes === 60 ? 'hour' : 'hours'}`;

/** One stretch of the short ribs' day, in hours from ribs on. */
export interface RibsPhase {
  from: number;
  to: number;
  name: string;
  tone: 'smoke' | 'stall' | 'tender';
}

/** How the short ribs' day runs for these answers and fuel: the phases from ribs on, then a departure board. */
export function ribsDay(
  answers: Answers,
  fuelKey: FuelKey = DEFAULT_FUEL
): {
  hours: number;
  phases: readonly RibsPhase[];
  summary: string;
  rows: readonly { at: string; title: string; text: string }[];
} {
  const c = ribsChoice(answers);
  const t = ribsTimes(c);
  const fuel = FUELS[fuelKey];
  const lit = amountOf(fuel, 'snake');
  const grill = c.hot ? '135–150 °C' : '110–135 °C';
  const smokeEnd = c.wrap ? t.wrap : t.stall;
  const middle = c.wrap ? 'Paper' : 'Stall';
  const earlyTopUp = c.wrap && t.topUp === t.wrap;
  const topUp = earlyTopUp
    ? []
    : [
        {
          at: '3:00–4:00',
          title: 'Top up the water',
          text: 'Quick lid lift, warm water only. Most of the smoke flavour is in by now.',
        },
      ];
  const middleRow = c.wrap
    ? {
        at: clock(t.wrap),
        title: 'Wrap at the stall',
        text: `Once the bark is set, about 74 °C inside, wrap tight in butcher paper and put ${
          c.single ? 'them' : 'it'
        } back.${earlyTopUp ? ' Top up the water while the lid’s up.' : ''}`,
      }
    : {
        at: `${clock(t.stall)}–${clock(t.from)}`,
        title: 'The stall',
        text: 'Inside sits around 68–75 °C for a while. Lid shut, and wait it out.',
      };
  return {
    hours: t.to / 60,
    phases: [
      { from: 0, to: smokeEnd / 60, name: 'Smoke', tone: 'smoke' },
      { from: smokeEnd / 60, to: t.from / 60, name: middle, tone: 'stall' },
      { from: t.from / 60, to: t.to / 60, name: 'Tender', tone: 'tender' },
    ],
    summary: `Over about ${hoursOf(t.to)} hours: smoke to ${hoursOf(smokeEnd)}, ${
      c.wrap ? 'in paper' : 'the stall about'
    } ${hoursOf(smokeEnd)} to ${hoursOf(t.from)}, the tender window ${hoursOf(t.from)} to ${hoursOf(t.to)}`,
    rows: [
      {
        at: `−${clock(snakeWait(fuel) + 60)}`,
        title: lit.title,
        text: `Chimney over ${firelighters(lit.cubes)}, on the charcoal grate clear of the snake or on a paver out of the wind. ${fuel.ash.charAt(0).toUpperCase()}${fuel.ash.slice(1).replace(' min', ' minutes')} for ${fuel.short} to ash over, and up to 10 more for a small batch.`,
      },
      {
        at: '−1:00',
        title: 'Fire on, settle',
        text: `${c.wide ? fuel.headWide : fuel.head} lit ${fuel.beads} on the ${snakeTopOf(fuel, c) ? 'head' : 'end'} of the snake, water pan in, grate and lid on. Up to an hour to settle at ${grill}. ${
          c.wide
            ? `Start big, then throttle down: bottom vents a little towards smoke, 15 minutes between changes, the lid vent ${
                c.hot ? 'wide open' : 'half open'
              }.`
            : c.hot
              ? 'The lid vent stays open; steer with the bottom vents, fully open if it sits under 135 °C.'
              : 'Close the lid vent halfway once it holds there.'
        }`,
      },
      {
        at: '0:00',
        title: 'Ribs on',
        text: 'Over the water pan, probe in the thickest meat. Check the grate in 15 minutes.',
      },
      // In order: an unwrapped stall can start before the top-up.
      ...(c.wrap || t.stall >= 180 ? [...topUp, middleRow] : [middleRow, ...topUp]),
      {
        at: `${clock(t.from)}–${clock(t.to)}`,
        title: 'Probe for tender',
        text: `94–97 °C and no resistance.${c.single ? ' Probe every rib: they don’t all finish together.' : ''}`,
      },
      {
        at: '+30–60 min',
        title: 'Rest',
        text: c.wrap
          ? 'Wrapped up, then slice between the bones.'
          : 'Wrap in butcher paper or foil, then slice between the bones.',
      },
    ],
  };
}

const shortRibs: CookDef = {
  key: 'short-ribs',
  title: 'Cherry-smoked beef short ribs',
  summary:
    'Low and slow on the snake method. Cherry chunks smoke for the first few hours; the water pan keeps the heat steady.',
  finish: 'Serve',
  questions: (answers, fuel) => {
    // Each timing answer's note is the time on the grill it gives, with the other answers as they are.
    const timed = (q: Question): Question => ({
      ...q,
      options: q.options.map(o => {
        const [from, to] = ribsHours(ribsChoice({ ...answers, [q.key]: o.value }));
        return { ...o, note: `${from}–${to} h` };
      }),
    });
    // How many: whether it fits inside this snake, and whether the load adds time.
    const count = ribsCountQ(answers);
    const counted: Question = {
      ...count,
      options: count.options.map(o => {
        const c = ribsChoice({ ...answers, [count.key]: o.value });
        const fit = { clear: 'fits', foil: 'ends in foil', no: 'won’t fit' }[ribsLayoutOf(c, fuel).fit];
        return { ...o, note: c.heavy && fit !== 'won’t fit' ? `${fit}, +1 h` : fit };
      }),
    };
    return [
      timed(RIBS_RACK),
      timed(RIBS_CUT),
      counted,
      SEASON,
      RIBS_MUSTARD,
      timed(RIBS_HEAT),
      RIBS_BASE,
      timed(RIBS_WRAP),
    ];
  },
  build: (answers, fuel) => {
    const c = ribsChoice(answers);
    const t = ribsTimes(c);
    const grill = c.hot ? '135–150 °C' : '110–135 °C';
    const them = c.single ? 'the ribs' : 'the rack';
    const night = pick(SEASON, answers) === 'night';
    const mustard = pick(RIBS_MUSTARD, answers) === 'yes';
    const trim = `${
      c.plate
        ? 'Order a 3-bone rack of plate ribs (dino ribs, or full-length short ribs) from a butcher a few days ahead: 2–3 kg, a rib a person.'
        : 'A 4-bone chuck rack: what Australian packs labelled beef short ribs usually are. Shorter bones and less meat on top than plate ribs, so it often finishes sooner.'
    } Trim the hard fat and the silverskin off the top. Peel off loose extra membrane underneath, but leave one layer on.${
      c.single ? ' Cut between the bones into single ribs.' : ''
    }`;
    const salt = 'coarse cooking or kosher salt (half as much if it’s fine table salt)';
    const saltAndPepper = `${salt} and coarse cracked pepper, about equal parts or a little more salt: Weber AU uses 1½ tbsp salt to 1 tbsp pepper for two racks`;
    // The rub is whatever goes on the meat: salt and pepper, or just pepper on meat salted the night before.
    const bought = night
      ? 'Using a store-bought rub instead? Most are mostly salt and this meat is salted already, so dust it on lightly.'
      : 'Using a store-bought rub instead? Most are mostly salt, so use it in place of the salt, not on top of it.';
    const rubOn = night
      ? 'Then the rub, shaken over the meat side and edges and pressed on. The meat was salted overnight, so the rub is just coarse cracked pepper.'
      : `Then the rub, shaken over the meat side and edges and pressed on. The rub is ${saltAndPepper}.`;
    // Seasoned on the day, the rub goes on while the beads light and sits about an hour as the kettle settles.
    const season: Step | undefined =
      night && !mustard
        ? undefined
        : {
            title: mustard ? 'Mustard, then the rub' : 'Pat dry, then the rub',
            text: `While the ${fuel.beads} light, pat the meat dry with paper towel.${
              mustard
                ? ' Smear a thin coat of plain yellow mustard over the meat side and edges, thin enough to see the meat through.'
                : ''
            } ${rubOn}${
              mustard ? ' The mustard only holds the rub on: you won’t taste it once it’s cooked.' : ''
            } ${bought} No need to season the bone side; it sits while the kettle settles.`,
            change: {},
            prep: true,
            minutes: 10,
          };
    const prep: Step = night
      ? {
          title: mustard ? 'Trim and salt, then the fridge' : 'Trim and rub, then the fridge',
          text: `${trim} ${
            mustard
              ? `Salt the meat side and edges with ${salt}. The mustard and the rub go on tomorrow while the ${fuel.beads} light; with the salt on now, the rub will be just pepper.`
              : `Then the rub, over the meat side and edges and pressed on. The rub is ${saltAndPepper}. Using a store-bought rub instead? Most are mostly salt, so use it in place of the salt, not on top of it.`
          } Into the fridge uncovered overnight.`,
          change: {},
          prep: true,
          minutes: OVERNIGHT,
        }
      : {
          title: c.single ? 'Trim and cut the ribs' : 'Trim the rack',
          text: `${trim} Back in the fridge until it’s seasoned.`,
          change: {},
          prep: true,
          minutes: 15,
        };
    // The snake is sized to the cook: it has crept most of the way round by the time the ribs are done.
    const burnAt = (minutes: number): number => 0.12 + (0.66 * minutes) / t.to;
    const crept = (burn: number): string =>
      burn < 0.42 ? 'about a third of the way' : burn < 0.6 ? 'about half way' : 'about two-thirds of the way';
    const sweep = ribsSweep(c, fuel);
    const spread = ribsLayoutOf(c, fuel);
    // Up to four probes, each in a rib with an end whose handle sits clear of the beads.
    const probed = spread.pieces.filter(p => p.entry).slice(0, 4);
    const top = snakeTopOf(fuel, c);
    const lit = amountOf(fuel, 'snake');
    const light = snakeLighting(fuel);
    const { bead, beads } = fuel;
    const extent =
      sweep >= BIG_SNAKE ? 'four-fifths' : sweep >= 270 ? 'three-quarters' : sweep > 190 ? 'two-thirds' : 'half';
    // The big snake against Heat Beads' own: two wide, one on top, half way round.
    const beadsIn = snakeBeads({ big: fuel.big, snakeBase: c.wide ? 3 : 2, snakeTop: top, sweep });
    const heatBeadsOwn = snakeBeads({ big: fuel.big, snakeBase: 2, snakeTop: 1, sweep: 190 });
    const bigText = c.wide
      ? ` That’s about ${Math.round(beadsIn / 5) * 5} ${beads}: half as long again as Heat Beads’ own snake half way round, and a row wider, about ${
          Math.round((beadsIn / heatBeadsOwn) * 2) / 2
        } times the fuel. Heat Beads say the length sets how long it burns, so it has hours in hand. Leave the last fifth of the ring empty, about 20 cm between the tail and the head, so the fire can’t jump across.`
      : '';
    const hand = c.heavy ? `${c.wide ? fuel.headWide.split('–').pop() : fuel.head.split('–').pop()}` : undefined;
    const head = c.wide ? fuel.headWide : fuel.head;
    // Why three wide, in plain words: start big, throttle down.
    const whyWide = `Start big and throttle down: Heat Beads reckon each ${bead} across adds about 25 °C, so this snake has heat to spare, and you bring it down with the bottom vents. It’s far easier to choke a fire down than to build heat back up, which takes more lit ${beads} through the grate.`;
    const whyNarrow = ` Two wide suits a mild, still day; on a cold or windy one it can sit under ${
      c.hot ? '135' : '110'
    } °C at the grate with the vents wide open, and only more lit ${beads} will fix it.`;
    const layout =
      top === 0
        ? c.wide
          ? `Round the outside of the charcoal grate, about ${extent} of the way, lay three rows of Weber briquettes side by side, each leaning on the one before at about 45° so the fire runs along them: Weber’s own snake, one row wider. ${whyWide}`
          : `Round the outside of the charcoal grate, about ${extent} of the way, lay two rows of Weber briquettes side by side, each leaning on the one before at about 45° so the fire runs along them. That’s Weber’s own snake, with no row on top: their briquettes are bigger, and Weber gets 8–12 hours from it.${whyNarrow}`
        : c.wide
          ? `Round the outside of the charcoal grate, about ${extent} of the way, lay a row three ${beads} wide, then a row two wide on top, each ${bead} sitting in a dip between two below: a pyramid, three then two. ${whyWide} Stop the top rows 4 ${beads} short of the start: that bare head is where the lit ${beads} go.`
          : `Round the outside of the charcoal grate, about ${extent} of the way, lay a row two ${beads} wide, then ${
              top === 2
                ? `a second row two wide on top. Heat Beads reckon each extra ${bead} across adds about 25 °C, and a hotter snake burns faster, so it runs further round`
                : c.hot
                  ? `a single row on top, each ${bead} sitting in the dip between the two below: one more across than Weber’s own snake, which Heat Beads reckon adds about 25 °C. A hotter snake burns faster, so it runs further round`
                  : `a single row on top, each ${bead} sitting in the dip between the two below`
            }. Stop the top ${top === 2 ? 'rows' : 'row'} 4 ${beads} short of the start: that bare head is where the lit ${beads} go.${whyNarrow}`;
    const paper = 'unwaxed food-grade (pink) butcher paper (foil works if you can’t get it)';
    const done = `start checking once the probe reads about 90 °C. Most are tender at 94–97 °C; some need up to 99 °C. Go by feel: the probe slides in like soft butter in a few spots between the bones${
      c.single || c.count > 1 ? `, on every ${c.single ? 'rib' : 'rack'}, as they don’t all finish together` : ''
    }.${
      c.count > 1
        ? ` The ones nearest the fire get there first: take each off as it’s tender, wrap it and keep it in a dry esky while the rest finish.`
        : ''
    }`;
    const finish: Step[] = c.wrap
      ? [
          {
            title: t.wrap > t.topUp ? 'Wait for the bark, then wrap' : 'Wrap at the stall',
            text: `Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall. Once the bark is dark and set (about 74 °C, usually around ${hoursWords(t.wrap)} in), spritz any dry ends, then wrap ${them} tight in ${paper} and put ${c.single ? 'them' : 'it'} back bone side down, probe still in${
              spread.fit === 'foil' ? ', the same ends back on their foil trays' : ''
            }. Set means the rub stays put when you run a finger across it. ${wrapHow(c.single)}`,
            change: { wrapped: true, burn: burnAt(t.wrap) },
            diagram: { kind: 'ribWrap', single: c.single },
            ...(t.wrap > t.topUp ? { timer: { minutes: t.wrap - t.topUp, label: 'Check the bark' } } : {}),
            minutes: t.from - t.topUp,
            grill,
          },
          {
            title: 'Probe for tender',
            text: `From ${hoursWords(t.from)} in, ${done}`,
            change: { burn: 0.78 },
            minutes: t.to - t.from,
            grill,
            target: '94–97 °C',
          },
        ]
      : [
          {
            title: 'Ride the stall, probe for tender',
            text: `Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall, and it can last hours. Leave ${them} unwrapped and wait it out. From ${hoursWords(t.from)} in, ${done}`,
            change: { burn: 0.78 },
            minutes: t.to - t.topUp,
            grill,
            target: '94–97 °C',
          },
        ];
    return {
      order: [
        label(RIBS_RACK, c.plate ? 'plate' : 'chuck'),
        count(c),
        grill,
        c.wrap ? 'wrapped' : 'unwrapped',
        ...(c.wide ? ['3-wide snake'] : []),
      ].join(' · '),
      readouts: [
        { label: 'Off at', value: '94–97 °C', target: true },
        { label: 'On the grill', value: `${t.from / 60}–${t.to / 60} h` },
        { label: 'Grill', value: grill },
      ],
      stats: [
        { label: 'Fuel', value: `snake, ${c.wide ? 3 : 2} wide${top ? ` + ${top} on top` : ''}` },
        { label: 'Grill', value: `${grill} at the grate` },
        { label: 'Water pan', value: 'warm water, top up at 3–4 h' },
      ],
      steps: [
        prep,
        {
          title: 'Build the snake',
          text: `${fuel.snakeBag(sweep > 190)} ${layout}${bigText}`,
          change: { coals: 'snake', lit: false, snakeTop: top, snakeBase: c.wide ? 3 : 2, sweep },
          minutes: 10,
        },
        top === 0
          ? {
              title: 'Cherry chunks on the snake',
              text: 'Weber puts the wood at the front of the snake: 3–4 chunks on top of the two rows, each sitting in the groove between them so it can’t roll off. The first goes 4 briquettes from the end where the fire starts, just past where the lit ones will be heaped; space the rest along the next stretch with a gap of about 5 cm, so they don’t touch and catch one after another, giving smoke for the first few hours. No need to soak them.',
              change: { chunks: true },
              minutes: 3,
            }
          : {
              title: 'Cherry chunks on the top row',
              text: `3–4 chunks, sitting on the top of the snake: ${
                top === 2 ? 'flat across the two top rows' : 'on the single top row'
              }, each nestled in the dip between two ${beads} so it can’t roll off. The first goes just past the 4 bare ${beads} at the head, where the fire starts. Space the rest along the next stretch with a gap of about 5 cm, so they don’t touch and catch one after another, giving smoke for the first few hours. No need to soak them.`,
              change: { chunks: true },
              minutes: 3,
            },
        {
          title: lit.title,
          text: `A handful struggles to catch, so light about 15 and put only ${head} on the snake. ${light.where} ${light.wait} ${light.stuck}`,
          change: { chim: 'onLit', mid: true },
          timer: { minutes: fuel.wait, label: `Lighting ${beads}` },
          minutes: season ? snakeWait(fuel) - season.minutes : snakeWait(fuel),
        },
        ...(season ? [season] : []),
        {
          title: top === 0 ? 'Lit briquettes onto the end' : 'Lit beads onto the head',
          text: `${snakeHead(fuel, top, c.wide ? 3 : 2, hand)}${
            hand ? ` The top of the range: ${count(c)} of cold meat pull the heat down when they go on.` : ''
          }`,
          change: { chim: null, mid: false, burn: 0.07 },
          minutes: 2,
        },
        {
          title: 'Water pan in the middle',
          text: `${
            c.hot || c.wide
              ? 'Now the chimney’s out, your enamel tray on the charcoal grate in the middle, half filled with warm water: a full pan holds the heat down.'
              : 'Now the chimney’s out, your enamel tray on the charcoal grate in the middle, filled with warm water.'
          }${c.heavy ? ' It goes under the meat: with this many, put it where the middle of the load will sit.' : ''}`,
          change: { pan: 'water' },
          minutes: 3,
        },
        {
          title: c.wide ? 'Let it settle, then throttle down' : 'Let it settle',
          text: `Grate in, lid on, vents open, and clip a probe at grate level in the centre. Turn the lid vent over the centre, where the ribs will go. Give it up to an hour to settle at ${grill}, going by the grate probe, not the lid’s gauge: Weber warn it reads wrong over the coals, and it can sit well above the grate. ${
            c.wide
              ? `Then bring it down. As the grate nears ${c.hot ? '150' : '135'} °C, ${
                  c.hot ? 'leave the lid vent wide open and' : 'close the lid vent halfway, as Weber do, and'
                } move the bottom vents a little towards the smoke setting with the One-Touch handle: left, towards the wavy lines. The solid oval past smoke is shut, which puts the fire out. Wait 15 minutes before the next change: a kettle takes that long to settle. Keep the lid vent at least half open all cook so the smoke stays clean, and never shut either vent. Hot early is normal: the fresh head flares, then calms as the water warms. Still well over after two changes? Lift a lit ${bead} or two off the head into the ash bucket.`
              : c.hot
                ? 'Leave the lid vent wide open. If it sits under 135 °C, open the bottom vents fully; if it creeps past 150 °C, ease them towards the smoke setting.'
                : `Once it’s sitting in that range, close the lid vent halfway. Bottom vents open, or a little towards the smoke setting if it keeps creeping up. If it sits under 110 °C, leave the lid vent open too; if it still won’t come up, only more lit ${beads} will fix it.`
          }`,
          change: {
            grate: true,
            lid: 'on',
            burn: 0.1,
            ...(c.hot ? {} : { lv: 'half' as const }),
            ...(c.wide ? { vents: 'smoke' as const } : {}),
          },
          ...(c.wide
            ? { diagram: { kind: 'ribVents' as const, lid: c.hot ? ('open' as const) : ('half' as const) } }
            : {}),
          timer: { minutes: 60, label: 'Settling' },
          minutes: 60,
          grill,
        },
        {
          title: 'Ribs on',
          text: ribsOnText(c, spread),
          change: { food: c.single ? 'ribsCut' : 'ribs', ribs: spread.pieces, burn: burnAt(0) },
          ...(spread.fit === 'foil' ? { diagram: { kind: 'ribFoil' as const, paper: c.wrap } } : {}),
          minutes: 5,
          grill,
        },
        {
          title: 'Probes in',
          text: `A wireless probe in ${
            c.single
              ? 'each rib, or as many as you have probes for: the biggest first, then one nearest the snake, as those finish first'
              : c.count > 1
                ? 'each rack'
                : 'the rack'
          }. In from the end away from the beads, so its handle sits over the pan or the gap, level and half way up the meat. Push it in until the engraved line on the probe is inside the meat, with the tip in the middle of the thickest part, off the bone and clear of seams of fat${
            spread.fit === 'foil' ? ', and not through the foil' : ''
          }. Never leave a handle over the beads.${
            spread.pieces.some(p => !p.entry)
              ? ' A rib with beads by both ends has no clear end to probe from: probe its neighbour.'
              : ''
          } Sit the base beside the kettle, not on it. Lid on, and check the grate in 10 minutes: ${
            c.wide
              ? 'too hot, close the bottom vents a little more; too cool, open them a little. One change, then wait 15 minutes'
              : 'small vent changes, then wait'
          }.${
            c.heavy
              ? ' This much cold meat pulls the grate down for a while: give it 20 minutes before you chase it with the vents.'
              : ''
          }`,
          change: { ribs: spread.pieces.map(p => (probed.includes(p) ? { ...p, probe: true } : p)) },
          diagram: { kind: 'ribProbe', single: c.single, foil: spread.fit === 'foil' },
          timer: { minutes: 10, label: 'Vent check' },
          minutes: 10,
          grill,
        },
        {
          title: 'Hands off, then top up',
          text: `Lid shut for the first ${hoursWords(t.topUp)}. Then a quick lift: top up the pan with warm water, spritz any dry ends with water or beef stock, and turn the grate a little so the same end isn’t always nearest the fire. The fire has crept ${crept(burnAt(t.topUp))} along the snake. If it’s past half way along, lift a hinged side of the grate and add unlit ${beads} to the end.`,
          change: { burn: burnAt(t.topUp) },
          timer: { minutes: t.topUp - 15, label: 'Top up the water' },
          minutes: t.topUp - 15,
          grill,
        },
        ...finish,
        {
          title: 'Rest, then shut down',
          text: `${
            c.wrap ? 'Rest them wrapped' : 'Wrap them in butcher paper or foil now and rest them'
          } for 30–60 minutes, then slice between the bones. Finished early? Wrapped in towels in a dry esky they hold 2–4 hours; check they stay at 60 °C or above. Once they drop below 60 °C, eat them within 2 hours or get them in the fridge. Close every vent; leftover beads are good for next time.`,
          change: { ...SHUT, burn: 0.84 },
          timer: { minutes: 45, label: 'Rest' },
          minutes: 60,
        },
      ],
    };
  },
};

/* ---------- Steak ---------- */

const steak: CookDef = {
  key: 'steak',
  title: 'Steak',
  summary: 'Two-zone, hot and fast. Tell it how thick and how you like it; it works out the rest.',
  finish: 'Eat',
  questions: STEAK_QUESTIONS,
  build: steakCook,
};

/* ---------- Lamb chops ---------- */

const lambChops: CookDef = {
  key: 'lamb-chops',
  title: 'Lamb chops',
  summary: 'Two-zone, hot and quick, with the empty side for when the fat flares. Pick the chop; it times the rest.',
  finish: 'Eat',
  questions: LAMB_QUESTIONS,
  build: lambCook,
};

/* ---------- Chicken ---------- */

const chicken: CookDef = {
  key: 'chicken',
  title: 'Chicken',
  summary:
    'Whole, spatchcocked or in pieces; plain, marinated or crumbed. Pick the cut and it sets the fire, the times and when it comes off.',
  finish: 'Eat',
  questions: CHICKEN_QUESTIONS,
  build: chickenCook,
};

/* ---------- Pork ---------- */

const pork: CookDef = {
  key: 'pork',
  title: 'Pork',
  summary:
    'Chops, steaks and fillet grilled two-zone; belly strips, belly bites low and slow, or a roast with crackling. Pick the cut and it sets the fire.',
  finish: 'Eat',
  questions: PORK_QUESTIONS,
  build: porkCook,
};

/* ---------- Ham ---------- */

const ham: CookDef = {
  key: 'ham',
  title: 'Leg ham',
  summary:
    'A bought ham is already cooked and smoked, so this is a reheat and a finish. The skin won’t crackle on the ham: peel it off, score and glaze the fat for the crust, and crisp the rind in pieces on the side.',
  finish: 'Eat',
  questions: HAM_QUESTIONS,
  build: hamCook,
};

/* ---------- Corn ---------- */

const corn: CookDef = {
  key: 'corn',
  title: 'Corn on the cob',
  summary: 'Medium coals on one half. Husk off for char, or in the husk to steam it; butter goes on after.',
  finish: 'Eat',
  questions: CORN_QUESTIONS,
  build: cornCook,
};

export const COOKS: Record<CookKey, CookDef> = {
  light,
  steak,
  'lamb-chops': lambChops,
  chicken,
  pork,
  ham,
  'short-ribs': shortRibs,
  corn,
};

export const COOK_KEYS = Object.keys(COOKS) as CookKey[];

/** The answers a cook settles on: each question's answer, or its initial one. */
export function settle(key: CookKey, answers: Answers, fuel: FuelKey = DEFAULT_FUEL): Answers {
  const out: Record<string, string> = {};
  // Questions can depend on earlier answers, so settle them in order.
  for (const q of COOKS[key].questions(answers, FUELS[fuel])) out[q.key] = pick(q, answers);
  for (const q of COOKS[key].questions(out, FUELS[fuel])) out[q.key] = pick(q, { ...answers, ...out });
  return out;
}

/** A cook, tailored to the answers and written for the fuel. */
export function cookFor(key: CookKey, answers: Answers = {}, fuel: FuelKey = DEFAULT_FUEL): Cook {
  const def = COOKS[key];
  return {
    key,
    title: def.title,
    summary: def.summary,
    finish: def.finish,
    fuel,
    ...def.build(settle(key, answers, fuel), FUELS[fuel]),
  };
}

/** The kettle at each step of a cook, its coals drawn as its fuel's. */
export function cookStates(cook: Cook): KettleState[] {
  return accumulate(
    cook.steps.map(step => step.change),
    { ...BASE, big: FUELS[cook.fuel].big }
  );
}

/** The step that lights the fire: the first one that isn't prep. */
export function fireStep(cook: Cook): number {
  return Math.max(
    0,
    cook.steps.findIndex(step => !step.prep)
  );
}

/**
 * For a prep step, how far ahead of the food going on it is: "on the grill in
 * about 14 h". Long leads round to the hour, short ones to 5 minutes.
 */
export function prepLead(cook: Cook, index: number): string | undefined {
  if (!cook.steps[index]?.prep) return undefined;
  const on = cook.steps.findIndex((step, i) => i > index && step.change.food);
  if (on < 0) return undefined;
  const lead = cook.steps.slice(index, on).reduce((sum, step) => sum + step.minutes, 0);
  return lead > 180
    ? `on the grill in about ${duration(Math.round(lead / 60) * 60)}`
    : `on the grill in ${duration(Math.round(lead / 5) * 5)}`;
}

/** What a step is, for the glyph beside it on the run sheet. */
export type StepMark =
  | 'prep'
  | 'kettle'
  | 'chimney'
  | 'coals'
  | 'wood'
  | 'pan'
  | 'lid'
  | 'fire'
  | 'food'
  | 'wait'
  | 'wrap'
  | 'probe'
  | 'shut';

/**
 * Each step's mark, from what it does to the kettle: the first match of prep,
 * shutting down, wrapping, food going on, probing, firelighters, the chimney,
 * coals, wood, a pan, the lid, the fire catching, then a timer to wait on.
 */
export function stepMarks(cook: Cook): StepMark[] {
  const states = cookStates(cook);
  return cook.steps.map((step, i): StepMark => {
    const c = step.change;
    const before = states[i - 1];
    if (step.prep) return 'prep';
    if (c.vents === 'closed') return 'shut';
    if (c.wrapped) return 'wrap';
    if (c.food && !before?.food) return 'food';
    if (step.target) return 'probe';
    if (c.cubes) return 'fire';
    if (c.chim) return 'chimney';
    if (c.coals) return 'coals';
    if (c.chunks) return 'wood';
    if (c.pan) return 'pan';
    if (c.lid === 'on') return 'lid';
    if ((c.burn !== undefined && !before?.burn) || c.food === null) return 'fire';
    return step.timer ? 'wait' : 'kettle';
  });
}

/** Minutes from lighting up to eating. */
export function totalMinutes(cook: Cook): number {
  return cook.steps.reduce((sum, step) => sum + step.minutes, 0);
}

/** The localStorage key for where a cook's stepper was left. */
export const stepKey = (cook: CookKey): string => `bbq:step:${cook}`;
/** The localStorage key for a cook's answers, when it's for and whether it's on. */
export const sessionKey = (cook: CookKey): string => `bbq:cook:${cook}`;
