/**
 * Steak, tailored to how thick it is and how it's liked. Times are Weber
 * Australia's: its barbecue guide by thickness (for medium) and its
 * reverse-seared rib eye for the thickest. Temperatures are the cheat sheet's.
 */
import type { Answers, Question, Step, Tailored } from './cooks';

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

/** Each doneness: what it's called, when it comes off, what it rests to, and the reverse sear's pull, 10 °C under. */
export const STEAK_DONENESS = [
  { value: 'rare', label: 'Rare', off: 46, final: 49 },
  { value: 'medium-rare', label: 'Medium-rare', off: 51, final: 54 },
  { value: 'medium', label: 'Medium', off: 57, final: 60 },
  { value: 'medium-well', label: 'Medium-well', off: 63, final: 66 },
  { value: 'well', label: 'Well done', off: 65, final: 68 },
] as const;

/** Marinated or needle-tenderised steak: food-safety advice is 75 °C in the centre, whatever the doneness. */
const MARINATED = { value: 'marinated', label: 'Marinated', off: 75, final: 75 } as const;

/** Weber's direct-heat minutes, turning once, for medium; the 4 cm steak then roasts 10–15 minutes on the cool side. */
const THICKNESS = [
  { value: '2', cm: '2', sear: [4, 6] },
  { value: '2.5', cm: '2.5', sear: [6, 8] },
  { value: '3', cm: '3', sear: [8, 10] },
  { value: '4', cm: '4', sear: [4, 6] },
  { value: '5', cm: '5', sear: [0, 0] },
] as const;

const THICK: Question = {
  key: 'thickness',
  label: 'How thick?',
  look: 'thickness',
  initial: '2.5',
  options: [
    { value: '2', label: '2 cm', note: '4–6 min' },
    { value: '2.5', label: '2.5 cm', note: '6–8 min' },
    { value: '3', label: '3 cm', note: '8–10 min' },
    { value: '4', label: '4 cm', note: '14–21 min' },
    { value: '5', label: '5 cm', note: 'reverse sear' },
  ],
};

const DONE: Question = {
  key: 'doneness',
  label: 'How do you like it?',
  look: 'doneness',
  initial: 'medium-rare',
  options: STEAK_DONENESS.map(d => ({ value: d.value, label: d.label, note: `${d.off} °C` })),
};

const KIND: Question = {
  key: 'kind',
  label: 'What kind of steak?',
  art: 'marinade',
  options: [
    { value: 'plain', label: 'Plain', note: 'salt and pepper' },
    { value: 'marinated', label: 'Marinated or tenderised', note: 'cook to 75 °C' },
  ],
};

const METHOD: Question = {
  key: 'method',
  label: 'Which way round?',
  art: 'sear',
  options: [
    { value: 'sear', label: 'Sear first', note: 'then the cool side' },
    { value: 'reverse', label: 'Reverse sear', note: 'cool side, then sear' },
  ],
};

/**
 * The steak's questions: marinated steak skips the doneness, since it cooks to
 * 75 °C; the method only matters at 4 cm, and at 5 cm it's always a reverse sear.
 */
export function STEAK_QUESTIONS(answers: Answers): readonly Question[] {
  return [THICK, KIND, ...(answers.kind === 'marinated' ? [] : [DONE]), ...(answers.thickness === '4' ? [METHOD] : [])];
}

const range = ([lo, hi]: readonly [number, number]): string => `${lo}–${hi}`;

const LIGHT_FULL: Step = {
  title: 'Light a full chimney',
  text: 'About 3 kg of Heat Beads Classic, Heat Beads’ amount for direct high heat; with Weber briquettes, count 45–50. The Light it page walks you through it.',
  change: { chim: 'onLit', cubes: false },
  timer: { minutes: 30, label: 'Chimney' },
  minutes: 30,
};

const SPREAD: Step = {
  title: 'Spread over one half',
  text: 'Pour and spread them over one half of the charcoal grate. The empty half is your cool zone and your escape route.',
  change: { chim: null, coals: 'bank' },
  minutes: 2,
};

const PREHEAT: Step = {
  title: 'Grate on, lid on, preheat',
  text: 'Every vent fully open, lid vent turned over the empty side. 5–10 minutes, then brush the grate.',
  change: { grate: true, lid: 'on' },
  timer: { minutes: 5, label: 'Preheat' },
  minutes: 8,
  grill: '250–290 °C',
};

const TIP_MARINATED =
  'Marinated or needle-tenderised supermarket steak is the exception: food-safety advice is 75 °C in the centre.';

