/**
 * A leg ham that's already cooked and smoked: a reheat and a finish. The rind
 * won't crackle on the ham (it comes off brined, steamed and wet), so it's
 * peeled, the fat is scored and glazed, and the rind can crisp in strips
 * beside it.
 *
 * Heat: Australian Pork's and Trunkey's 180 °C and Gamekeepers' 160 °C, on
 * Heat Beads' medium indirect load with the lid vent half shut. Off at 57 °C
 * and resting to 60 °C is Weber AU's cooked ham. Times to 57 °C are the USDA's
 * for a cooked bone-in ham at 163 °C (33–40 minutes a kilo at 4.5–6.4 kg, more
 * for a smaller half) and Smoked BBQ Source's 33 minutes a kilo; Australian
 * makers' 20 minutes a kilo only warms it (Gamekeepers' 2½ hours at 160 °C
 * ends at 38 °C). Just glazed is Australian Pork's hour. Glaze goes on in three
 * coats over the last 45 minutes (Weber AU), or 30 for honey (`hamglaze.ts`).
 */
import type { Answers, Question, Step, Tailored } from './cooks';
import { amountOf, lightStep, type Fuel } from './fuel';
import { HAM_GLAZES, type HamGlaze, type HamSize } from './hamglaze';
import { span } from './pork';

const SHUT = { food: null, strips: false, vents: 'closed', lv: 'closed' } as const;

const GRILL = '160–180 °C';
/** The rind's finish, once the ham's off and every vent's open. */
const GRILL_OPEN = '200 °C+';

interface Size {
  value: HamSize;
  kg: number;
  /** Minutes on the grill to 57 °C in the middle, at 160–180 °C. */
  minutes: readonly [number, number];
}

const SIZES: readonly Size[] = [
  {
    value: '3',
    kg: 3,
    minutes: [105, 135],
  },
  {
    value: '4.5',
    kg: 4.5,
    minutes: [135, 180],
  },
  {
    value: '6',
    kg: 6,
    minutes: [165, 225],
  },
  {
    value: '8',
    kg: 8,
    minutes: [195, 270],
  },
  {
    value: '10',
    kg: 10,
    minutes: [225, 300],
  },
];
const DEFAULT_SIZE = SIZES[2] as Size;

/** From this many kilos it's a whole leg; under it, a half. */
export const WHOLE_LEG_KG = 7;
const isWhole = (s: Size): boolean => s.kg >= WHOLE_LEG_KG;

/** Minutes before the end the rind goes on: a home cook's 60–90 to crisp a smoked ham's rind. */
const RIND = 90;
/** Just glazed: Australian Pork's hour, the coats going on at the end of it. */
const GLAZE_ONLY = 60;

interface Choice {
  size: Size;
  /** Heated right through, rather than glazed and served cool. */
  hot: boolean;
  smoke: boolean;
  /** Crisp the rind in strips beside the ham. */
  crisp: boolean;
  glaze: HamGlaze;
}

function choiceOf(answers: Answers): Choice {
  return {
    size: SIZES.find(s => s.value === answers.size) ?? DEFAULT_SIZE,
    hot: answers.serve !== 'cold',
    smoke: answers.smoke !== 'none',
    crisp: answers.skin !== 'skip',
    glaze: HAM_GLAZES.find(g => g.value === answers.glaze) ?? (HAM_GLAZES[0] as HamGlaze),
  };
}

const onGrill = (c: Choice): string => (c.hot ? span(...c.size.minutes) : 'about 1 h');

/* ---------- Questions ---------- */

/** The ham's questions. The size and how it's served say how long each takes, with the other answers as they are. */
export function HAM_QUESTIONS(answers: Answers): readonly Question[] {
  const c = choiceOf(answers);
  return [
    {
      key: 'size',
      label: 'How big?',
      look: 'ham',
      initial: DEFAULT_SIZE.value,
      options: SIZES.map(s => ({
        value: s.value,
        label: `${s.value} kg`,
        // Just glazed takes an hour whatever the size, so say which cut it is instead.
        note: c.hot ? onGrill({ ...c, size: s }) : isWhole(s) ? 'whole' : 'half',
      })),
    },
    {
      key: 'serve',
      label: 'Serve it how?',
      art: 'hamServe',
      options: [
        { value: 'hot', label: 'Hot right through', note: onGrill({ ...c, hot: true }) },
        { value: 'cold', label: 'Glazed, then cold', note: onGrill({ ...c, hot: false }) },
      ],
    },
    {
      key: 'skin',
      label: 'The skin?',
      art: 'hamSkin',
      options: [
        { value: 'crisp', label: 'Crisp it on the side', note: 'a salty snack' },
        { value: 'skip', label: 'Peel and skip it', note: 'just the glaze' },
      ],
    },
    {
      key: 'smoke',
      label: 'More smoke?',
      art: 'hamSmoke',
      options: [
        { value: 'one', label: 'One chunk', note: 'cherry, light' },
        { value: 'none', label: 'None', note: 'smoky already' },
      ],
    },
    {
      key: 'glaze',
      label: 'Which glaze?',
      look: 'hamGlaze',
      columns: 3,
      options: HAM_GLAZES.map(g => ({ value: g.value, label: g.label, note: g.note })),
    },
  ];
}

