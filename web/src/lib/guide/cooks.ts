import { cornCook, CORN_QUESTIONS } from './corn';
import { accumulate, type KettleState } from './kettle';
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
}

/** The parts of a cook that come from its answers. */
export type Tailored = Omit<Cook, 'key' | 'title' | 'summary' | 'finish'>;

interface CookDef {
  key: CookKey;
  title: string;
  summary: string;
  finish: string;
  /** The questions, which can depend on earlier answers. */
  questions: (answers: Answers) => readonly Question[];
  build: (answers: Answers) => Tailored;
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

const LIGHT_FOR: Question = {
  key: 'for',
  label: 'What’s it for?',
  look: 'fire',
  options: [
    { value: 'direct', label: 'Steak', note: 'full chimney' },
    { value: 'one', label: 'Wings', note: 'one basket' },
    { value: 'two', label: 'Chicken', note: 'two baskets' },
    { value: 'snake', label: 'Short ribs', note: 'about 6 beads' },
  ],
};

const LIGHT_BEADS: Question = {
  key: 'beads',
  label: 'Which Heat Beads?',
  art: 'beads',
  options: [
    { value: 'classic', label: 'Classic', note: 'red bag, 25–30 min' },
    { value: 'competition', label: 'Competition', note: 'black bag, about 40 min' },
  ],
};

interface Fill {
  amount: string;
  pour: string;
  coals: KettleState['coals'];
}

const FILL: Record<'direct' | 'one' | 'two' | 'snake', Fill> = {
  direct: {
    amount:
      'Fill it to the top: about 3 kg of Heat Beads, their amount for a hot direct fire (with Weber briquettes, 45–50).',
    pour: 'Tip the coals straight onto one half of the charcoal grate and spread them out. The empty half is the cool zone.',
    coals: 'bank',
  },
  one: {
    amount: 'Enough to heap one Char-Basket, Heat Beads’ load for high indirect heat (with Weber briquettes, 22–24).',
    pour: 'Tip the coals into one Char-Basket and push it against the wall.',
    coals: 'b1',
  },
  two: {
    amount:
      'Enough to fill both Char-Baskets level, about 3 kg of Heat Beads for medium indirect heat (with Weber briquettes, 18–20 a basket).',
    pour: 'Tip the coals into both Char-Baskets and push them against the wall on opposite sides.',
    coals: 'b2',
  },
  snake: {
    amount: 'Only about 6 Heat Beads to start a snake (Weber lights 8–10). The short ribs page builds the snake.',
    pour: 'Tongs, not a pour: put the lit beads on the head of the snake, touching the unlit ones.',
    coals: 'snake',
  },
};

const light: CookDef = {
  key: 'light',
  title: 'Light the chimney',
  summary: 'Firelighters on the charcoal grate, chimney over the top. No lighter fluid.',
  finish: 'Ready to cook',
  questions: () => [LIGHT_FOR, LIGHT_BEADS],
  build: answers => {
    const purpose = pick(LIGHT_FOR, answers);
    const beads = pick(LIGHT_BEADS, answers);
    const fill: Fill = purpose in FILL ? FILL[purpose as keyof typeof FILL] : FILL.direct;
    const wait = beads === 'competition' ? 40 : 30;
    const snake = purpose === 'snake';
    return {
      order: `${label(LIGHT_FOR, purpose)} · ${label(LIGHT_BEADS, beads)}`,
      readouts: [
        { label: 'Wait', value: beads === 'competition' ? 'about 40 min' : '25–30 min' },
        { label: 'Chimney', value: LIGHT_FOR.options.find(o => o.value === purpose)?.note ?? '' },
      ],
      stats: [
        { label: 'Firelighters', value: snake ? '1 cube' : '2–3 cubes' },
        { label: 'Ready when', value: snake ? 'ashed over' : 'top beads grey' },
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
          text: `Stand it on a paver beside the kettle. ${fill.amount}`,
          change: { chim: 'ground' },
          minutes: 2,
        },
        {
          title: 'Light the firelighters',
          text: snake
            ? 'One cube in the chimney’s base, on the paver. Light it with a long match.'
            : 'Two or three cubes in the V of the charcoal grate, on the side where the fire will go. Light them with a long match.',
          change: snake ? {} : { cubes: true },
          minutes: 1,
        },
        {
          title: snake ? 'Light the chimney on the paver' : 'Sit the chimney over them',
          text: snake
            ? 'Gloves on. Stand the chimney over the burning cube, on the paver, away from anything that burns.'
            : 'Gloves on. Lift the full chimney by its handle and stand it straight down over the burning cubes.',
          change: { chim: snake ? 'groundLit' : 'on' },
          minutes: 1,
        },
        {
          title: 'Wait for grey',
          text: `${beads === 'competition' ? 'Heat Beads Competition take about 40 minutes' : 'Heat Beads Classic take about 25–30 minutes'}. Ready when flames lick out the top and the top briquettes are mostly coated in grey ash${snake ? '; for a snake, completely ashed over' : ''}.`,
          change: snake ? {} : { chim: 'onLit' },
          timer: { minutes: wait, label: 'Chimney' },
          minutes: wait,
        },
        {
          title: snake ? 'Lit beads onto the snake' : 'Pour where the fire belongs',
          text: `Gloves on${snake ? '' : ', both hands'}. ${fill.pour}`,
          change: snake
            ? { chim: null, coals: 'snake', burn: 0.07 }
            : { chim: 'pour', coals: fill.coals, cubes: false },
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
  build: answers => {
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
        { label: 'Fuel', value: 'one Char-Basket, heaped' },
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
        {
          title: 'Light one basket’s worth',
          text: 'Enough Heat Beads to heap one Char-Basket, Heat Beads’ load for high indirect heat; with Weber briquettes, 22–24. About 25–30 minutes until mostly grey.',
          change: { chim: 'onLit', cubes: false },
          timer: { minutes: 30, label: 'Chimney' },
          minutes: 30,
        },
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
  build: answers => {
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
        { label: 'Fuel', value: 'both Char-Baskets, level full' },
        { label: 'Grill', value: 'indirect medium, 190–230 °C' },
        { label: 'Drip tray', value: 'yes, between the baskets' },
      ],
      steps: [
        ...prep,
        {
          title: 'Light two baskets’ worth',
          text: 'Enough to fill both Char-Baskets level, about 3 kg of Heat Beads for medium indirect heat; with Weber briquettes, 18–20 per basket. 25–30 minutes until mostly grey.',
          change: { chim: 'onLit', cubes: false },
          timer: { minutes: 30, label: 'Chimney' },
          minutes: 33,
        },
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

/** How the short ribs' day runs for these answers: the phases from ribs on, then a departure board. */
export function ribsDay(answers: Answers): {
  hours: number;
  phases: readonly RibsPhase[];
  summary: string;
  rows: readonly { at: string; title: string; text: string }[];
} {
  const c = ribsChoice(answers);
  const t = ribsTimes(c);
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
        at: '−1:40',
        title: 'Light about 6 beads',
        text: 'Chimney with one firelighter, on a paver beside the kettle. About 40 minutes for Competition.',
      },
      {
        at: '−1:00',
        title: 'Fire on, settle',
        text: `Lit beads on the head of the snake, grate and lid on. Up to an hour to settle at ${grill}. ${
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
  build: answers => {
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
            text: `While the beads light, pat the meat dry with paper towel, ${rub} No need to season the bone side; it sits while the kettle settles.`,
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
    const sweep = c.hot ? 270 : t.to >= 9 * 60 ? 240 : 190;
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
        { label: 'Fuel', value: c.hot ? 'snake, 2 wide + 2 on top' : 'snake, 2 wide + 1 on top' },
        { label: 'Grill', value: `${grill} at the grate` },
        { label: 'Water pan', value: 'warm water, top up at 3–4 h' },
      ],
      steps: [
        prep,
        {
          title: 'Build the snake',
          text: `Buy a full bag of Heat Beads Competition (black bag) or Wood Charcoal (green bag). Round the outside of the charcoal grate, about ${
            c.hot ? 'three-quarters' : sweep > 190 ? 'two-thirds' : 'half'
          } of the way, lay a row two beads wide, then ${
            c.hot
              ? 'a second row two wide on top. Heat Beads reckon each extra bead across adds about 25 °C, and a hotter snake burns faster, so it runs further round'
              : 'a single row on top, each bead sitting in the dip between the two below'
          }. Stop the top ${c.hot ? 'rows' : 'row'} 4 beads short of the start: that bare head is where the lit beads go.`,
          change: { coals: 'snake', lit: false, hotSnake: c.hot, sweep },
          minutes: 10,
        },
        {
          title: 'Cherry chunks on the top row',
          text: `3–4 chunks, sitting on the top of the snake: ${
            c.hot ? 'flat across the two top rows' : 'on the single top row'
          }, each nestled in the dip between two beads so it can’t roll off. The first goes just past the 4 bare beads at the head, where the fire starts. Space the rest along the next stretch with a gap of about 5 cm, so they don’t touch and catch one after another, giving smoke for the first few hours. No need to soak them.`,
          change: { chunks: true },
          minutes: 3,
        },
        {
          title: 'Water pan in the middle',
          text: c.hot
            ? 'Your enamel tray on the charcoal grate in the middle, half filled with warm water: a full pan holds the heat down.'
            : 'Your enamel tray on the charcoal grate in the middle, filled with warm water.',
          change: { pan: 'water' },
          minutes: 3,
        },
        {
          title: 'Light about 6 beads',
          text: 'Heat Beads say about 6; Weber lights 8–10. In the chimney with one firelighter, on a paver beside the kettle. Wait until they’re completely ashed over: about 40 minutes for Competition.',
          change: { chim: 'groundLit' },
          timer: { minutes: 40, label: 'Lighting beads' },
          minutes: season ? 40 - season.minutes : 40,
        },
        ...(season ? [season] : []),
        {
          title: 'Lit beads onto the head',
          text: 'Tongs and gloves. Put them at the end of the snake with no top row, so some lit beads touch the unlit ones.',
          change: { chim: null, burn: 0.07 },
          minutes: 2,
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
          text: `Lid shut for the first ${hoursWords(t.topUp)}. Then a quick lift: top up the pan with warm water, spritz any dry ends with water or beef stock, and turn the grate a little so the same end isn’t always nearest the fire. The fire has crept ${crept(burnAt(t.topUp))} along the snake. If it’s past half way along, lift a hinged side of the grate and add unlit beads to the end.`,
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
export function settle(key: CookKey, answers: Answers): Answers {
  const out: Record<string, string> = {};
  // Questions can depend on earlier answers, so settle them in order.
  for (const q of COOKS[key].questions(answers)) out[q.key] = pick(q, answers);
  for (const q of COOKS[key].questions(out)) out[q.key] = pick(q, { ...answers, ...out });
  return out;
}

/** A cook, tailored to the answers. */
export function cookFor(key: CookKey, answers: Answers = {}): Cook {
  const def = COOKS[key];
  return {
    key,
    title: def.title,
    summary: def.summary,
    finish: def.finish,
    ...def.build(settle(key, answers)),
  };
}

/** The kettle at each step of a cook. */
export function cookStates(cook: Cook): KettleState[] {
  return accumulate(cook.steps.map(step => step.change));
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