/** The steak's steps, numbers and order for its answers. */
export function steakCook(answers: Answers): Tailored {
  const thick = THICKNESS.find(t => t.value === answers.thickness) ?? THICKNESS[1];
  const marinated = answers.kind === 'marinated';
  const done = marinated ? MARINATED : (STEAK_DONENESS.find(d => d.value === answers.doneness) ?? STEAK_DONENESS[1]);
  const method = thick.value === '5' || (thick.value === '4' && answers.method === 'reverse') ? 'reverse' : 'sear';
  const rarer = done.final < 60;
  const doneName = marinated ? 'safe for a marinated steak' : done.label.toLowerCase();
  const tip = marinated ? undefined : TIP_MARINATED;
  const order = `${thick.cm} cm · ${done.label}${thick.value === '4' ? ` · ${method === 'reverse' ? 'reverse sear' : 'sear first'}` : ''}`;
  // Salted about 45 minutes before it goes on: the fire takes 40 of them.
  const salt: Step = {
    title: 'Salt the steaks',
    text: 'Both sides, then leave them on a plate, uncovered, while the fire gets going: about 45 minutes before they go on.',
    change: {},
    prep: true,
    minutes: 5,
  };
  const rest: Step = {
    title: 'Rest, then shut down',
    text: marinated
      ? 'Rest 5 minutes: it came off at 75 °C in the centre, the food-safety number for marinated or tenderised steak. Then close every vent.'
      : `Rest 5 minutes; it climbs 3–6 °C to about ${done.final} °C, ${doneName}. Then close every vent.`,
    change: SHUT,
    tip,
    timer: { minutes: 5, label: 'Rest' },
    minutes: 5,
  };

  if (method === 'reverse') {
    const pull = done.final - 10;
    const five = thick.value === '5';
    return {
      order,
      readouts: [
        {
          label: 'Off the cool side at',
          value: `${pull} °C`,
          target: true,
          note: `the sear takes it to ${done.final} °C`,
        },
        { label: 'Slow roast', value: five ? 'about 40 min' : 'under 40 min' },
        { label: 'Then sear', value: '90 s a side' },
      ],
      stats: [
        { label: 'Fuel', value: 'one Char-Basket, ⅔ full' },
        { label: 'Grill', value: '110–130 °C, then 250–290 °C' },
        { label: 'Drip tray', value: 'yes, under the steak' },
      ],
      steps: [
        salt,
        {
          title: 'Light two-thirds of a basket',
          text: 'Weber’s reverse sear starts with one Char-Basket two-thirds full. Light them in the chimney with 2–3 firelighters: 25–30 minutes until they’re ashed over.',
          change: { chim: 'onLit', cubes: false },
          timer: { minutes: 30, label: 'Chimney' },
          minutes: 30,
        },
        {
          title: 'One basket, drip tray beside',
          text: 'Pour into one Char-Basket against the wall. A foil drip tray goes on the charcoal grate beside it, under where the steak will sit.',
          change: { chim: null, coals: 'b1', pan: 'dripR' },
          minutes: 2,
        },
        {
          title: 'Grate on, lid on, hold it low',
          text: 'Lid vent over the empty side and closed part way: you want very low heat, 110–130 °C at the grate. 5–10 minutes to settle.',
          change: { grate: true, lid: 'on', lv: 'half' },
          timer: { minutes: 5, label: 'Settle' },
          minutes: 8,
          grill: '110–130 °C',
        },
        {
          title: 'Steak on the cool side',
          text: `Pat it dry, then over the drip tray, lid on. Take it to ${pull} °C inside: 10 °C under the ${done.final} °C you want, since the sear adds the rest. Weber gives a 5 cm rib eye about 40 minutes${five ? '' : '; a 4 cm steak gets there sooner'}.`,
          change: { food: 'steakR' },
          tip: 'Probe from the side into the very centre. A leave-in probe makes this step easy.',
          timer: { minutes: five ? 30 : 20, label: 'First probe check' },
          minutes: five ? 40 : 30,
          grill: '110–130 °C',
          target: `${pull} °C`,
        },
        {
          title: 'Off, and fire it up',
          text: 'Steak off onto a plate to rest. Pull the drip tray out, open the lid vent and the bottom vents fully, lid on: 5–10 minutes until the grate is roaring.',
          change: { food: null, pan: null, lv: 'open' },
          timer: { minutes: 5, label: 'Heat up for the sear' },
          minutes: 8,
          grill: '250–290 °C',
        },
        {
          title: 'Sear hard',
          text: marinated
            ? 'Straight over the coals, lid down: about 90 seconds a side, until the crust is how you like it and the centre reads 75 °C.'
            : 'Straight over the coals, lid down: about 90 seconds a side, until the crust is how you like it.',
          change: { food: 'steakL' },
          timer: { minutes: 1.5, label: 'Sear, first side' },
          minutes: 4,
          grill: '250–290 °C',
          target: `${done.final} °C`,
        },
        {
          title: 'Slice, then shut down',
          text: `It rested before the sear, so it’s ready: about ${done.final} °C, ${doneName}. Slice across the grain, then close every vent.`,
          change: SHUT,
          tip,
          minutes: 2,
        },
      ],
    };
  }

  const [lo, hi] = thick.sear;
  const side: [number, number] = [lo / 2, hi / 2];
  const sideText = `${range(side)} minutes`;
  const probeEarly = rarer
    ? 'Weber’s times are for medium, so start probing at the short end.'
    : 'Weber’s times are for medium, so expect the long end or a little more.';

  if (thick.value === '4') {
    return {
      order,
      readouts: [
        {
          label: 'Off at',
          value: `${done.off} °C`,
          target: true,
          note: marinated ? 'food-safety advice' : `rests to ${done.final} °C`,
        },
        { label: 'On the grill', value: '14–21 min' },
        { label: 'Each side', value: `${range(side)} min` },
      ],
      stats: [
        { label: 'Fuel', value: 'a full chimney' },
        { label: 'Grill', value: 'direct high, then the cool side' },
        { label: 'Drip tray', value: 'not needed' },
      ],
      steps: [
        salt,
        LIGHT_FULL,
        SPREAD,
        PREHEAT,
        {
          title: 'Sear the first side',
          text: `Pat it dry, then over the coals, lid down, ${sideText}. Weber gives a 4 cm steak 4–6 minutes over the coals all up, then the cool side.`,
          change: { food: 'steakL' },
          timer: { minutes: side[0], label: 'Sear, first side' },
          minutes: side[1],
          grill: '250–290 °C',
        },
        {
          title: 'Flip, sear the second side',
          text: `Turn it once, lid down, another ${sideText}.`,
          change: {},
          timer: { minutes: side[0], label: 'Sear, second side' },
          minutes: side[1],
          grill: '250–290 °C',
        },
        {
          title: 'Finish on the cool side',
          text: `Slide it across over the empty half, lid on with the vent above it. Weber gives it 10–15 minutes; ${probeEarly.charAt(0).toLowerCase()}${probeEarly.slice(1)} Off at ${done.off} °C.`,
          change: { food: 'steakR' },
          timer: { minutes: 10, label: 'First probe check' },
          minutes: rarer ? 12 : 16,
          grill: '190–230 °C',
          target: `${done.off} °C`,
        },
        rest,
      ],
    };
  }

  return {
    order,
    readouts: [
      {
        label: 'Off at',
        value: `${done.off} °C`,
        target: true,
        note: marinated ? 'food-safety advice' : `rests to ${done.final} °C`,
      },
      { label: 'On the grill', value: `${range([lo, hi])} min` },
      { label: 'Each side', value: `${range(side)} min` },
    ],
    stats: [
      { label: 'Fuel', value: 'a full chimney' },
      { label: 'Grill', value: 'direct high, 250–290 °C' },
      { label: 'Drip tray', value: 'not needed' },
    ],
    steps: [
      salt,
      LIGHT_FULL,
      SPREAD,
      PREHEAT,
      {
        title: 'Sear the first side',
        text: `Pat it dry, then over the coals, lid down, ${sideText}. Weber gives a ${thick.cm} cm steak ${range([lo, hi])} minutes all up, turning once.`,
        change: { food: 'steakL' },
        timer: { minutes: side[0], label: 'Sear, first side' },
        minutes: side[1],
        grill: '250–290 °C',
      },
      {
        title: 'Flip, sear the second side',
        text: `Turn it once, lid down, another ${sideText}. ${probeEarly}`,
        change: {},
        timer: { minutes: side[0], label: 'Sear, second side' },
        minutes: side[1],
        grill: '250–290 °C',
      },
      {
        title: `Probe: off at ${done.off} °C`,
        text: `Probe from the side into the centre. At ${done.off} °C it comes off. Still under, or flaring up? Slide it to the cool side, lid on, and probe again every minute or two.`,
        change: { food: 'steakR' },
        minutes: rarer ? 2 : 5,
        target: `${done.off} °C`,
      },
      rest,
    ],
  };
}
