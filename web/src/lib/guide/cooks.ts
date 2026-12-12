import { STEAK_DONENESS } from './doneness';
import { accumulate, type KettleState } from './kettle';

export type CookKey = 'light' | 'steak' | 'wings' | 'chicken' | 'short-ribs';

/** One answer to a docket question. */
interface Choice {
  value: string;
  label: string;
  /** A second line under the label. */
  hint?: string;
}

/** What a cook asks before it starts, such as how thick the steak is. */
export interface Question {
  key: string;
  label: string;
  /** What it asks for, in a word: "thickness". */
  noun: string;
  choices: readonly Choice[];
  initial: string;
  /** A line under the question. */
  note?: string;
  /** Draw each choice as a cut steak: at its thickness, or at its doneness. */
  look?: 'thickness' | 'doneness';
}

export type Answers = Readonly<Record<string, string>>;

export interface Step {
  title: string;
  text: string;
  /** What changes on the kettle at this step. */
  change: Partial<KettleState>;
  tip?: string;
  /** A one-tap timer: minutes and what it's for. */
  timer?: { minutes: number; label: string };
  /** About how long until the next step starts, for the run sheet's clock times. */
  minutes: number;
  /** The number to hit at this step, such as when to take the meat off. */
  target?: { label: string; value: string };
}

/** A cook as the docket's answers make it. */
export interface CookPlan {
  stats: readonly { label: string; value: string }[];
  /** Prep that happens before the fire, if any. */
  before?: string;
  /** When the prep has a deadline: this many minutes before lighting up. */
  prepLead?: number;
  steps: readonly Step[];
}

export interface Cook {
  key: CookKey;
  title: string;
  /** One line under the title. */
  summary: string;
  questions: readonly Question[];
  /** Whether the docket asks when you eat; lighting the chimney doesn't. */
  eats: boolean;
  plan: (answers: Answers) => CookPlan;
}

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

const FUEL: Question = {
  key: 'fuel',
  noun: 'fuel',
  label: 'Fuel',
  choices: [
    { value: 'heat-beads', label: 'Heat Beads', hint: 'by weight' },
    { value: 'weber', label: 'Weber briquettes', hint: 'by count' },
  ],
  initial: 'heat-beads',
};

const weber = (a: Answers): boolean => a.fuel === 'weber';

/** Weber's direct times (minutes, turned once) by steak thickness; a 4 cm steak then finishes on the cool side. */
const THICKNESS: readonly {
  value: string;
  label: string;
  direct: readonly [number, number];
  cool?: readonly [number, number];
}[] = [
  { value: '2', label: '2 cm', direct: [4, 6] },
  { value: '2.5', label: '2.5 cm', direct: [6, 8] },
  { value: '3', label: '3 cm', direct: [8, 10] },
  { value: '4', label: '4 cm', direct: [4, 6], cool: [10, 15] },
];

const range = ([lo, hi]: readonly [number, number]): string => `${lo}–${hi}`;
const half = ([lo, hi]: readonly [number, number]): [number, number] => [lo / 2, hi / 2];

