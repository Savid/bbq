import { accumulate, type KettleState } from './kettle';
import { steakCook, STEAK_QUESTIONS } from './steak';

export type CookKey = 'light' | 'steak' | 'wings' | 'chicken' | 'short-ribs';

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
  /** Draw the options as a picture: steak cross-sections or slabs to scale. */
  look?: 'doneness' | 'thickness';
  /** The answer until one is picked, if not the first option. */
  initial?: string;
}

/** The answers to a cook's questions, by question key. */
export type Answers = Readonly<Record<string, string>>;

/** A cook tailored to its answers. */
export interface Cook {
  key: CookKey;
  title: string;
  summary: string;
  /** The answers in a few words, such as "2.5 cm · Medium-rare". */
  order: string;
  /** Prep that happens before the fire, if any. */
  before?: string;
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
        { label: 'Firelighters', value: '2–3 cubes' },
        { label: 'Ready when', value: 'top beads grey' },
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
          title: 'Grate on, lid on, preheat',
          text: 'Cooking grate in, lid on with the lid vent over where the food will go. Preheat 5–10 minutes, then brush the grate clean.',
          change: { chim: null, grate: true, lid: 'on' },
          timer: { minutes: 5, label: 'Preheat' },
          minutes: 8,
        },
      ],
    };
  },
};

/* ---------- Wings ---------- */