/* ---------- Prep ---------- */

function prepSteps(c: Choice): Step[] {
  const steps: Step[] = [
    {
      title: 'Check the label, peel off the rind',
      text: `Straight from the fridge, wrap and netting off. The label should say cooked or ready to eat; if it says pickled or uncooked, it’s raw pork and a different cook. ${
        isWhole(c.size) ? 'Cut the ring' : 'Got the hock? Cut the ring'
      } through the rind, then run the knife just under the rind round the cut face. Slide your fingers in and work them side to side: it comes off in one piece. Fingers, not a knife, so the fat stays on the ham.`,
      change: {},
      prep: true,
      diagram: { kind: 'peel', whole: isWhole(c.size) },
      minutes: 15,
    },
    {
      title: 'Score the fat in diamonds',
      text: 'A small sharp knife, cuts about 1 cm apart one way, then across them. Go halfway through the fat, about 5 mm, and stop before the pink: cut meat dries out, and the diamonds can fall off.',
      change: {},
      prep: true,
      diagram: { kind: 'score', whole: isWhole(c.size) },
      minutes: 5,
    },
    {
      title: 'Foil the bare meat, not the fat',
      text: `Press foil flat onto ${
        isWhole(c.size)
          ? 'any end where you can see pink meat'
          : 'the cut face, the flat sawn end where you can see pink meat and bone'
      }, so it doesn’t dry out. Got the hock, the skinny end? Wrap that too, so it doesn’t burn. The scored fat stays bare: that’s what browns and takes the glaze. Leave the foil on for the whole cook. Now back in the fridge until the fire’s ready.`,
      change: {},
      prep: true,
      diagram: { kind: 'foil', whole: isWhole(c.size) },
      minutes: 5,
    },
  ];
  if (c.crisp) {
    steps.push({
      title: 'Scrape and cut the rind',
      text: 'Lay the rind skin side down and scrape the soft fat off the back. Cut it into pieces about 5 × 3 cm and pat them dry. No salt: it’s cured already. Spread them on a rack in the fridge, uncovered, until they go on. Drying is what lets rind puff, so if you can, peel the ham the night before and give the rind the night.',
      change: {},
      prep: true,
      minutes: 10,
    });
  }
  return steps;
}

/** A glaze that boils down for longer than this is made before the fire's lit, not beside it. */
const QUICK = 15;

function glazePrep({ glaze, size }: Choice): Step {
  const when =
    glaze.minutes > QUICK
      ? 'Before you light up, since it needs stirring and you can’t leave it to tip hot coals; or make it the day before and keep it in the fridge.'
      : 'While the fire lights.';
  return {
    title: glaze.minutes < 10 ? 'Mix the glaze' : 'Simmer the glaze',
    text: `${when} For ${size.value} kg, ${glaze.from}’s recipe: ${glaze.amounts[size.value]}. ${glaze.method} No salt: the ham brings plenty. Set it aside, and warm it if it sets before you need it. It stays off the ham until the last ${glaze.last} minutes: that much sugar on for the whole cook burns black.`,
    change: {},
    prep: true,
    minutes: glaze.minutes,
  };
}

/* ---------- On the grill ---------- */

/** Weber's owner's guide adds 7–8 ordinary briquettes a side each hour, 4–7 of its own. */
const topUp = (fuel: Fuel): string => `${fuel.byCount ? '4–7' : '7–8'} unlit ${fuel.beads} to each basket`;

const PROBE = 'the thickest part, in the middle, clear of the bone';

const RIND_ON =
  'Lay the rind pieces skin side up on the grate beside the hock, over the tray and clear of the coals. They want 60–90 minutes to give up their fat and go stiff and golden.';