function steakPlan(a: Answers): CookPlan {
  const thick = THICKNESS.find(t => t.value === a.thickness) ?? THICKNESS[1];
  const done = STEAK_DONENESS.find(d => d.key === a.doneness) ?? STEAK_DONENESS[1];
  if (!thick || !done) throw new Error('steak has no thickness or doneness');
  const marinated = a.meat === 'marinated';
  const off = marinated ? 75 : done.off;
  const side = half(thick.direct);
  const early = done.key === 'rare' || done.key === 'medium-rare';
  const late = done.key === 'medium-well' || done.key === 'well';
  const timing = marinated
    ? 'Marinated or tenderised steak cooks right through, so allow the long end and the cool side.'
    : `Weber’s times are for medium: for ${done.name.toLowerCase()}, ${
        early ? 'check at the short end' : late ? 'allow the long end, then the cool side' : 'expect the middle'
      }. The probe has the last word.`;
  const onGrill = thick.cool
    ? `${thick.direct[0] + thick.cool[0]}–${thick.direct[1] + thick.cool[1]} min`
    : `${range(thick.direct)} min, turned once`;

  return {
    stats: [
      { label: 'Fuel', value: weber(a) ? '45–50 Weber briquettes' : 'a full chimney, about 3 kg' },
      { label: 'Grill', value: 'direct high, 250–290 °C' },
      { label: 'On the grill', value: onGrill },
      { label: 'Take off at', value: `${off} °C` },
      { label: 'Drip tray', value: 'not needed' },
    ],
    before: 'Salt the steaks at least 45 minutes ahead and leave them uncovered. Pat dry just before cooking.',
    prepLead: 45,
    steps: [
      {
        title: 'Light a full chimney',
        text: weber(a)
          ? '45–50 Weber briquettes, Weber’s count for direct high heat on a 57 cm kettle. The Light it page walks you through it.'
          : 'About 3 kg of Heat Beads Classic, Heat Beads’ amount for direct high heat. The Light it page walks you through it.',
        change: { chim: 'onLit', cubes: false },
        timer: { minutes: 30, label: 'Chimney' },
        minutes: 30,
      },
      {
        title: 'Spread over one half',
        text: 'Pour and spread them over one half of the charcoal grate. The empty half is your cool zone and your escape route.',
        change: { chim: null, coals: 'bank' },
        minutes: 2,
      },
      {
        title: 'Grate on, lid on, preheat',
        text: 'Every vent fully open, lid vent turned over the empty side. 5–10 minutes, then brush the grate.',
        change: { grate: true, lid: 'on' },
        timer: { minutes: 5, label: 'Preheat' },
        minutes: 8,
      },
      {
        title: 'Sear over the coals',
        text: thick.cool
          ? `Lid down, turn once halfway: ${range(side)} minutes a side, Weber’s ${range(thick.direct)} minutes over the coals for a 4 cm steak. Then it moves across.`
          : `Lid down, turn once halfway: ${range(side)} minutes a side for a ${thick.label} steak, Weber’s ${range(thick.direct)} minutes all up.`,
        change: { food: 'steakL' },
        tip: thick.cool
          ? `${timing} Or reverse it: cool side first until a few degrees under ${off} °C, then sear hard.`
          : timing,
        timer: { minutes: side[0], label: 'Sear, first side' },
        minutes: thick.direct[1],
        target: { label: 'Take off at', value: `${off} °C` },
      },
      {
        title: 'Finish on the cool side',
        text: thick.cool
          ? `Slide it across, lid on, for Weber’s 10–15 minutes, until the centre reads ${off} °C.`
          : `Still under ${off} °C, or flaring up? Slide it across, lid on, until the centre reads ${off} °C.`,
        change: { food: 'steakR' },
        timer: thick.cool ? { minutes: thick.cool[0], label: 'Cool side' } : undefined,
        minutes: thick.cool ? thick.cool[1] : late || marinated ? 5 : 2,
        target: { label: 'Take off at', value: `${off} °C` },
      },
      {
        title: 'Rest, then shut down',
        text: marinated
          ? 'Rest 5 minutes, then close every vent.'
          : `Rest 5 minutes; it climbs 3–6 °C to about ${done.aim} °C, ${done.name.toLowerCase()}. Then close every vent.`,
        change: SHUT,
        tip: marinated
          ? undefined
          : 'Marinated or needle-tenderised supermarket steak is the exception: food-safety advice is 75 °C in the centre.',
        timer: { minutes: 5, label: 'Rest' },
        minutes: 5,
      },
    ],
  };
}

