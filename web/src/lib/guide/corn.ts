/**
 * Corn on the cob, husked or in the husk, on a two-zone fire at medium. Times
 * are Weber's: husked cobs over direct medium heat for 10–15 minutes (Weber AU's
 * Mexican corn cobs), a quarter turn every 3 minutes (Weber AU's street corn
 * salad); in the husk about 25 minutes over the coals, turning 3 times (Weber
 * AU; shown as 25–30, for the 5 more minutes the check can call for), or 35–40
 * minutes beside them at indirect medium (Weber's grill masters). Soaking only
 * helps dry husks: The Kitchn and Epicurious found it changed nothing for fresh
 * ones, and Food Network soaks only husks that are dry or yellowing. The
 * chilli-lime butter is Weber's chipotle-lime butter.
 */
import type { Answers, Question, Step, Tailored } from './cooks';
import { amountOf, lightStep, type Fuel } from './fuel';

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;
/** Weber AU's direct medium heat for corn, and its indirect medium. */
const DIRECT = '180–230 °C';
const INDIRECT = '190–230 °C';

const HUSK: Question = {
  key: 'husk',
  label: 'Husk on or off?',
  art: 'husk',
  options: [
    { value: 'off', label: 'Husk off', note: '10–15 min' },
    { value: 'on', label: 'In the husk' },
  ],
};

const ZONE: Question = {
  key: 'zone',
  label: 'Which side?',
  art: 'zone',
  options: [
    { value: 'direct', label: 'Over the coals', note: 'husk blackens' },
    { value: 'indirect', label: 'Beside them', note: 'husk stays green' },
  ],
};

const SOAK: Question = {
  key: 'soak',
  label: 'Soak the husks?',
  art: 'soak',
  options: [
    { value: 'no', label: 'Straight on', note: 'green husks' },
    { value: 'yes', label: 'Soak an hour', note: 'dry husks' },
  ],
};

const BUTTER: Question = {
  key: 'butter',
  label: 'What goes on?',
  art: 'butter',
  options: [
    { value: 'plain', label: 'Plain butter', note: 'salt after' },
    { value: 'chilli', label: 'Chilli-lime', note: 'flavoured butter' },
  ],
};

/** The corn's questions: in the husk, it asks where on the grate and whether to soak. */
export function CORN_QUESTIONS(answers: Answers): readonly Question[] {
  // In the husk's time hangs on where on the grate it goes.
  const husk: Question = {
    ...HUSK,
    options: HUSK.options.map(o =>
      o.value === 'on' ? { ...o, note: answers.zone === 'indirect' ? '35–40 min' : '25–30 min' } : o
    ),
  };
  return answers.husk === 'on' ? [husk, ZONE, SOAK, BUTTER] : [husk, BUTTER];
}

const BUTTER_MASH =
  'Soften 85 g of unsalted butter and mash in 3 tbsp finely chopped coriander, 2 tsp finely grated lime zest, 2 tsp honey, 1 tsp minced chipotle in adobo (from a tin), ½ tsp salt and ⅛ tsp ground black pepper. Enough for 4 cobs. It keeps a day in the fridge; let it soften again before it goes on.';