/** Hot, a probe goes in while the kettle settles, before the ham's over the heat. */
function probeStep(c: Choice): Step {
  return {
    title: 'Probe in the middle',
    text: 'While the kettle settles. Push it in from the top, through the fat, until the tip’s in the middle of the thickest part. Hit bone? Pull back a couple of centimetres: bone reads wrong. Leave it in for the whole cook. Only got an instant-read? Skip this and check the same spot when you glaze.',
    change: {},
    prep: true,
    diagram: { kind: 'probe', whole: isWhole(c.size) },
    minutes: PROBING,
  };
}
const PROBING = 5;

/** The first stretch on the grate, cold and bare, which is when smoke sticks. */
function hamOn(c: Choice, minutes: number): Step {
  const smoke = c.smoke
    ? ' Drop one fist-sized cherry chunk on the coals first, just one: the ham’s been smoked twice. Smoke sticks best to cold meat and barely goes in past 3 mm, so most of the maker’s smoke came off with the rind, and this puts a little back on the fat.'
    : ' No wood: it’s been smoked twice already.';
  return {
    title: c.smoke ? 'Ham on, with one cherry chunk' : 'Ham on',
    text: `Fat side up, over the tray, ${
      isWhole(c.size)
        ? 'lying along the gap between the baskets. Any edge over the coals gets a foil shield'
        : 'in the gap between the baskets. Rocks or tips? Wedge a ball of foil under the low side, so the top’s level and the glaze stays on'
    }.${smoke}${
      c.hot ? '' : ' You’re browning the outside, not heating the middle, so no probe.'
    }${!c.hot && c.crisp ? ` ${RIND_ON}` : ''} Lid on, vent over the ham.`,
    change: {
      food: 'ham',
      ham: c.size.kg,
      coat: 'plain',
      char: 0.05,
      chunks: c.smoke,
      strips: !c.hot && c.crisp,
    },
    diagram: { kind: 'sit', whole: isWhole(c.size) },
    timer: { minutes, label: c.hot ? 'Turn and top up' : 'First coat' },
    minutes,
    grill: GRILL,
  };
}

const LIFT_TITLES = ['Turn it, feed the fire', 'Turn it again, feed the fire', 'Feed the fire once more'] as const;

/** Lid lifts between the ham going on and the glaze: turn it end for end, top up the fuel and the tray. */
function lifts(c: Choice, fuel: Fuel, stretches: readonly number[]): Step[] {
  return stretches.map((minutes, i): Step => {
    const last = i === stretches.length - 1;
    const rind = last && c.crisp;
    return {
      title: rind ? 'Rind on beside it, feed the fire' : (LIFT_TITLES[i] ?? 'Feed the fire'),
      text: `Be quick with the lid. ${rind ? `${RIND_ON} ` : ''}Turn the ham end for end so both sides face each fire, add ${topUp(
        fuel
      )} through the hinged sides, and top the tray up with warm water if it’s low. Fat browning too fast? Lay a sheet of foil over it.${
        last ? ` The glaze goes on once the probe reads about ${coatAt(c.glaze)}.` : ''
      }`,
      change: { chunks: false, char: 0.1 + 0.05 * i, ...(rind ? { strips: true } : {}) },
      timer: { minutes, label: last ? 'Glaze check' : 'Turn and top up' },
      minutes,
      grill: GRILL,
    };
  });
}

/** What the middle reads when the first coat goes on: it climbs about 5 °C in the 15 minutes honey waits. */
const coatAt = (glaze: HamGlaze): string => (glaze.honey ? '50 °C' : '45 °C');

function glazeSteps(c: Choice): Step[] {
  const { last, honey } = c.glaze;
  const between = last / 3;
  const grill = honey ? 'about 160 °C' : GRILL;
  const diagram = { kind: 'glaze', whole: isWhole(c.size), every: between } as const;
  return [
    {
      title: 'First coat of glaze',
      text: `${
        c.hot
          ? `At about ${coatAt(c.glaze)} inside, with about ${last} minutes to go`
          : 'The fat’s warm and starting to shine'
      }: brush a thin coat over all the fat and into the cuts. Lid on, ${between} minutes. Thin coats set into a crust; one thick one slides off into the tray.${
        honey
          ? ' Honey browns sooner than brown sugar, so this one goes on later, in quicker coats, with the grate held near 160 °C: running hotter, ease the bottom vents.'
          : ''
      }`,
      change: { coat: 'sweet', char: 0.35 },
      diagram,
      timer: { minutes: between, label: 'Second coat' },
      minutes: between,
      grill,
    },
    {
      title: 'Two more coats, then off',
      text: `Another coat now and one more in ${between} minutes, lid on between. ${
        c.hot
          ? `Probe ${PROBE}: off at 57 °C. It climbs 3–6 °C as it rests, to the 60 °C Weber reheats a cooked ham to. It’s cooked already, so every degree past that only dries it. There early? Take it off: it sits happily under foil for up to an hour.`
          : 'Off when the fat’s golden and sticky and the edges of the diamonds are dark. The middle’s still fridge-cold, and that’s the idea: it’s safe cold, and nothing dries out.'
      } Any patch going black gets a bit of foil.`,
      change: { char: 0.6, chunks: false },
      diagram,
      timer: { minutes: between, label: 'Third coat' },
      minutes: last - between,
      grill,
      target: c.hot ? '57 °C' : 'Golden',
    },
  ];
}