const LIGHT_FIRES = {
  direct: {
    fill: 'Fill it to the top: Heat Beads put a full chimney at about 3 kg, for a hot direct fire.',
    pour: 'Tip the coals onto one half of the charcoal grate and spread them out.',
    coals: 'bank',
    vent: 'r',
    lid: 'Lid on with the lid vent over the empty side, where the food will go.',
  },
  one: {
    fill: 'Enough to heap one Char-Basket, Heat Beads’ load for high indirect heat.',
    pour: 'Tip them into one Char-Basket and push it against the wall.',
    coals: 'b1',
    vent: 'r',
    lid: 'Lid on with the lid vent over the empty side, where the food will go.',
  },
  two: {
    fill: 'Enough to fill both Char-Baskets level, about 3 kg for medium indirect heat.',
    pour: 'Share them between both Char-Baskets, pushed against opposite walls.',
    coals: 'b2',
    vent: 'c',
    lid: 'Lid on with the lid vent centred between the baskets.',
  },
} as const;

function lightPlan(a: Answers): CookPlan {
  const fire = a.fire === 'one' || a.fire === 'two' ? LIGHT_FIRES[a.fire] : LIGHT_FIRES.direct;
  const competition = a.beads === 'competition';
  const wait = competition ? 40 : 30;
  return {
    stats: [
      {
        label: 'Chimney load',
        value: a.fire === 'one' ? 'one basket, heaped' : a.fire === 'two' ? 'about 3 kg' : 'full, about 3 kg',
      },
      { label: 'Firelighters', value: '2–3 cubes' },
      { label: 'Wait', value: competition ? 'about 40 min' : '25–30 min' },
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
        text: `Stand it on a paver beside the kettle. ${fire.fill}`,
        change: { chim: 'ground' },
        minutes: 2,
      },
      {
        title: 'Light the firelighters',
        text: 'Two or three cubes in the V of the charcoal grate, on the side where the fire will go. Light them with a long match.',
        change: { cubes: true },
        minutes: 1,
      },
      {
        title: 'Sit the chimney over them',
        text: 'Gloves on. Lift the full chimney by its handle and stand it straight down over the burning cubes.',
        change: { chim: 'on' },
        minutes: 1,
      },
      {
        title: 'Wait for grey',
        text: `${competition ? 'Heat Beads Competition take about 40 minutes' : 'Heat Beads Classic take about 25–30 minutes'}. Ready when flames lick out the top and the top briquettes are mostly coated in grey ash. Start the timer.`,
        change: { chim: 'onLit' },
        timer: { minutes: wait, label: 'Chimney' },
        minutes: wait,
      },
      {
        title: 'Pour where the fire belongs',
        text: `Gloves on, both hands. ${fire.pour}`,
        change: { chim: 'pour', coals: fire.coals, cubes: false },
        minutes: 2,
      },
      {
        title: 'Grate on, lid on, preheat',
        text: `Cooking grate in. ${fire.lid} Preheat 5–10 minutes, then brush the grate clean.`,
        change: { chim: null, grate: true, lid: 'on', vent: fire.vent },
        timer: { minutes: 5, label: 'Preheat' },
        minutes: 8,
      },
    ],
  };
}