const WINGS_DONE: Question = {
  key: 'done',
  label: 'How do you like them?',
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
  questions: () => [WINGS_DONE],
  build: answers => {
    const tender = pick(WINGS_DONE, answers) === 'tender';
    const off = tender ? '77–80 °C' : '75 °C';
    return {
      order: tender ? 'Tender, 77–80 °C' : 'Just done, 75 °C',
      before:
        'Pat the wings very dry, then toss with salt, spices and about 1 tsp aluminium-free baking powder (not bicarb) per 500 g. Overnight in the fridge uncovered is even better.',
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
  questions: () => [CHICKEN_SIZE],
  build: answers => {
    const large = pick(CHICKEN_SIZE, answers) === 'large';
    const first = large ? 75 : 60;
    return {
      order: large ? '2–2.5 kg bird' : '1.8–2 kg bird',
      before:
        'Pat the chicken dry inside and out, then rub with oil, salt and pepper. Salted the night before and left uncovered in the fridge, the skin crisps better.',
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
  options: [
    { value: 'plate', label: '3-bone plate', note: 'thick, 8–10 h' },
    { value: 'chuck', label: '4-bone chuck', note: 'thinner, sooner' },
  ],
};

const RIBS_WRAP: Question = {
  key: 'wrap',
  label: 'At the stall?',
  options: [
    { value: 'paper', label: 'Wrap in paper', note: 'pushes through' },
    { value: 'none', label: 'Ride it out', note: 'unwrapped' },
  ],
};

const shortRibs: CookDef = {
  key: 'short-ribs',
  title: 'Cherry-smoked beef short ribs',
  summary:
    'Low and slow on the snake method. Cherry chunks smoke for the first few hours; the water pan keeps the heat steady.',
  finish: 'Serve',
  questions: () => [RIBS_RACK, RIBS_WRAP],
  build: answers => {
    const plate = pick(RIBS_RACK, answers) === 'plate';
    const wrap = pick(RIBS_WRAP, answers) === 'paper';
    // Planned on the long end so you're never late: Weber AU's 8–10 hours for 3-bone racks, its 7–8 for a 2–2.5 kg rack.
    const cook = plate ? 600 : 480;
    return {
      order: `${label(RIBS_RACK, plate ? 'plate' : 'chuck')} · ${wrap ? 'wrapped' : 'unwrapped'}`,
      before: plate
        ? 'Ask for a 3-bone rack of beef short ribs (plate ribs). Trim the thick, hard fat off the top but leave the membrane on the bone side. Coat with coarse salt and pepper, half and half, then overnight in the fridge uncovered if you can.'
        : 'A 4-bone chuck rack is thinner than plate ribs and usually finishes sooner. Trim the thick, hard fat off the top but leave the membrane on the bone side. Coat with coarse salt and pepper, half and half, then overnight in the fridge uncovered if you can.',
      readouts: [
        { label: 'Off at', value: '94–97 °C', target: true },
        { label: 'On the grill', value: plate ? '8–10 h' : '7–8 h' },
        { label: 'Grill', value: '110–135 °C' },
      ],
      stats: [
        { label: 'Fuel', value: 'snake, 2 wide + 1 on top' },
        { label: 'Grill', value: '110–135 °C at the grate' },
        { label: 'Water pan', value: 'warm water, top up at 3–4 h' },
      ],
      steps: [
        {
          title: 'Build the snake',
          text: 'Heat Beads Competition (black bag) or Wood Charcoal (green bag) round the outside of the charcoal grate, about half way: two side by side, then a single row on top. Leave the first 4 without a top row so the fire starts gently.',
          change: { coals: 'snake', lit: false },
          minutes: 10,
        },
        {
          title: 'Cherry chunks at the front',
          text: '3–4 chunks sitting on top of the snake, spaced out along its first part. No need to soak them.',
          change: { chunks: true },
          minutes: 3,
        },
        {
          title: 'Water pan in the middle',
          text: 'Your enamel tray on the charcoal grate in the middle, filled with warm water.',
          change: { pan: 'water' },
          minutes: 3,
        },
        {
          title: 'Light about 6 beads',
          text: 'Heat Beads say about 6; Weber lights 8–10. In the chimney with one firelighter, on a paver beside the kettle. Wait until they’re completely ashed over: about 40 minutes for Competition.',
          change: { chim: 'groundLit' },
          timer: { minutes: 40, label: 'Lighting beads' },
          minutes: 40,
        },
        {
          title: 'Lit beads onto the head',
          text: 'Tongs and gloves. Put them at the end of the snake with no top row, so some lit beads touch the unlit ones.',
          change: { chim: null, burn: 0.07 },
          minutes: 2,
        },
        {
          title: 'Settle, then ribs on',
          text: 'Grate in, lid on, vents open. Give it up to an hour to settle at 110–135 °C, then ribs go bone-side down in the centre over the water. Shield any end that hangs over the snake with foil, and clip a probe at grate level beside them.',
          change: { grate: true, lid: 'on', food: 'ribs', burn: 0.12 },
          timer: { minutes: 60, label: 'Settling' },
          minutes: 60,
          grill: '110–135 °C',
        },
        {
          title: 'Hold 110–135 °C',
          text: 'Once it’s sitting in that range, close the lid vent halfway. Bottom vents open, or on the smoke setting if it keeps creeping up. Small changes, then wait 15 minutes.',
          change: { lv: 'half', burn: 0.16 },
          timer: { minutes: 15, label: 'Vent check' },
          minutes: 15,
          grill: '110–135 °C',
        },
        {
          title: 'Hands off, then top up',
          text: 'Lid shut for the first 3 hours. Then a quick lift to top up the pan with warm water. The fire has crept about a third of the way round.',
          change: { burn: 0.4 },
          timer: { minutes: 165, label: 'Top up the water' },
          minutes: 165,
          grill: '110–135 °C',
        },
        {
          title: wrap ? 'Wrap at the stall, probe for tender' : 'Ride the stall, probe for tender',
          text: wrap
            ? 'Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall. Once the bark is dark and set (about 74 °C), wrap tight in butcher paper and put it back to push through. Done at 94–97 °C, when a probe slides in like soft butter.'
            : `Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall, and it can last hours. Leave it unwrapped and wait it out. Done at 94–97 °C, when a probe slides in like soft butter${plate ? '' : '; a chuck rack usually gets there sooner'}.`,
          change: { burn: 0.78 },
          minutes: cook - 180,
          grill: '110–135 °C',
          target: '94–97 °C',
        },
        {
          title: 'Rest, then shut down',
          text: 'Rest wrapped for 30–60 minutes, then slice between the bones. Finished early? Wrapped and in a dry esky they hold for a couple of hours. Close every vent; leftover beads are good for next time.',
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

export const COOKS: Record<CookKey, CookDef> = {
  light,
  steak,
  wings,
  chicken,
  'short-ribs': shortRibs,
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

/** Minutes from lighting up to eating. */
export function totalMinutes(cook: Cook): number {
  return cook.steps.reduce((sum, step) => sum + step.minutes, 0);
}

/** The localStorage key for where a cook's stepper was left. */
export const stepKey = (cook: CookKey): string => `bbq:step:${cook}`;
/** The localStorage key for a cook's answers, when it's for and whether it's on. */
export const sessionKey = (cook: CookKey): string => `bbq:cook:${cook}`;