function finishSteps(c: Choice): Step[] {
  const rest = c.hot ? 20 : 10;
  const resting = c.hot
    ? 'Ham onto a board, foil loosely over it, 20 minutes'
    : 'Ham onto a board, uncovered, 10 minutes for the glaze to set';
  const carve = `Slice down at a slight angle from the end away from the hock, as thin as you like, and stop at the bone. ${
    c.hot
      ? 'Eat it hot. Within 2 hours of it coming off, take the rest off the bone into shallow containers and get it in the fridge.'
      : 'Only carve what you’ll eat: the rest goes straight back in the fridge in one piece, within 2 hours of when it came out.'
  } Close every vent.`;
  if (!c.crisp) {
    return [
      {
        title: 'Rest, carve, shut down',
        text: `${resting}. ${carve}`,
        change: SHUT,
        timer: { minutes: rest, label: 'Rest' },
        minutes: rest + 10,
      },
    ];
  }
  return [
    {
      title: 'Ham off, finish the rind',
      text: `${resting}. Spread the rind over the middle of the grate, every vent wide open, lid on, 10 minutes: hotter now, so it blisters. Still bendy? A minute or two right over a basket, lid off, turning with tongs: it goes from golden to burnt in seconds. It crisps up more as it cools.`,
      change: { food: 'rind', strips: false, lv: 'open', char: 0.95 },
      timer: { minutes: 10, label: 'Rind' },
      minutes: rest,
      grill: GRILL_OPEN,
    },
    {
      title: 'Carve, then shut down',
      text: carve,
      change: SHUT,
      minutes: 10,
    },
  ];
}

/* ---------- The cook ---------- */

/** The minutes before the glaze, cut into stretches of about an hour to 95 minutes, to the nearest 5. */
function stretchesOf(before: number): number[] {
  const n = Math.ceil(before / 95);
  const each = Math.floor(before / n / 5) * 5;
  return Array.from({ length: n }, (_, i) => (i === 0 ? before - each * (n - 1) : each));
}

/** The ham's steps, numbers and order for its answers. */
export function hamCook(answers: Answers, fuel: Fuel): Tailored {
  const c = choiceOf(answers);
  const light = lightStep(fuel, 'baskets');
  const glaze = glazePrep(c);
  const ahead = glaze.minutes > QUICK;
  const total = c.hot ? c.size.minutes[1] : GLAZE_ONLY;
  // Hot, the last lift comes 90 minutes before the end: the rind's time, and the glaze after it.
  const stretches = c.hot ? [...stretchesOf(total - RIND), RIND - c.glaze.last] : [total - c.glaze.last];
  const [first = 15, ...rest] = stretches;

  return {
    order: [
      `${isWhole(c.size) ? 'Whole' : 'Half'} leg, ${c.size.value} kg`,
      c.hot ? 'hot through' : 'served cold',
      c.glaze.name,
      ...(c.crisp ? ['rind on the side'] : []),
    ].join(' · '),
    readouts: [
      c.hot
        ? { label: 'Off at', value: '57 °C', target: true, note: 'rests to 60 °C' }
        : { label: 'Off when', value: 'Golden', target: true, note: 'the middle stays cold' },
      { label: 'On the grill', value: onGrill(c) },
      { label: 'Grill', value: GRILL },
    ],
    stats: [
      { label: 'Fuel', value: amountOf(fuel, 'baskets').short },
      { label: 'Grill', value: `${GRILL}, lid vent half` },
      { label: 'Drip tray', value: 'yes, with water in it' },
    ],
    steps: [
      ...prepSteps(c),
      ...(ahead ? [glaze, light] : [{ ...light, minutes: light.minutes - glaze.minutes }, glaze]),
      {
        title: 'A basket each side, water between',
        text: `Split the chimney evenly, half into each Char-Basket: ${
          fuel.byCount ? '18–20 briquettes' : 'about 1.5 kg'
        } a side, filled level with the basket’s rim and not heaped over it. Go by the rim, not by counting layers. Push the baskets against the wall on opposite sides. A foil tray on the charcoal grate between them, with 2 cups of warm water in it: it catches the fat and the glaze so they don’t burn, and keeps the air moist.`,
        change: { chim: null, coals: 'b2', fill: 'level', pan: 'dripWater' },
        minutes: 5,
      },
      {
        title: `Grate on, settle at ${GRILL}`,
        text: `Grate handles over the baskets. Lid on, vent over the middle, every vent open for 5 minutes, then brush the grate and close the lid vent halfway. Aim for ${GRILL} at the grate: hot enough to brown a glaze, gentle enough not to dry a ham that’s already cooked. Too hot? Ease the bottom vents. Too cool? Open the lid vent.`,
        change: { grate: true, lid: 'on', vent: 'c', lv: 'half' },
        timer: { minutes: 5, label: 'Preheat' },
        minutes: c.hot ? 10 - PROBING : 10,
        grill: GRILL,
      },
      ...(c.hot ? [probeStep(c)] : []),
      hamOn(c, first),
      ...lifts(c, fuel, rest),
      ...glazeSteps(c),
      ...finishSteps(c),
    ],
  };
}