function wingsPlan(a: Answers): CookPlan {
  return {
    stats: [
      { label: 'Fuel', value: weber(a) ? '22–24 Weber briquettes' : 'one Char-Basket, heaped' },
      { label: 'Grill', value: 'about 190–220 °C' },
      { label: 'On the grill', value: 'about 45 min' },
      { label: 'Take off at', value: '75 °C safe, 77–80 °C tender' },
      { label: 'Drip tray', value: 'yes, empty foil tray' },
    ],
    before:
      'Pat the wings very dry, then toss with salt, spices and about 1 tsp aluminium-free baking powder (not bicarb) per 500 g. Overnight in the fridge uncovered is even better.',
    steps: [
      {
        title: 'Light one basket’s worth',
        text: weber(a)
          ? '22–24 Weber briquettes, Weber’s count for one basket of high indirect heat. About 25–30 minutes until mostly grey.'
          : 'Enough Heat Beads to heap one Char-Basket, Heat Beads’ load for high indirect heat. About 25–30 minutes until mostly grey.',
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
      },
      {
        title: 'Wings on the cool side',
        text: 'One layer over the drip tray, thick ends toward the coals. Lid on for 20 minutes. No peeking.',
        change: { food: 'wingsR' },
        timer: { minutes: 20, label: 'Wings, first side' },
        minutes: 20,
      },
      {
        title: 'Flip, then 20 more minutes',
        text: 'Turn every wing over. Hot is good here: the skin needs about 190–220 °C to render and crisp.',
        change: {},
        timer: { minutes: 20, label: 'Wings, second side' },
        minutes: 23,
      },
      {
        title: 'Crisp over the coals',
        text: 'About 5 minutes over the fire, turning often, until the skin blisters. They flare, so stay right there.',
        change: { food: 'wingsL' },
        timer: { minutes: 5, label: 'Crisp' },
        minutes: 9,
        target: { label: 'Take off at', value: '77–80 °C' },
      },
      {
        title: 'Check, sauce, shut down',
        text: '75 °C is the Australian food-safety number; wings are at their best around 77–80 °C, when the joints go tender. Toss in sauce off the grill, then close every vent.',
        change: SHUT,
        minutes: 5,
      },
    ],
  };
}