/** The corn's steps, numbers and order for its answers. */
export function cornCook(answers: Answers, fuel: Fuel): Tailored {
  const husk = answers.husk === 'on';
  const indirect = husk && answers.zone === 'indirect';
  const grill = indirect ? INDIRECT : DIRECT;
  const soak = husk && answers.soak === 'yes';
  const chilli = answers.butter === 'chilli';
  const butter = chilli
    ? 'Spread on the rest of the chilli-lime butter and serve with lime wedges.'
    : 'Roll them in soft butter, then salt them now: on before the grill, salt dries corn out.';

  const prep: Step[] = [];
  if (chilli) {
    prep.push({ title: 'Mash the chilli-lime butter', text: BUTTER_MASH, change: {}, prep: true, minutes: 10 });
  }
  if (!husk) {
    prep.push({
      title: 'Shuck the corn',
      text: `Pull off the husks and silk; a dry tea towel rubs away the last strands. ${
        chilli
          ? 'Spread each cob thinly with 1–2 tsp of the chilli-lime butter, as Weber does: its pinch of salt is fine, just add no more. Keep the rest for after.'
          : 'Rub each cob with a little olive oil and pepper. Hold the salt until it’s off the grill.'
      }`,
      change: {},
      prep: true,
      minutes: 10,
    });
  } else if (soak) {
    prep.push({
      title: 'Trim and soak the cobs',
      text: 'Snip the silk off the tips and pull away any loose, dry outer leaves. Into cold water, a plate on top to hold them under, for at least an hour: light the chimney half way through. Shake them off before they go on.',
      change: {},
      prep: true,
      minutes: 30,
    });
  } else {
    prep.push({
      title: 'Trim the silk',
      text: 'Bright green husks wrapped tight are fresh enough to go straight on: soaking them changes nothing. Snip the silk off the tips and pull away any loose, dry outer leaves; the rest of the husk steams the corn.',
      change: {},
      prep: true,
      minutes: 5,
    });
  }

  const fire: Step[] = [
    lightStep(fuel, 'medium'),
    {
      title: 'Spread over one half',
      text: `Pour and spread them over one half of the charcoal grate. The empty half is the cool side: ${
        indirect ? 'the corn cooks there.' : 'somewhere to move a cob that’s charring too fast.'
      }`,
      change: { chim: null, coals: 'bank' },
      minutes: 2,
    },
    {
      title: 'Grate on, lid on, preheat',
      text: `Every vent open, the lid vent turned over the ${
        indirect ? 'empty side' : 'coals'
      }, where the corn goes. 5–10 minutes to ${grill} on the lid thermometer, then brush the grate.`,
      change: { grate: true, lid: 'on', vent: indirect ? 'r' : 'l' },
      timer: { minutes: 5, label: 'Preheat' },
      minutes: 8,
      grill,
    },
  ];

  /** Four sides, a quarter turn at a time, so every side browns; the first puts the corn on. */
  const sides = (minutes: number, food: 'cornL' | 'huskL', first: { title: string; text: string }): Step[] =>
    [
      first,
      { title: 'Quarter turn', text: 'Tongs, a quarter turn each, lid straight back on.' },
      { title: 'Another quarter turn', text: 'Same again: the third side down.' },
      { title: 'Last side', text: 'The fourth side down.' },
    ].map((side, i) => ({
      ...side,
      change: i === 0 ? { food, char: 0.2 } : { char: 0.2 + i * 0.2 },
      timer: { minutes, label: i === 3 ? 'Last side' : 'Quarter turn' },
      minutes,
      grill,
    }));

  const peel: Step = {
    title: 'Peel one back to check',
    text: `At ${indirect ? '35' : '25'} minutes, gloves on: peel the husk back on one cob. The kernels should be hot, bright and tender when you press them. Not yet? Fold the husk back and give them 5 more minutes.`,
    change: { char: indirect ? 0.45 : 0.95 },
    minutes: 3,
  };
  const shuck: Step = {
    title: 'Rest, then shuck',
    text: `Rest them 5 minutes, until you can hold one in a tea towel. Pull the husk and silk down together from the tip and snap them off at the stalk, or keep the husk folded back as a handle. ${butter} Close every vent.`,
    change: SHUT,
    timer: { minutes: 5, label: 'Rest' },
    minutes: 5,
  };

  const cook: Step[] = !husk
    ? [
        ...sides(3, 'cornL', {
          title: 'Corn on over the coals',
          text: 'Cobs across the bars, over the coals. Lid on, and a quarter turn every 3 minutes. They should pop and brown in spots; one blackening ahead of the rest goes to the cool side.',
        }),
        {
          title: 'Check for brown and tender',
          text: 'About 12 minutes in: browned in spots all round, and a kernel pressed with a fingernail is plump and bursts. Paler ones get another minute or two over the coals.',
          change: { char: 0.95 },
          minutes: 2,
        },
        { title: 'Butter, salt, eat', text: `Off the grill. ${butter} Close every vent.`, change: SHUT, minutes: 3 },
      ]
    : indirect
      ? [
          {
            title: 'Corn on the cool side',
            text: 'Husks and all, side by side on the empty half, away from the coals. Lid on with the vent over them, and leave them be: the husks steam the kernels without burning.',
            change: { food: 'huskR', char: 0.15 },
            timer: { minutes: 18, label: 'Turn the corn' },
            minutes: 18,
            grill,
          },
          {
            title: 'Turn them over',
            text: 'Roll each cob over, and swap the ones nearest the coals with the ones furthest away. Lid back on.',
            change: { char: 0.3 },
            timer: { minutes: 17, label: 'Check the corn' },
            minutes: 17,
            grill,
          },
          peel,
          shuck,
        ]
      : [
          ...sides(6, 'huskL', {
            title: 'Corn on, husks and all',
            text: 'Cobs across the bars, over the coals. Lid on, and a quarter turn about every 6 minutes. The outer leaves blacken and smoke: that’s fine, the kernels steam inside.',
          }),
          peel,
          shuck,
        ];

  const time = husk ? (indirect ? '35–40 min' : '25–30 min') : '10–15 min';
  return {
    order: [
      husk ? 'In the husk' : 'Husk off',
      indirect ? 'beside the coals' : 'over the coals',
      ...(soak ? ['soaked'] : []),
      chilli ? 'chilli-lime butter' : 'butter and salt',
    ].join(' · '),
    readouts: [
      { label: 'On the grill', value: time, target: true },
      { label: 'Grill', value: grill },
      { label: 'Turn', value: husk ? (indirect ? 'once, half way' : 'every 6 min') : 'every 3 min' },
    ],
    stats: [
      { label: 'Fuel', value: amountOf(fuel, 'medium').short },
      { label: 'Grill', value: indirect ? 'indirect medium, lid on' : 'direct medium, lid on' },
      { label: 'Done when', value: husk ? 'kernels plump, tender' : 'browned in spots' },
    ],
    steps: [...prep, ...fire, ...cook],
  };
}