/* ---------- What the page says under the cook ---------- */

export interface HamRow {
  title: string;
  /** The answer in a word or two. */
  verdict: string;
  text: string;
}

/** What's possible with a cooked ham's skin, fat and smoke, answered plainly. */
export const HAM_SKIN: readonly HamRow[] = [
  {
    title: 'Crackling on the ham',
    verdict: 'No',
    text: 'The rind has been brined, smoked and cooked, so it’s wet and rubbery. Boiled rind is about 64% water and puffs best dried to 12–15%. Doing that on the ham takes about an hour at 240 °C, which dries out the meat. The kettle hams you see crackle are raw pickled pork, or sold as crackling ham.',
  },
  {
    title: 'The rind, peeled and crisped',
    verdict: 'Sort of',
    text: 'Scraped, dried and cooked in pieces, it goes crisp at the edges and chewy in the middle, like very salty bacon rind. Some pieces blister, some don’t. A snack while you carve, not a roast pork crackling.',
  },
  {
    title: 'The fat, scored and glazed',
    verdict: 'Yes',
    text: 'This is the crust to go for. With the rind off, the cuts open, the edges brown and three thin coats of glaze set sticky.',
  },
  {
    title: 'More smoke',
    verdict: 'A little',
    text: 'One chunk of cherry or apple at the start, while the ham’s cold. Smoke stays in the outside few millimetres, and most of the maker’s came off with the rind. Skip hickory, mesquite and ironbark: on a ham smoked twice they turn harsh.',
  },
];

/** Every glaze with its amounts for the size picked, to compare them and to shop from. */
export function hamGlazeRows(answers: Answers): readonly HamRow[] {
  const { size } = choiceOf(answers);
  return HAM_GLAZES.map(g => ({
    title: g.label,
    verdict: g.kind,
    text: `${g.taste} ${g.amounts[size.value].charAt(0).toUpperCase()}${g.amounts[size.value].slice(1)}. ${g.method} On for the last ${g.last} minutes.`,
  }));
}

/** Keeping a ham, before and after it's been on the grill. */
export const HAM_KEEP: readonly HamRow[] = [
  {
    title: 'Before you cook it',
    verdict: 'Use-by date',
    text: 'In its wrap in the fridge, 5 °C or colder. Once opened, in a ham bag or clean pillowcase soaked in 2 parts water to 1 part white vinegar and wrung out, soaked again every 3 days: up to 2 weeks, or less if the label says so.',
  },
  {
    title: 'Once it’s been on the grill',
    verdict: '2–3 days',
    text: 'In the fridge within 2 hours. Heated right through, take it off the bone into shallow containers: a big hot piece cools too slowly to be safe. Just glazed, it can stay on the bone, but the two weeks above is for a ham that hasn’t been heated.',
  },
  {
    title: 'The rest',
    verdict: 'Freeze it',
    text: 'Sliced flat in meal-sized bags, the same day. Best within 1–2 months. The bone too, for soup.',
  },
  {
    title: 'Reheating leftovers',
    verdict: '75 °C',
    text: 'Steaming hot right through, once only. Anyone pregnant, over 70 or with a weak immune system should have all their ham this way, on the day too.',
  },
];