function chickenPlan(a: Answers): CookPlan {
  const big = a.size === 'large';
  const first = big ? 75 : 60;
  return {
    stats: [
      { label: 'Fuel', value: weber(a) ? '18–20 Weber briquettes a basket' : 'both Char-Baskets, level full' },
      { label: 'Grill', value: 'indirect medium, 190–230 °C' },
      { label: 'On the grill', value: big ? '1¼–1½ h for 2–2.5 kg' : 'about 1–1½ h for 1.8–2 kg' },
      { label: 'Take off at', value: '75 °C in the thickest thigh' },
      { label: 'Drip tray', value: 'yes, between the baskets' },
    ],
    before:
      'Pat the chicken dry inside and out, then rub with oil, salt and pepper. Salted the night before and left uncovered in the fridge, the skin crisps better.',
    steps: [
      {
        title: 'Light two baskets’ worth',
        text: weber(a)
          ? '18–20 Weber briquettes per basket, Weber’s count for medium indirect heat. 25–30 minutes until mostly grey.'
          : 'Enough to fill both Char-Baskets level, about 3 kg of Heat Beads for medium indirect heat. 25–30 minutes until mostly grey.',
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
      },
      {
        title: 'Chicken in the middle',
        text: `Breast up, straight over the drip tray. Lid on, and leave it alone for the first ${big ? '1¼ hours' : 'hour'}.`,
        change: { food: 'chicken' },
        timer: { minutes: first, label: 'First probe check' },
        minutes: first,
      },
      {
        title: big ? 'Check at 1¼ hours' : 'Check at 1 hour',
        text: 'Probe the thickest part of the thigh, away from the bone. Under 75 °C? Lid back on and check every 10 minutes.',
        change: {},
        timer: { minutes: 10, label: 'Check again' },
        minutes: 22,
        target: { label: 'Take off at', value: '75 °C' },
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
}

function ribsPlan(a: Answers): CookPlan {
  const chuck = a.rack === 'chuck';
  return {
    stats: [
      { label: 'Fuel', value: 'snake, 2 wide + 1 on top' },
      { label: 'Grill', value: '110–135 °C at the grate' },
      { label: 'On the grill', value: chuck ? '6–10 h, often sooner' : '6–10 hours' },
      { label: 'Take off at', value: 'about 95 °C, probe-tender' },
      { label: 'Water pan', value: 'warm water, top up at 3–4 h' },
    ],
    before: chuck
      ? '4-bone chuck racks are thinner than plate ribs and usually finish sooner. Trim the thick, hard fat off the top but leave the membrane on the bone side. Coat with coarse salt and pepper, half and half, then overnight in the fridge uncovered if you can.'
      : 'Ask for a 3-bone rack of beef short ribs (plate ribs). Trim the thick, hard fat off the top but leave the membrane on the bone side. Coat with coarse salt and pepper, half and half, then overnight in the fridge uncovered if you can.',
    steps: [
      {
        title: 'Build the snake',
        text: 'Heat Beads Competition (black bag) or Wood Charcoal (green bag) round the outside of the charcoal grate, about half way: two side by side, then a single row on top. Leave the first 4 without a top row so the fire starts gently.',
        change: { coals: 'snake', lit: false },
        minutes: 8,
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
        minutes: 4,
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
        minutes: 5,
      },
      {
        title: 'Settle, then ribs on',
        text: 'Grate in, lid on, vents open. Give it up to an hour to settle at 110–135 °C, then ribs go bone-side down in the centre over the water. Shield any end that hangs over the snake with foil, and clip a probe at grate level beside them.',
        change: { grate: true, lid: 'on', food: 'ribs', burn: 0.12 },
        timer: { minutes: 60, label: 'Settling' },
        minutes: 60,
        target: { label: 'Hold the grate at', value: '110–135 °C' },
      },
      {
        title: 'Hold 110–135 °C',
        text: 'Once it’s sitting in that range, close the lid vent halfway. Bottom vents open, or on the smoke setting if it keeps creeping up. Small changes, then wait 15 minutes.',
        change: { lv: 'half', burn: 0.16 },
        minutes: 15,
        target: { label: 'Hold the grate at', value: '110–135 °C' },
      },
      {
        title: 'Hands off, then top up',
        text: 'Lid shut for the first 3 hours. Then a quick lift to top up the pan with warm water. The fire has crept about a third of the way round.',
        change: { burn: 0.4 },
        timer: { minutes: 180, label: 'Top up the water' },
        minutes: 180,
      },
      {
        title: 'Ride the stall, probe for tender',
        text: `Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall. Once the bark is dark and set (about 74 °C) you can wrap in butcher paper to push through. Done at 94–97 °C, when a probe slides in like soft butter.${
          chuck ? ' Chuck racks usually get there sooner, so start probing early.' : ''
        }`,
        change: { burn: 0.78 },
        minutes: 405,
        target: { label: 'Take off at', value: '94–97 °C' },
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
}

export const COOKS: Record<CookKey, Cook> = {
  light: {
    key: 'light',
    title: 'Light the chimney',
    summary: 'Firelighters on the charcoal grate, chimney over the top. No lighter fluid.',
    eats: false,
    questions: [
      {
        key: 'fire',
        noun: 'fire',
        label: 'What’s the fire for?',
        choices: [
          { value: 'direct', label: 'Direct, one side', hint: 'steak, sausages' },
          { value: 'one', label: 'One basket', hint: 'wings' },
          { value: 'two', label: 'Two baskets', hint: 'roast chicken' },
        ],
        initial: 'direct',
      },
      {
        key: 'beads',
        noun: 'beads',
        label: 'Which Heat Beads?',
        choices: [
          { value: 'classic', label: 'Classic', hint: '25–30 min' },
          { value: 'competition', label: 'Competition', hint: 'about 40 min' },
        ],
        initial: 'classic',
      },
    ],
    plan: lightPlan,
  },
  steak: {
    key: 'steak',
    title: 'Steak',
    summary: 'Two-zone, hot and fast. Sear over the coals, finish on the cool side if it needs longer.',
    eats: true,
    questions: [
      {
        key: 'thickness',
        noun: 'thickness',
        label: 'How thick?',
        look: 'thickness',
        choices: THICKNESS.map(t => ({
          value: t.value,
          label: t.label,
          hint: t.cool ? 'sear + cool side' : `${range(t.direct)} min`,
        })),
        initial: '2.5',
      },
      {
        key: 'doneness',
        noun: 'doneness',
        label: 'How do you like it?',
        look: 'doneness',
        note: 'Each number is when it comes off the grill: it climbs 3–6 °C as it rests.',
        choices: STEAK_DONENESS.map(d => ({ value: d.key, label: d.name, hint: `${d.off} °C` })),
        initial: 'medium-rare',
      },
      {
        key: 'meat',
        noun: 'marinade',
        label: 'The steak',
        choices: [
          { value: 'plain', label: 'Plain', hint: 'salt and pepper' },
          { value: 'marinated', label: 'Marinated or tenderised', hint: 'cook to 75 °C' },
        ],
        initial: 'plain',
      },
      FUEL,
    ],
    plan: steakPlan,
  },
  wings: {
    key: 'wings',
    title: 'Chicken wings',
    summary: 'One basket of hot coals, wings on the other side over a drip tray, then a quick crisp over the fire.',
    eats: true,
    questions: [FUEL],
    plan: wingsPlan,
  },
  chicken: {
    key: 'chicken',
    title: 'Whole roast chicken',
    summary:
      'Weber’s classic indirect setup: a basket of coals each side, a drip tray in the middle, the chicken over the tray.',
    eats: true,
    questions: [
      {
        key: 'size',
        noun: 'size',
        label: 'How big?',
        choices: [
          { value: 'medium', label: '1.8–2 kg', hint: 'about 1–1½ h' },
          { value: 'large', label: '2–2.5 kg', hint: '1¼–1½ h' },
        ],
        initial: 'medium',
      },
      FUEL,
    ],
    plan: chickenPlan,
  },
  'short-ribs': {
    key: 'short-ribs',
    title: 'Cherry-smoked beef short ribs',
    summary:
      'Low and slow on the snake method. Cherry chunks smoke for the first few hours; the water pan keeps the heat steady.',
    eats: true,
    questions: [
      {
        key: 'rack',
        noun: 'rack',
        label: 'Which rack?',
        choices: [
          { value: 'plate', label: '3-bone plate', hint: 'thick, 6–10 h' },
          { value: 'chuck', label: '4-bone chuck', hint: 'thinner, often sooner' },
        ],
        initial: 'plate',
      },
    ],
    plan: ribsPlan,
  },
};

/** A cook's answers: each stored answer it still offers, the first offer for the rest. */
export function answersFor(cook: CookKey, stored?: unknown): Answers {
  const given = typeof stored === 'object' && stored !== null ? (stored as Record<string, unknown>) : {};
  return Object.fromEntries(
    COOKS[cook].questions.map(q => {
      const value = given[q.key];
      return [q.key, q.choices.some(c => c.value === value) ? (value as string) : q.initial];
    })
  );
}

/** Each answer as the docket prints it: "2.5 cm", "Medium-rare". */
export function docketItems(cook: CookKey, answers: Answers): string[] {
  return COOKS[cook].questions.map(
    q => q.choices.find(c => c.value === answers[q.key])?.label ?? q.choices[0]?.label ?? ''
  );
}

/** A cook as these answers make it, the defaults if none. */
export function planFor(cook: CookKey, answers: Answers = answersFor(cook)): CookPlan {
  return COOKS[cook].plan(answers);
}

/** The kettle at each step of a cook. */
export function cookStates(key: CookKey, answers?: Answers): KettleState[] {
  return accumulate(planFor(key, answers).steps.map(step => step.change));
}

/** The localStorage key for where a cook's stepper was left. */
export const stepKey = (cook: CookKey): string => `bbq:step:${cook}`;

/** The localStorage key for a cook's docket: its answers, when you eat, and when it started. */
export const orderKey = (cook: CookKey): string => `bbq:order:${cook}`;
