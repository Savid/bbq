import { cornCook, CORN_QUESTIONS } from './corn';
import {
  amountOf,
  DEFAULT_FUEL,
  firelighters,
  FUELS,
  lightStep,
  readyWhen,
  snakeLighting,
  snakeWait,
  type Fuel,
  type FuelKey,
} from './fuel';
import { accumulate, BASE, type KettleState } from './kettle';
import { lambCook, LAMB_QUESTIONS } from './lamb';
import { duration } from './planner';
import { steakCook, STEAK_QUESTIONS } from './steak';

export type CookKey = 'light' | 'steak' | 'lamb-chops' | 'wings' | 'chicken' | 'short-ribs' | 'corn';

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
  /** Draw the options as a picture: steak cross-sections, slabs to scale, where the coals go, or each lamb chop. */
  look?: 'doneness' | 'thickness' | 'fire' | 'chop';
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
  | 'wrap'
  | 'probe'
  | 'bird'
  | 'marinade'
  | 'sear'
  | 'beads'
  | 'husk'
  | 'zone'
  | 'soak'
  | 'butter';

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
const POUR: Record<Exclude<Purpose, 'snake'>, { pour: string; coals: KettleState['coals'] }> = {
  direct: {
    pour: 'Tip the coals straight onto one half of the charcoal grate and spread them out. The empty half is the cool zone.',
    coals: 'bank',
  },
  one: { pour: 'Tip the coals into one Char-Basket and push it against the wall.', coals: 'b1' },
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
    const { pour, coals } = purpose === 'snake' ? POUR.direct : (POUR[purpose] ?? POUR.direct);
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
          text: snake
            ? `Gloves on. Tongs, not a pour: put ${fuel.head} lit ${fuel.beads} on the head of the snake, touching the unlit ones. The rest go in your lidded metal ash bucket, and the chimney onto a paver to cool.`
            : `Gloves on, both hands. ${pour}`,
          change: snake
            ? { chim: null, mid: false, cubes: 0, coals: 'snake', burn: 0.07 }
            : { chim: 'pour', coals, cubes: 0 },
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

/* ---------- Wings ---------- */

const WINGS_DONE: Question = {
  key: 'done',
  label: 'How do you like them?',
  art: 'probe',
  options: [
    { value: 'tender', label: 'Tender', note: '77–80 °C' },
    { value: 'safe', label: 'Just done', note: '75 °C' },
  ],
};

const wings: CookDef = {
  key: 'wings',
  title: 'Chicken wings',
  summary: 'One basket of hot coals, wings on the other side over a drip tray, then a quick crisp over the fire.',
  finish: 'Eat',
  questions: () => [WINGS_DONE, SEASON],
  build: (answers, fuel) => {
    const tender = pick(WINGS_DONE, answers) === 'tender';
    const night = pick(SEASON, answers) === 'night';
    const off = tender ? '77–80 °C' : '75 °C';
    const toss =
      'Pat the wings very dry, then toss with salt, spices and about 1 tsp aluminium-free baking powder (not bicarb) per 500 g.';
    return {
      order: `${tender ? 'Tender, 77–80 °C' : 'Just done, 75 °C'}${night ? ' · seasoned overnight' : ''}`,
      readouts: [
        { label: 'Off at', value: off, target: true },
        { label: 'On the grill', value: '40–50 min' },
        { label: 'Grill', value: '190–220 °C' },
      ],
      stats: [
        { label: 'Fuel', value: amountOf(fuel, 'basket').short },
        { label: 'Grill', value: 'about 190–220 °C' },
        { label: 'Drip tray', value: 'yes, empty foil tray' },
      ],
      steps: [
        night
          ? {
              title: 'Season, then the fridge overnight',
              text: `${toss} Spread them out and into the fridge uncovered overnight: the skin dries and crisps better.`,
              change: {},
              prep: true,
              minutes: OVERNIGHT,
            }
          : {
              title: 'Dry and season the wings',
              text: toss,
              change: {},
              prep: true,
              minutes: 10,
            },
        lightStep(fuel, 'basket'),
        {
          title: 'One basket, one drip tray',
          text: 'Pour into one Char-Basket against the wall. An empty foil tray on the other side catches the fat: fewer flare-ups, cleaner kettle.',
          change: { chim: null, coals: 'b1', pan: 'dripR' },
          minutes: 3,
        },
        {
          title: 'Grate on, lid on, preheat',
          text: 'A hinged side of the grate over the basket, so you can add coals later. 5–10 minutes, both vents open, lid vent over the empty side.',
          change: { grate: true, lid: 'on' },
          timer: { minutes: 5, label: 'Preheat' },
          minutes: 10,
          grill: '190–220 °C',
        },
        {
          title: 'Wings on the cool side',
          text: 'One layer over the drip tray, thick ends toward the coals. Lid on for 20 minutes. No peeking.',
          change: { food: 'wingsR' },
          timer: { minutes: 20, label: 'Wings, first side' },
          minutes: 20,
          grill: '190–220 °C',
        },
        {
          title: 'Flip, then 20 more minutes',
          text: 'Turn every wing over. Hot is good here: the skin needs about 190–220 °C to render and crisp.',
          change: {},
          timer: { minutes: 20, label: 'Wings, second side' },
          minutes: 22,
          grill: '190–220 °C',
        },
        {
          title: 'Crisp over the coals',
          text: 'About 5 minutes over the fire, turning often, until the skin blisters. They flare, so stay right there.',
          change: { food: 'wingsL' },
          timer: { minutes: 5, label: 'Crisp' },
          minutes: 7,
          target: off,
        },
        {
          title: 'Check, sauce, shut down',
          text: tender
            ? 'Probe the thickest wing: 77–80 °C is where the joints go tender. 75 °C is the Australian food-safety number, so anything past it is safe. Toss in sauce off the grill, then close every vent.'
            : 'Probe the thickest wing: 75 °C is the Australian food-safety number. Wings get more tender up to about 77–80 °C, if you can wait. Toss in sauce off the grill, then close every vent.',
          change: SHUT,
          minutes: 5,
          target: off,
        },
      ],
    };
  },
};

/* ---------- Whole chicken ---------- */

const CHICKEN_SIZE: Question = {
  key: 'size',
  label: 'How big is the bird?',
  art: 'bird',
  options: [
    { value: 'small', label: '1.8–2 kg', note: 'about 1–1½ h' },
    { value: 'large', label: '2–2.5 kg', note: '1¼–1½ h' },
  ],
};

const chicken: CookDef = {
  key: 'chicken',
  title: 'Whole roast chicken',
  summary:
    'Weber’s classic indirect setup: a basket of coals each side, a drip tray in the middle, the chicken over the tray.',
  finish: 'Carve',
  questions: () => [CHICKEN_SIZE, SEASON],
  build: (answers, fuel) => {
    const large = pick(CHICKEN_SIZE, answers) === 'large';
    const night = pick(SEASON, answers) === 'night';
    const first = large ? 75 : 60;
    const prep: Step[] = night
      ? [
          {
            title: 'Dry and salt, then the fridge overnight',
            text: 'Pat the chicken dry inside and out and salt it all over. Into the fridge uncovered overnight: the skin dries and crisps better.',
            change: {},
            prep: true,
            minutes: OVERNIGHT,
          },
          {
            title: 'Oil and pepper',
            text: 'Out of the fridge: rub it with oil and pepper. It’s salted already.',
            change: {},
            prep: true,
            minutes: 5,
          },
        ]
      : [
          {
            title: 'Dry and season the chicken',
            text: 'Pat the chicken dry inside and out, then rub with oil, salt and pepper.',
            change: {},
            prep: true,
            minutes: 10,
          },
        ];
    return {
      order: `${large ? '2–2.5 kg bird' : '1.8–2 kg bird'}${night ? ' · salted overnight' : ''}`,
      readouts: [
        { label: 'Off at', value: '75 °C', target: true },
        { label: 'On the grill', value: large ? '1¼–1½ h' : 'about 1–1½ h' },
        { label: 'Grill', value: '190–230 °C' },
      ],
      stats: [
        { label: 'Fuel', value: amountOf(fuel, 'baskets').short },
        { label: 'Grill', value: 'indirect medium, 190–230 °C' },
        { label: 'Drip tray', value: 'yes, between the baskets' },
      ],
      steps: [
        ...prep,
        { ...lightStep(fuel, 'baskets'), minutes: fuel.wait + 3 },
        {
          title: 'A basket each side, tray between',
          text: 'Pour into both Char-Baskets and push them against the wall on opposite sides. A foil drip tray goes on the charcoal grate in the middle.',
          change: { chim: null, coals: 'b2', pan: 'dripC' },
          minutes: 5,
        },
        {
          title: 'Grate on, lid on, preheat',
          text: 'Grate handles over the baskets, so the hinged sides sit above the coals. Lid on with the vent centred over the middle, not over a basket. 5–10 minutes, then brush.',
          change: { grate: true, lid: 'on', vent: 'c' },
          timer: { minutes: 5, label: 'Preheat' },
          minutes: 10,
          grill: '190–230 °C',
        },
        {
          title: 'Chicken in the middle',
          text: `Breast up, straight over the drip tray. Lid on, and leave it alone for the first ${large ? '1¼ hours' : 'hour'}.`,
          change: { food: 'chicken' },
          timer: { minutes: first, label: 'First probe check' },
          minutes: first,
          grill: '190–230 °C',
        },
        {
          title: `Check at ${large ? '1¼ hours' : '1 hour'}`,
          text: 'Probe the thickest part of the thigh, away from the bone. Under 75 °C? Lid back on and check every 10 minutes.',
          change: {},
          timer: { minutes: 10, label: 'Check again' },
          minutes: large ? 15 : 20,
          target: '75 °C',
        },
        {
          title: 'Rest, then carve',
          text: '10–15 minutes loosely covered; it climbs a few degrees. Close every vent to put the fire out. The drippings in the tray make the gravy.',
          change: SHUT,
          timer: { minutes: 15, label: 'Rest' },
          minutes: 15,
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

interface RibsChoice {
  plate: boolean;
  single: boolean;
  hot: boolean;
  wrap: boolean;
}

const ribsChoice = (answers: Answers): RibsChoice => ({
  plate: pick(RIBS_RACK, answers) === 'plate',
  single: pick(RIBS_CUT, answers) === 'single',
  hot: pick(RIBS_HEAT, answers) === 'hot',
  wrap: pick(RIBS_WRAP, answers) === 'paper',
});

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
  return [from - off, to - off];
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

/** Rows on top of the snake's base, for this fuel and heat. */
const snakeTopOf = (fuel: Fuel, c: RibsChoice): 0 | 1 | 2 => (c.hot ? fuel.snakeTop.hot : fuel.snakeTop.low);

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
        text: `${fuel.head} lit ${fuel.beads} on the ${snakeTopOf(fuel, c) ? 'head' : 'end'} of the snake, water pan in, grate and lid on. Up to an hour to settle at ${grill}. ${
          c.hot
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
  questions: answers => {
    // Each timing answer's note is the time on the grill it gives, with the other answers as they are.
    const timed = (q: Question): Question => ({
      ...q,
      options: q.options.map(o => {
        const [from, to] = ribsHours(ribsChoice({ ...answers, [q.key]: o.value }));
        return { ...o, note: `${from}–${to} h` };
      }),
    });
    return [timed(RIBS_RACK), timed(RIBS_CUT), SEASON, RIBS_MUSTARD, timed(RIBS_HEAT), timed(RIBS_WRAP)];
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
    const rub = mustard
      ? `then smear a thin coat of plain yellow mustard over the meat side and edges, thin enough to see the meat through. ${
          night ? 'Then the pepper, pressed on: it’s salted already.' : `Shake on ${saltAndPepper}. Press it on.`
        } The mustard only holds the rub on: you won’t taste it once it’s cooked.`
      : `then coat the meat side and edges with ${saltAndPepper}.`;
    // Seasoned on the day, the rub goes on while the beads light and sits about an hour as the kettle settles.
    const season: Step | undefined =
      night && !mustard
        ? undefined
        : {
            title: mustard ? (night ? 'Mustard, then the pepper' : 'Mustard, then the rub') : 'Salt and pepper',
            text: `While the ${fuel.beads} light, pat the meat dry with paper towel, ${rub} No need to season the bone side; it sits while the kettle settles.`,
            change: {},
            prep: true,
            minutes: 10,
          };
    const prep: Step = night
      ? {
          title: mustard ? 'Trim and salt, then the fridge' : 'Trim and season, then the fridge',
          text: `${trim} ${
            mustard
              ? `Salt the meat side and edges with ${salt}: the mustard and pepper go on tomorrow, just before it cooks.`
              : `Coat the meat side and edges with ${saltAndPepper}.`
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
    // A low snake for 9 hours or more runs two-thirds round: half way gives Heat Beads 6–10 hours.
    // Weber gets 8–12 hours from its own snake half way round, so it never needs to run further at 110–135 °C.
    const sweep = c.hot ? 270 : !fuel.byCount && t.to >= 9 * 60 ? 240 : 190;
    const top = snakeTopOf(fuel, c);
    const lit = amountOf(fuel, 'snake');
    const light = snakeLighting(fuel);
    const { bead, beads } = fuel;
    const extent = c.hot ? 'three-quarters' : sweep > 190 ? 'two-thirds' : 'half';
    const layout =
      top === 0
        ? `Round the outside of the charcoal grate, about ${extent} of the way, lay two rows of Weber briquettes side by side, each leaning on the one before at about 45° so the fire runs along them. That’s Weber’s own snake, with no row on top: their briquettes are bigger, and Weber gets 8–12 hours from it.`
        : `Round the outside of the charcoal grate, about ${extent} of the way, lay a row two ${beads} wide, then ${
            top === 2
              ? `a second row two wide on top. Heat Beads reckon each extra ${bead} across adds about 25 °C, and a hotter snake burns faster, so it runs further round`
              : c.hot
                ? `a single row on top, each ${bead} sitting in the dip between the two below: one more across than Weber’s own snake, which Heat Beads reckon adds about 25 °C. A hotter snake burns faster, so it runs further round`
                : `a single row on top, each ${bead} sitting in the dip between the two below`
          }. Stop the top ${top === 2 ? 'rows' : 'row'} 4 ${beads} short of the start: that bare head is where the lit ${beads} go.`;
    const paper = 'unwaxed food-grade (pink) butcher paper (foil works if you can’t get it)';
    const done = `start checking once the probe reads about 90 °C. Most are tender at 94–97 °C; some need up to 99 °C. Go by feel: the probe slides in like soft butter in a few spots between the bones${
      c.single ? ', on every rib, as they don’t all finish together' : ''
    }.`;
    const finish: Step[] = c.wrap
      ? [
          {
            title: t.wrap > t.topUp ? 'Wait for the bark, then wrap' : 'Wrap at the stall',
            text: `Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall. Once the bark is dark and set (about 74 °C, usually around ${hoursWords(t.wrap)} in), spritz any dry ends, then wrap ${them} tight in ${paper} and put ${c.single ? 'them' : 'it'} back bone side down, probe still in. Set means the rub stays put when you run a finger across it.`,
            change: { wrapped: true, burn: burnAt(t.wrap) },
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
        c.single ? 'single ribs' : 'whole rack',
        grill,
        c.wrap ? 'wrapped' : 'unwrapped',
      ].join(' · '),
      readouts: [
        { label: 'Off at', value: '94–97 °C', target: true },
        { label: 'On the grill', value: `${t.from / 60}–${t.to / 60} h` },
        { label: 'Grill', value: grill },
      ],
      stats: [
        { label: 'Fuel', value: `snake, 2 wide${top ? ` + ${top} on top` : ''}` },
        { label: 'Grill', value: `${grill} at the grate` },
        { label: 'Water pan', value: 'warm water, top up at 3–4 h' },
      ],
      steps: [
        prep,
        {
          title: 'Build the snake',
          text: `${fuel.snakeBag(sweep > 190)} ${layout}`,
          change: { coals: 'snake', lit: false, snakeTop: top, sweep },
          minutes: 10,
        },
        top === 0
          ? {
              title: 'Cherry chunks on the snake',
              text: 'Weber puts the wood at the front of the snake: 3–4 chunks on top of the two rows, each sitting in the groove between them so it can’t roll off. The first goes a briquette or two from the end where the fire starts; space the rest along the next stretch with a gap of about 5 cm, so they don’t touch and catch one after another, giving smoke for the first few hours. No need to soak them.',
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
          text: `A handful struggles to catch, so light about 15 and put only ${fuel.head} on the snake. ${light.where} ${light.wait} ${light.stuck}`,
          change: { chim: 'onLit', mid: true },
          timer: { minutes: fuel.wait, label: `Lighting ${beads}` },
          minutes: season ? snakeWait(fuel) - season.minutes : snakeWait(fuel),
        },
        ...(season ? [season] : []),
        {
          title: top === 0 ? 'Lit briquettes onto the end' : 'Lit beads onto the head',
          text: `Tongs and gloves. Put ${fuel.head} of them ${
            top === 0 ? 'against one end of the snake' : 'at the end of the snake with no top row'
          }, so some lit ${beads} touch the unlit ones. The rest go in your lidded metal ash bucket, and the chimney onto a paver to cool.`,
          change: { chim: null, mid: false, burn: 0.07 },
          minutes: 2,
        },
        {
          title: 'Water pan in the middle',
          text: c.hot
            ? 'Now the chimney’s out, your enamel tray on the charcoal grate in the middle, half filled with warm water: a full pan holds the heat down.'
            : 'Now the chimney’s out, your enamel tray on the charcoal grate in the middle, filled with warm water.',
          change: { pan: 'water' },
          minutes: 3,
        },
        {
          title: 'Let it settle',
          text: `Grate in, lid on, vents open, and clip a probe at grate level in the centre. Turn the lid vent over the centre, where the ribs will go. Give it up to an hour to settle at ${grill}. ${
            c.hot
              ? 'Leave the lid vent wide open. If it sits under 135 °C, open the bottom vents fully; if it creeps past 150 °C, ease them towards the smoke setting.'
              : 'Once it’s sitting in that range, close the lid vent halfway. Bottom vents open, or on the smoke setting if it keeps creeping up.'
          }`,
          change: { grate: true, lid: 'on', burn: 0.1, ...(c.hot ? {} : { lv: 'half' as const }) },
          timer: { minutes: 60, label: 'Settling' },
          minutes: 60,
          grill,
        },
        {
          title: 'Ribs on',
          text: `${
            c.single
              ? 'Bone side down in the centre over the water, a finger’s width apart so the bark forms all round'
              : 'Bone side down in the centre over the water'
          }. Shield any end that hangs over the snake with foil. Push a meat probe in from the side into the thickest meat of ${
            c.single ? 'the biggest rib' : 'the middle rib'
          }, not touching bone or a seam of fat. Check the grate in 15 minutes: small vent changes, then wait.`,
          change: { food: c.single ? 'ribsCut' : 'ribs', burn: burnAt(0) },
          timer: { minutes: 15, label: 'Vent check' },
          minutes: 15,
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
  wings,
  chicken,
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
