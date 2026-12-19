/**
 * Lamb chops, tailored to the chop, how thick it is and how it's liked. Times
 * are Weber Australia's barbecue guide for trimmed chops and cutlets (2 and
 * 2.5 cm, for medium) at 210–250 °C, and its 4 cm loin chops (8–10 minutes for
 * medium-rare); searing those, then finishing them on the cool side, is ours,
 * to keep the flare-ups down. Temperatures are Australian Lamb's, taken off
 * 3 °C under, the small end of the 3–6 °C it says lamb climbs while it rests.
 * Forequarter chops start at medium: they're tough any pinker (America's Test
 * Kitchen). The marinade is Weber AU's for six cutlets.
 */
import type { KettleState } from './kettle';
import type { Answers, Question, Step, Tailored } from './cooks';
import { amountOf, lightStep, type Fuel } from './fuel';

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

type Chop = KettleState['chop'];

/**
 * Each doneness: what it's called, the centre once rested (Australian Lamb:
 * rare 60, medium-rare 60–65, medium 65–70, medium-well 70, well done 75 °C)
 * and when it comes off. The keys match the steak's, so the docket draws each
 * as the steak of the same name.
 */
const LAMB_DONENESS = [
  { value: 'rare', label: 'Rare', off: 57, final: 60 },
  { value: 'medium-rare', label: 'Medium-rare', off: 60, final: 63 },
  { value: 'medium', label: 'Medium', off: 63, final: 66 },
  { value: 'medium-well', label: 'Medium-well', off: 67, final: 70 },
  { value: 'well', label: 'Well done', off: 72, final: 75 },
] as const;

/** Forequarter is shoulder: too chewy pink, so it starts at medium. */
const PAST_MEDIUM = new Set<string>(['medium', 'medium-well', 'well']);

/** The rested temperature Weber's times are for: medium (66 °C) for 2 and 2.5 cm, medium-rare (63 °C) for 4 cm. */
const timedFor = (cm: string): { final: number; name: string } =>
  cm === '4' ? { final: 63, name: 'medium-rare' } : { final: 66, name: 'medium' };

const CUT: Question = {
  key: 'cut',
  label: 'Which chop?',
  look: 'chop',
  options: [
    { value: 'loin', label: 'Loin', note: 'T-bone' },
    { value: 'cutlet', label: 'Cutlets', note: 'off the rack' },
    { value: 'forequarter', label: 'Forequarter', note: 'shoulder' },
  ],
};

/**
 * Weber's minutes over the coals, turning once: 2 and 2.5 cm for medium. 4 cm is seared for half of Weber's 8–10
 * minutes for medium-rare, then finished on the cool side.
 */
const THICKNESS = [
  { value: '2', cm: '2', sear: [4, 6] },
  { value: '2.5', cm: '2.5', sear: [6, 8] },
  { value: '4', cm: '4', sear: [4, 6] },
] as const;

const thick = (initial: string): Question => ({
  key: 'thickness',
  label: 'How thick?',
  look: 'thickness',
  initial,
  options: [
    { value: '2', label: '2 cm', note: '4–6 min' },
    { value: '2.5', label: '2.5 cm', note: '6–8 min' },
    { value: '4', label: '4 cm', note: '8–10 min' },
  ],
});

const done = (forequarter: boolean): Question => ({
  key: 'doneness',
  label: 'How do you like it?',
  look: 'doneness',
  initial: forequarter ? 'medium-well' : 'medium-rare',
  options: LAMB_DONENESS.filter(d => !forequarter || PAST_MEDIUM.has(d.value)).map(d => ({
    value: d.value,
    label: d.label,
    note: `${d.off} °C`,
  })),
});

const SEASONING: Question = {
  key: 'seasoning',
  label: 'Seasoned how?',
  art: 'marinade',
  options: [
    { value: 'plain', label: 'Salt and pepper' },
    { value: 'marinated', label: 'Marinated', note: 'lemon + garlic' },
  ],
};

const chopOf = (answers: Answers): Chop =>
  answers.cut === 'cutlet' || answers.cut === 'forequarter' ? answers.cut : 'loin';

/**
 * The lamb's questions. Cutlets are usually cut thinner than loin chops, so
 * each chop starts at its usual thickness; forequarter only offers medium and
 * past it.
 */
export function LAMB_QUESTIONS(answers: Answers): readonly Question[] {
  const chop = chopOf(answers);
  return [CUT, thick(chop === 'loin' ? '2.5' : '2'), done(chop === 'forequarter'), SEASONING];
}

const range = ([lo, hi]: readonly [number, number]): string => `${lo}–${hi}`;

const NAMES: Record<Chop, string> = { loin: 'Loin chops', cutlet: 'Cutlets', forequarter: 'Forequarter chops' };

const SPREAD: Step = {
  title: 'Spread over one half',
  text: 'Pour and spread them over one half of the charcoal grate. Lamb fat drips and flares: the empty half is where the chops go to get away from the flames.',
  change: { chim: null, coals: 'bank' },
  minutes: 2,
};

const PREHEAT: Step = {
  title: 'Grate on, lid on, preheat',
  text: 'Every vent fully open, lid vent turned over the empty side. 5–10 minutes to about 210–250 °C, the heat Weber gives chops, then brush the grate.',
  change: { grate: true, lid: 'on' },
  timer: { minutes: 5, label: 'Preheat' },
  minutes: 8,
  grill: '210–250 °C',
};

const FLARE = 'Flaring up? Slide them over the empty half for a moment, lid on: closing it starves the flames.';

/** The lamb's steps, numbers and order for its answers. */
export function lambCook(answers: Answers, fuel: Fuel): Tailored {
  const chop = chopOf(answers);
  const forequarter = chop === 'forequarter';
  const size = THICKNESS.find(t => t.value === answers.thickness) ?? THICKNESS[chop === 'loin' ? 1 : 0];
  const allowed = LAMB_DONENESS.filter(d => !forequarter || PAST_MEDIUM.has(d.value));
  const doneness =
    allowed.find(d => d.value === answers.doneness) ?? (forequarter ? LAMB_DONENESS[3] : LAMB_DONENESS[1]);
  const marinated = answers.seasoning === 'marinated';
  const thickCut = size.value === '4';
  // Against the doneness Weber's times are for: medium for 2 and 2.5 cm, medium-rare for 4 cm.
  const base = timedFor(size.value);
  const rarer = doneness.final < base.final;
  const finished = doneness.final > base.final;
  const name = NAMES[chop];
  const order = `${name} · ${size.cm} cm · ${doneness.label}${marinated ? ' · marinated' : ''}`;

  // Salted or marinated at least 45 minutes before they go on: the fire takes 40 of them. Salt is America's Test
  // Kitchen's 5 g a pound, as for the steak.
  const trim = `Trim the hard fat back to about 5 mm: Weber says chops with a lot of fat belong on a hotplate, not the grill.${
    chop === 'cutlet' ? '' : ' Snip through the fat edge every 2–3 cm so they don’t curl up.'
  }`;
  const prep: Step = marinated
    ? {
        title: 'Trim and marinate',
        text: `${trim} Weber’s marinade, for every 6 chops: 1 tbsp olive oil, 1 tbsp lemon juice, 1 tsp finely grated lemon rind, 1 crushed garlic clove and 1 tbsp chopped oregano, fresh or dried. Turn them in it in a shallow dish, then into the fridge while the fire gets going. Salt and pepper go on just before the grill.`,
        change: {},
        tip: 'Marinated at home, a whole chop can still be served pink. Bought already marinated or tenderised is different: food-safety advice is 75 °C in the centre, so pick well done.',
        prep: true,
        minutes: 10,
      }
    : {
        title: 'Trim and season',
        text: `${trim} Pat them dry and rub with a little oil. Salt both sides, about 5 g per 500 g of chops (a little under a level teaspoon of fine salt), and pepper them. Leave them on a plate, uncovered, while the fire gets going: at least 45 minutes before they go on.`,
        change: {},
        prep: true,
        // Lighting, spreading and preheating take fuel.wait + 10: pad the salt so it gets its 45 minutes.
        minutes: Math.max(5, 35 - fuel.wait),
      };

  const on = { food: 'chopsL', chop } as const;
  const shake = marinated
    ? 'Lift them out of the marinade, scrape off any bits of garlic (they burn), and salt and pepper them. '
    : '';
  // Loin and forequarter chops have a strip of fat that needs rendering; cutlets come trimmed.
  const fat: Step[] =
    chop === 'cutlet'
      ? []
      : [
          {
            title: 'Fat edge down first',
            text: `${shake}Stand them up on their fat ${
              forequarter ? 'edge' : 'tail'
            } over the coals, leaning on each other or held in the tongs, 1–2 minutes until it starts to melt and colour.`,
            change: { ...on, edge: true },
            minutes: 2,
            grill: '210–250 °C',
          },
        ];
  // Off the fat edge and flat: the drawings lay them down.
  const onNow = fat.length ? { edge: false } : on;
  const lead = fat.length ? 'Lay them flat' : `${shake}Lay them`;

  const [lo, hi] = size.sear;
  const side: [number, number] = [lo / 2, hi / 2];
  const sideText = `${range(side)} minutes`;
  const probeAt = `Weber’s times are for ${base.name}, so ${
    rarer ? 'start probing at the short end' : finished ? 'expect a few minutes more' : 'expect the long end'
  }.`;
  const probe = `Probe from the side into the middle of the thickest chop, clear of the bone: bone throws the reading off.`;
  const [fatLo, fatHi] = fat.length ? [1, 2] : [0, 0];
  const timesNote = `Weber’s, for ${base.name}${fat.length ? ', with the fat edge' : ''}`;

  const rest: Step = {
    title: 'Rest, then shut down',
    text: `Rest 5 minutes loosely covered; they climb about 3 °C to ${doneness.final} °C, ${doneness.label.toLowerCase()}. Then close every vent.${
      forequarter ? ' Forequarter stays juicy this far: its fat and marbling see to it.' : ''
    }`,
    change: SHUT,
    timer: { minutes: 5, label: 'Rest' },
    minutes: 5,
  };

  const offAt = {
    label: 'Off at',
    value: `${doneness.off} °C`,
    target: true,
    note: `rests to ${doneness.final} °C`,
  };
  const stats = [
    { label: 'Fuel', value: amountOf(fuel, 'medium').short },
    { label: 'Grill', value: thickCut ? 'direct, then the cool side' : 'direct, 210–250 °C' },
    { label: 'Flare-ups', value: 'lid on, cool side' },
  ];

  if (thickCut) {
    return {
      order,
      readouts: [
        offAt,
        { label: 'On the grill', value: `${8 + fatLo}–${10 + fatHi} min`, note: timesNote },
        { label: 'Each side', value: `${range(side)} min`, note: 'then the cool side' },
      ],
      stats,
      steps: [
        prep,
        lightStep(fuel, 'medium'),
        SPREAD,
        PREHEAT,
        ...fat,
        {
          title: 'Sear the first side',
          text: `${lead} over the coals, lid down, ${sideText}. ${FLARE}`,
          change: onNow,
          timer: { minutes: side[0], label: 'Sear, first side' },
          minutes: side[1],
          grill: '210–250 °C',
        },
        {
          title: 'Flip, sear the second side',
          text: `Turn them once, lid down, another ${sideText}.`,
          change: {},
          timer: { minutes: side[0], label: 'Sear, second side' },
          minutes: side[1],
          grill: '210–250 °C',
        },
        {
          title: 'Finish on the cool side',
          text: `Slide them across over the empty half, lid on with the vent above them. Weber gives 4 cm loin chops 8–10 minutes all up, which leaves about 4 here. ${probeAt} ${probe} Off at ${doneness.off} °C.`,
          change: { food: 'chopsR' },
          timer: { minutes: 4, label: 'First probe check' },
          minutes: rarer ? 4 : finished ? (doneness.final > 66 ? 10 : 7) : 5,
          target: `${doneness.off} °C`,
        },
        rest,
      ],
    };
  }

  return {
    order,
    readouts: [
      offAt,
      {
        label: 'On the grill',
        value: `${lo + fatLo}–${hi + fatHi} min`,
        note: timesNote,
      },
      { label: 'Each side', value: `${range(side)} min` },
    ],
    stats,
    steps: [
      prep,
      lightStep(fuel, 'medium'),
      SPREAD,
      PREHEAT,
      ...fat,
      {
        title: 'Sear the first side',
        text: `${lead} over the coals, lid down, ${sideText}. Weber gives a ${size.cm} cm chop ${range([lo, hi])} minutes all up, turning once. ${FLARE}`,
        change: onNow,
        timer: { minutes: side[0], label: 'Sear, first side' },
        minutes: side[1],
        grill: '210–250 °C',
      },
      {
        title: 'Flip, sear the second side',
        text: `Turn them once, lid down, another ${sideText}. ${probeAt}`,
        change: {},
        timer: { minutes: side[0], label: 'Sear, second side' },
        minutes: side[1],
        grill: '210–250 °C',
      },
      {
        title: `Probe: off at ${doneness.off} °C`,
        text: `${probe} At ${doneness.off} °C they come off. Still under? Slide them to the cool side, lid on, and probe again every minute or two.`,
        change: { food: 'chopsR' },
        minutes: rarer ? 2 : finished ? 6 : 4,
        target: `${doneness.off} °C`,
      },
      rest,
    ],
  };
}
