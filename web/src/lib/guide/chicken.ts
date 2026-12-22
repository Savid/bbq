/**
 * Chicken, every way it goes on a kettle: the whole bird, spatchcocked, or
 * pieces, each plain, marinated or crumbed. The cut sets the fire: a whole
 * bird roasts between two baskets; bone-in pieces and anything crumbed sit on
 * the cool side of one basket; boneless pieces grill hot and fast over half a
 * grate of coals. Times are Weber Australia's poultry guide and recipes; the
 * take-off temperature is the Food Safety Information Council's 75 °C, in the
 * thickest part, with dark meat taken further for tenderness if you like
 * (America's Test Kitchen). A sweet marinade keeps the chicken off the coals
 * until a short glaze at the end; a crumb never goes over them.
 */
import type { Food, KettleState } from './kettle';
import type { Answers, Option, Question, Step, Tailored } from './cooks';
import { amountOf, lightStep, type Fuel, type Load } from './fuel';

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

/** Overnight in the fridge, planned as 12 hours from seasoning to the next step. */
const OVERNIGHT = 12 * 60;

type CutKey =
  'whole' | 'spatchcock' | 'wings' | 'drumsticks' | 'marylands' | 'thighs' | 'fillets' | 'breast' | 'tenders';

type Prefix = 'spatch' | 'wings' | 'drums' | 'maryl' | 'thighs' | 'fillets' | 'breast' | 'tenders';

interface Cut {
  value: CutKey;
  label: string;
  /** What the steps call them. */
  name: string;
  kind: 'bird' | 'bone' | 'boneless';
  /** Dark meat gets more tender past 75 °C. */
  dark: boolean;
  /** The drawings' food, before L (over the coals) or R (the cool side); a whole bird is `chicken`. */
  food?: Prefix;
  /** Where the probe goes. */
  probe: string;
}

const CUTS: readonly Cut[] = [
  {
    value: 'whole',
    label: 'Whole',
    name: 'chicken',
    kind: 'bird',
    dark: false,
    probe: 'the inner thigh near the breast, not touching bone',
  },
  {
    value: 'spatchcock',
    label: 'Spatchcock',
    name: 'chicken',
    kind: 'bird',
    dark: false,
    food: 'spatch',
    probe: 'the inner thigh near the breast, not touching bone',
  },
  {
    value: 'wings',
    label: 'Wings',
    name: 'wings',
    kind: 'bone',
    dark: true,
    food: 'wings',
    probe: 'the thickest drumette, not touching bone',
  },
  {
    value: 'drumsticks',
    label: 'Drumsticks',
    name: 'drumsticks',
    kind: 'bone',
    dark: true,
    food: 'drums',
    probe: 'the meatiest part of the biggest drumstick, from the side, not touching bone',
  },
  {
    value: 'marylands',
    label: 'Marylands',
    name: 'marylands',
    kind: 'bone',
    dark: true,
    food: 'maryl',
    probe: 'the thickest part of the thigh, not touching bone',
  },
  {
    value: 'thighs',
    label: 'Thighs',
    name: 'thighs',
    kind: 'bone',
    dark: true,
    food: 'thighs',
    probe: 'the thickest thigh, not touching bone',
  },
  {
    value: 'fillets',
    label: 'Thigh fillets',
    name: 'thigh fillets',
    kind: 'boneless',
    dark: true,
    food: 'fillets',
    probe: 'the side of the thickest fillet, to its middle',
  },
  {
    value: 'breast',
    label: 'Breast',
    name: 'breasts',
    kind: 'boneless',
    dark: false,
    food: 'breast',
    probe: 'the side of the thickest breast, to its middle',
  },
  {
    value: 'tenders',
    label: 'Tenderloins',
    name: 'tenderloins',
    kind: 'boneless',
    dark: false,
    food: 'tenders',
    probe: 'the side of the thickest tenderloin, to its middle',
  },
];

type Prep = 'plain' | 'marinated' | 'crumbed';

/** What the answers come to, each checked: a stored answer the cut doesn't take falls back. */
interface Choice {
  cut: Cut;
  prep: Prep;
  sweet: boolean;
  night: boolean;
  /** Dark meat taken on to tender. */
  tender: boolean;
  large: boolean;
}

/** A crumb won't stay on a whole bird's skin, so the birds are plain or marinated. */
const prepsFor = (cut: Cut): readonly Prep[] =>
  cut.kind === 'bird' ? ['plain', 'marinated'] : ['plain', 'marinated', 'crumbed'];

/** A crumbed piece cooks until the crumb's golden, past where the docket would ask. */
const asksDone = (c: Pick<Choice, 'cut' | 'prep'>): boolean => c.cut.dark && c.prep !== 'crumbed';

function choiceOf(answers: Answers): Choice {
  const cut = CUTS.find(c => c.value === answers.cut) ?? (CUTS[0] as Cut);
  const prep = prepsFor(cut).find(p => p === answers.prep) ?? 'plain';
  return {
    cut,
    prep,
    sweet: prep === 'marinated' && answers.sugar === 'sweet',
    night: prep !== 'crumbed' && answers.season === 'night',
    tender: asksDone({ cut, prep }) ? answers.done !== 'safe' : cut.dark && prep === 'crumbed',
    large: answers.size === 'large',
  };
}

/** Where the fire goes: two baskets round a whole bird, one basket beside pieces, or half a grate under boneless. */
type Setup = 'two' | 'one' | 'half';

function setupOf(c: Choice): Setup {
  if (c.cut.value === 'whole') return 'two';
  return c.cut.kind === 'boneless' && c.prep !== 'crumbed' ? 'half' : 'one';
}

const GRILL: Record<Setup, string> = { two: '190–230 °C', one: '190–220 °C', half: '200–230 °C' };

/** The take-off temperature. */
function offAt(c: Choice): string {
  if (!c.tender) return '75 °C';
  return c.cut.value === 'wings' ? '77–80 °C' : '80–85 °C';
}

/**
 * Minutes on the cool side for a bone-in piece, before any crisp over the
 * coals. Weber AU: wings 25–35 minutes indirect, drumsticks and marylands
 * 25–35, bone-in thighs 20–30, each after 3–5 minutes direct; marinated
 * drumsticks 40–50 indirect; crumbed marylands an hour. Tender dark meat gets
 * 10 minutes more (ATK takes drumsticks to 85 °C in about 50).
 */
const BONE_MINUTES: Record<
  'wings' | 'drumsticks' | 'marylands' | 'thighs',
  Record<'plain' | 'sweet' | 'crumbed', number>
> = {
  wings: { plain: 30, sweet: 35, crumbed: 40 },
  drumsticks: { plain: 30, sweet: 40, crumbed: 50 },
  marylands: { plain: 30, sweet: 45, crumbed: 60 },
  thighs: { plain: 25, sweet: 40, crumbed: 45 },
};

function boneMinutes(c: Choice): number {
  const by = BONE_MINUTES[c.cut.value as keyof typeof BONE_MINUTES];
  const base = c.prep === 'crumbed' ? by.crumbed : c.sweet ? by.sweet : by.plain;
  return base + (c.tender && c.prep !== 'crumbed' ? 10 : 0);
}

/**
 * Boneless pieces: Weber AU grills 115 g thigh fillets 8–10 minutes direct
 * medium, a 175–225 g breast 10–12, and a 100 g tenderloin about 6, turning
 * once. Sweet, most of that is on the cool side and the coals only finish
 * them. Crumbed, they bake on the cool side like RecipeTin Eats' crumbed
 * tenders: 15–20 minutes, thigh fillets a little longer.
 */
const BONELESS: Record<
  'fillets' | 'breast' | 'tenders',
  { side: number; on: string; sweet: [number, number]; crumbed: number; crumbedOn: string }
> = {
  fillets: { side: 4, on: '8–10 min', sweet: [8, 3], crumbed: 11, crumbedOn: '20–25 min' },
  breast: { side: 5, on: '10–12 min', sweet: [10, 4], crumbed: 8, crumbedOn: '15–20 min' },
  tenders: { side: 3, on: 'about 6 min', sweet: [4, 2], crumbed: 8, crumbedOn: '15–20 min' },
};

/** What the readout says for the time on the grill. */
function onGrill(c: Choice): string {
  switch (c.cut.kind) {
    case 'bird':
      if (c.cut.value === 'whole') return c.large ? '1¼–1½ h' : '1–1¼ h';
      return c.large ? '1–1¼ h' : '50–60 min';
    case 'bone': {
      const m = boneMinutes(c);
      // Plain or savoury pieces crisp over the coals for 5 more.
      return c.prep === 'plain' || (c.prep === 'marinated' && !c.sweet)
        ? `${m}–${m + 10} min`
        : `${m - 5}–${m + 5} min`;
    }
    case 'boneless': {
      const b = BONELESS[c.cut.value as keyof typeof BONELESS];
      if (c.prep === 'crumbed') return b.crumbedOn;
      if (c.sweet) return `${b.sweet[0] + b.sweet[1]}–${b.sweet[0] + b.sweet[1] + 3} min`;
      return c.tender ? `${b.side * 2 + 2}–${b.side * 2 + 4} min` : b.on;
    }
  }
}

/* ---------- Questions ---------- */

const CUT_QUESTION: Question = {
  key: 'cut',
  label: 'Which cut?',
  look: 'piece',
  columns: 3,
  options: CUTS.map(c => ({ value: c.value, label: c.label })),
};

const PREP_OPTIONS: Record<Prep, Option> = {
  plain: { value: 'plain', label: 'Plain', note: 'salt + oil' },
  marinated: { value: 'marinated', label: 'Marinated', note: 'in the fridge' },
  crumbed: { value: 'crumbed', label: 'Crumbed', note: 'panko' },
};

const SIZE: Question = {
  key: 'size',
  label: 'How big is the bird?',
  art: 'bird',
  options: [
    { value: 'small', label: 'Under 2 kg' },
    { value: 'large', label: '2–2.5 kg' },
  ],
};

const SUGAR: Question = {
  key: 'sugar',
  label: 'Sugar in it?',
  art: 'sugar',
  options: [
    { value: 'savoury', label: 'No sugar', note: 'lemon, yoghurt' },
    { value: 'sweet', label: 'Sweet', note: 'honey, soy, BBQ' },
  ],
};

/** Hours in the marinade on the day: a whole bird takes longer than pieces, and boneless pieces less. */
const marinateHours = (cut: Cut): number => (cut.kind === 'bird' ? 4 : cut.kind === 'bone' ? 2 : 1);

function seasonWhen(c: Choice): Question {
  const marinated = c.prep === 'marinated';
  return {
    key: 'season',
    label: marinated ? 'Marinate when?' : 'Season when?',
    art: 'season',
    initial: 'day',
    options: [
      { value: 'night', label: 'Night before', note: 'overnight' },
      {
        value: 'day',
        label: 'On the day',
        note: marinated ? `${marinateHours(c.cut)} h before` : 'just before',
      },
    ],
  };
}

const done = (wings: boolean): Question => ({
  key: 'done',
  label: 'How do you like them?',
  art: wings ? 'probe' : 'probeLeg',
  options: [
    { value: 'tender', label: 'Tender', note: wings ? '77–80 °C' : '80–85 °C' },
    { value: 'safe', label: 'Just done', note: '75 °C' },
  ],
});

/**
 * The chicken's questions: the cut, then what's on it, then only what that
 * changes. Each cut's note is its time on the grill with the other answers as
 * they are.
 */
export function CHICKEN_QUESTIONS(answers: Answers): readonly Question[] {
  const c = choiceOf(answers);
  const questions: Question[] = [
    {
      ...CUT_QUESTION,
      options: CUT_QUESTION.options.map(o => ({ ...o, note: onGrill(choiceOf({ ...answers, cut: o.value })) })),
    },
    { key: 'prep', label: 'What’s on it?', look: 'coat', options: prepsFor(c.cut).map(p => PREP_OPTIONS[p]) },
  ];
  if (c.cut.kind === 'bird') {
    questions.push({
      ...SIZE,
      options: SIZE.options.map(o => ({ ...o, note: onGrill({ ...c, large: o.value === 'large' }) })),
    });
  }
  if (c.prep === 'marinated') questions.push(SUGAR);
  if (c.prep !== 'crumbed') questions.push(seasonWhen(c));
  if (asksDone(c)) questions.push(done(c.cut.value === 'wings'));
  return questions;
}

/* ---------- The fire ---------- */

/** How much fire each setup takes: two baskets level, one heaped, or a chimney just under full for half the grate. */
const LOAD: Record<Setup, Load> = { two: 'baskets', one: 'basket', half: 'medium' };

function light(setup: Setup, fuel: Fuel): Step {
  const step = lightStep(fuel, LOAD[setup]);
  // Both baskets take a few minutes more to pour and settle.
  return setup === 'two' ? { ...step, minutes: fuel.wait + 3 } : step;
}

const POUR: Record<Setup, Step> = {
  two: {
    title: 'A basket each side, tray between',
    text: 'Pour into both Char-Baskets and push them against the wall on opposite sides. A foil drip tray goes on the charcoal grate in the middle.',
    change: { chim: null, coals: 'b2', fill: 'level', pan: 'dripC' },
    minutes: 5,
  },
  one: {
    title: 'One basket, one drip tray',
    text: 'Pour into one Char-Basket against the wall. An empty foil tray on the other side catches the fat: fewer flare-ups, cleaner kettle.',
    change: { chim: null, coals: 'b1', fill: 'heaped', pan: 'dripR' },
    minutes: 3,
  },
  half: {
    title: 'Spread over one half',
    text: 'Pour and spread them over one half of the charcoal grate. The empty half is where the chicken goes if it flares or browns too fast.',
    change: { chim: null, coals: 'bank' },
    minutes: 2,
  },
};

const OIL_GRATE = 'Wipe the bars with an oiled paper towel held in tongs, so the chicken lets go.';

function preheat(setup: Setup, crumbed: boolean): Step {
  switch (setup) {
    case 'two':
      return {
        title: 'Grate on, lid on, preheat',
        text: 'Grate handles over the baskets, so the hinged sides sit above the coals. Lid on with the vent centred over the middle, not over a basket. 5–10 minutes, then brush.',
        change: { grate: true, lid: 'on', vent: 'c' },
        timer: { minutes: 5, label: 'Preheat' },
        minutes: 10,
        grill: GRILL.two,
      };
    case 'one':
      return {
        title: 'Grate on, lid on, preheat',
        text: `A hinged side of the grate over the basket, so you can add coals later. 5–10 minutes, both vents open, lid vent over the empty side, then brush.${
          crumbed ? ` ${OIL_GRATE} A crumb sticks to a dry grate.` : ''
        }`,
        change: { grate: true, lid: 'on' },
        timer: { minutes: 5, label: 'Preheat' },
        minutes: 10,
        grill: GRILL.one,
      };
    case 'half':
      return {
        title: 'Grate on, lid on, preheat',
        text: `Every vent fully open, lid vent turned over the empty side. 5–10 minutes to about 200–230 °C, Weber’s direct medium heat, then brush the grate. ${OIL_GRATE}`,
        change: { grate: true, lid: 'on' },
        timer: { minutes: 5, label: 'Preheat' },
        minutes: 8,
        grill: GRILL.half,
      };
  }
}

/* ---------- Prep ---------- */

const SPATCHCOCK =
  'Breast side down, cut out the backbone with poultry shears, then turn it over and press hard on the breastbone so it lies flat.';

/** Getting the cut ready before anything goes on it. */
function shape(c: Choice): string {
  switch (c.cut.value) {
    case 'spatchcock':
      return `${SPATCHCOCK} `;
    case 'breast':
      return c.prep === 'crumbed'
        ? 'Butterfly each breast and pound it to an even 1 cm between two sheets of baking paper. '
        : 'Pound the thick end between two sheets of baking paper so each breast is an even 2 cm. ';
    default:
      return '';
  }
}

const SUGAR_ASIDE =
  'Spoon a few tablespoons into a clean jar first: that’s the glaze. Marinade the raw chicken sat in never goes on the cooked chicken.';

function prepSteps(c: Choice): Step[] {
  const { cut } = c;
  const it = cut.kind === 'bird' ? 'it' : 'them';
  if (c.prep === 'crumbed') {
    const toast =
      cut.kind === 'boneless'
        ? 'Toast the panko in a dry frying pan, stirring, until light golden: on the kettle it’s only on long enough to cook the chicken, not to brown much more. '
        : '';
    return [
      {
        title: `Crumb the ${cut.name}`,
        text: `${shape(c)}${toast}Three bowls: plain flour with salt and pepper, beaten egg, then panko. Pat the chicken dry, then flour, egg and panko, pressing the crumb on. Onto a rack in the fridge for 20–30 minutes so it sets, then spray all over with oil: that’s what turns it golden.`,
        change: {},
        prep: true,
        minutes: 30,
      },
    ];
  }
  if (c.prep === 'marinated') {
    const what = c.sweet
      ? 'A sweet marinade: honey, soy, teriyaki or BBQ sauce.'
      : 'A marinade without sugar: lemon or vinegar, garlic, herbs and oil, or yoghurt and spices.';
    const aside = c.sweet ? ` ${SUGAR_ASIDE}` : '';
    const tuck = cut.value === 'whole' ? ' Tuck the wing tips behind the back.' : '';
    return [
      c.night
        ? {
            title: 'Marinate overnight',
            text: `${shape(c)}${what}${aside} Turn the chicken through it in a covered dish or bag, into the fridge overnight.${tuck} Overnight suits yoghurt, soy or oil-and-herb marinades; keep anything heavy on lemon or vinegar to a few hours, or the outside goes mushy.`,
            change: {},
            prep: true,
            minutes: OVERNIGHT,
          }
        : {
            title: `Marinate the ${cut.name}`,
            text: `${shape(c)}${what}${aside} Turn the chicken through it in a covered dish or bag, into the fridge for at least ${marinateHours(cut)} ${marinateHours(cut) === 1 ? 'hour' : 'hours'}.${tuck}`,
            change: {},
            prep: true,
            minutes: marinateHours(cut) * 60,
          },
    ];
  }
  // Plain: salt, and for wings baking powder, which dries the skin so it crisps.
  const salt =
    cut.value === 'whole' || cut.value === 'spatchcock'
      ? 'salt it all over, about 1 tsp fine salt a kilo'
      : cut.value === 'wings'
        ? 'toss with about ½–¾ tsp fine salt, your spices and ¾–1 tsp aluminium-free baking powder (McKenzie’s is; not bicarb) per 500 g'
        : 'season with about ½ tsp fine salt per 500 g and your spices';
  if (cut.kind === 'bird') {
    const tuck = cut.value === 'whole' ? 'tuck the wing tips behind the back, ' : '';
    return c.night
      ? [
          {
            title:
              cut.value === 'whole'
                ? 'Dry and salt, then the fridge overnight'
                : 'Spatchcock and salt, then the fridge',
            text: `${shape(c)}Pat it dry inside and out and ${salt}. On a rack in the fridge, uncovered, overnight: the skin dries and crisps better.`,
            change: {},
            prep: true,
            minutes: OVERNIGHT,
          },
          {
            title: 'Oil and pepper',
            text: `Out of the fridge: ${tuck}rub it with oil and pepper. It’s salted already.`,
            change: {},
            prep: true,
            minutes: 5,
          },
        ]
      : [
          {
            title: cut.value === 'whole' ? 'Dry and season the chicken' : 'Spatchcock and season',
            text: `${shape(c)}Pat it dry inside and out, ${tuck}then rub with oil, salt and pepper.`,
            change: {},
            prep: true,
            minutes: 10,
          },
        ];
  }
  return [
    c.night
      ? {
          title: 'Season, then the fridge overnight',
          text: `${shape(c)}Pat ${it} very dry, then ${salt}. Spread ${it} out on a rack in the fridge, uncovered, 8–24 hours: the surface dries and browns better.`,
          change: {},
          prep: true,
          minutes: OVERNIGHT,
        }
      : {
          title: `Dry and season the ${cut.name}`,
          text: `${shape(c)}Pat ${it} very dry, then ${salt}.${cut.kind === 'boneless' ? ' A little oil over them so they don’t stick.' : ''}`,
          change: {},
          prep: true,
          minutes: 10,
        },
  ];
}

/* ---------- On the grill ---------- */

const DRIP =
  'Lift them out and let the marinade drip off; wipe off thick bits and loose garlic, which burn. Wet chicken steams rather than browns. ';

const TENDER_WHY =
  'Dark meat keeps getting more tender up to about 80–85 °C as its connective tissue melts; 75 °C is the Australian food-safety number, so anything past it is safe.';

/** Probing and what to do if it's under. */
function check(c: Choice, under: string): string {
  return `Probe ${c.cut.probe}: off at ${offAt(c)}.${c.tender && c.cut.dark ? ` ${TENDER_WHY}` : ' 75 °C is the Australian food-safety number for chicken.'} ${under}`;
}

function wholeSteps(c: Choice, coat: KettleState['coat']): Step[] {
  const first = c.large ? 75 : 60;
  const drip = c.prep === 'marinated' ? 'Let the marinade drip off and wipe off any thick bits. ' : '';
  return [
    {
      title: 'Chicken in the middle',
      text: `${drip}Breast up, straight over the drip tray. Lid on, and leave it alone for the first ${c.large ? '1¼ hours' : 'hour'}.${
        c.sweet
          ? ' The sugar in the marinade browns fast: if the skin is dark before it’s done, lay a loose sheet of foil over the breast.'
          : ''
      }`,
      change: { food: 'chicken', coat, char: 0.15 },
      timer: { minutes: first, label: 'First probe check' },
      minutes: first,
      grill: GRILL.two,
    },
    {
      title: `Check at ${c.large ? '1¼ hours' : '1 hour'}`,
      text: check(
        c,
        'Under? Lid back on and check every 10 minutes. Still under after 30 more? The fire is fading: open both vents fully and add 8–10 unlit beads to each basket through the hinged sides.'
      ),
      change: { char: 0.45 },
      timer: { minutes: 10, label: 'Check again' },
      minutes: 15,
      target: offAt(c),
    },
    {
      title: 'Rest, then carve',
      text: '10–15 minutes loosely covered; it climbs a few degrees. Close every vent to put the fire out. The drippings in the tray make the gravy.',
      change: SHUT,
      timer: { minutes: 15, label: 'Rest' },
      minutes: 15,
    },
  ];
}

function spatchSteps(c: Choice, coat: KettleState['coat']): Step[] {
  const cool = c.large ? 50 : 40;
  const drip = c.prep === 'marinated' ? 'Let the marinade drip off and wipe off any thick bits. ' : '';
  const on: Step = {
    title: 'Skin up on the cool side',
    text: `${drip}Flat, skin up, over the drip tray with the legs towards the coals: they need more heat than the breast. Lid on, vent over the chicken, and leave it ${cool} minutes.`,
    change: { food: 'spatchR', coat, char: 0.15 },
    timer: { minutes: cool, label: 'First probe check' },
    minutes: cool,
    grill: GRILL.one,
  };
  const rest: Step = {
    title: 'Rest, then carve',
    text: '10 minutes loosely covered, then cut it into quarters: legs off first, then the breast down the middle. Close every vent to put the fire out.',
    change: SHUT,
    timer: { minutes: 10, label: 'Rest' },
    minutes: 10,
  };
  if (c.sweet) {
    return [
      on,
      {
        title: 'Glaze, then probe',
        text: `It stays skin up on the cool side: a sweet marinade would burn over the coals. Brush on the glaze you kept aside, lid on, 10–15 minutes more. ${check(
          c,
          'Under? Another 5 minutes and probe again. Skin getting too dark? Lay a sheet of foil over it.'
        )}`,
        change: { char: 0.55 },
        timer: { minutes: 10, label: 'Probe again' },
        minutes: 15,
        target: offAt(c),
      },
      rest,
    ];
  }
  return [
    on,
    {
      title: 'Probe the thigh',
      text: `Probe ${c.cut.probe}. Around 70 °C it’s ready to crisp; under that, lid on and probe every 5 minutes.`,
      change: { char: 0.35 },
      timer: { minutes: 10, label: 'Probe again' },
      minutes: 10,
    },
    {
      title: 'Skin down over the coals',
      text: `Flip it skin side down over the basket, as Weber AU does, and press it flat with the back of the tongs. 3–5 minutes with the lid on until the skin is golden and crisp, moving it back if it flares. ${check(
        c,
        'Still under? Back on the cool side, skin up, lid on, 5 minutes.'
      )}`,
      change: { food: 'spatchL', char: 0.65 },
      timer: { minutes: 4, label: 'Crisp the skin' },
      minutes: 5,
      target: offAt(c),
    },
    rest,
  ];
}

function boneSteps(c: Choice, coat: KettleState['coat'], f: (side: 'L' | 'R') => Food): Step[] {
  const total = boneMinutes(c);
  const crisp = c.prep === 'plain' || (c.prep === 'marinated' && !c.sweet);
  const glaze = c.sweet ? 10 : 0;
  const first = Math.round((total - glaze) / 2);
  const second = total - glaze - first;
  const name = c.cut.name;
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const drip = c.prep === 'marinated' ? DRIP : '';
  const lay =
    c.prep === 'crumbed'
      ? 'One layer, crumb side up, over the drip tray, with a finger’s gap between them; thick ends towards the coals.'
      : 'One layer over the drip tray, thick ends towards the coals.';
  const under = 'Under? Back on the cool side, lid on, 5 minutes, and probe again.';
  const steps: Step[] = [
    {
      title: `${Name} on the cool side`,
      text: `${drip}${lay} Lid on, vent over them, ${first} minutes. No peeking.`,
      change: { food: f('R'), coat, char: 0.1 },
      timer: { minutes: first, label: `${Name}, first half` },
      minutes: first,
      grill: GRILL.one,
    },
    {
      title: c.prep === 'crumbed' ? 'Swap them round' : 'Turn and swap them round',
      text:
        c.prep === 'crumbed'
          ? `Don’t turn them, which tears the crumb: just swap the pieces nearest the coals with the ones furthest away, with a spatula, so they colour evenly. Another ${second} minutes, lid on.${
              c.cut.value === 'marylands' ? ' Weber AU gives crumbed marylands an hour, until deep golden.' : ''
            }`
          : `Turn every piece over and swap the ones nearest the coals with the ones furthest away. Another ${second} minutes, lid on.`,
      change: { char: c.prep === 'crumbed' ? 0.2 : 0.3 },
      timer: { minutes: second, label: `${Name}, second half` },
      minutes: second,
      grill: GRILL.one,
      ...(c.prep === 'crumbed' ? { target: offAt(c) } : {}),
    },
  ];
  if (c.sweet) {
    steps.push({
      title: 'Glaze them',
      text: 'Brush on the glaze you kept aside, or a bottled sauce, and give them 10 more minutes on the cool side, lid on: it sets sticky rather than black. Not over the coals: the sugar burns.',
      change: { char: 0.55 },
      timer: { minutes: 10, label: 'Glaze' },
      minutes: 10,
      grill: GRILL.one,
      target: offAt(c),
    });
  }
  if (crisp) {
    steps.push({
      title: 'Crisp over the coals',
      text: 'About 5 minutes over the fire, turning often, until the skin blisters and browns. They flare, so stay right there.',
      change: { food: f('L'), char: 0.65 },
      timer: { minutes: 5, label: 'Crisp' },
      minutes: 7,
      target: offAt(c),
    });
  }
  steps.push({
    title: c.cut.value === 'wings' ? 'Check, sauce, shut down' : 'Check, then shut down',
    text: `${check(c, under)}${c.cut.value === 'wings' && !c.sweet ? ' Toss in sauce off the grill.' : ''} Close every vent.`,
    change: SHUT,
    minutes: 5,
    target: offAt(c),
  });
  return steps;
}

function bonelessSteps(c: Choice, coat: KettleState['coat'], f: (side: 'L' | 'R') => Food): Step[] {
  const b = BONELESS[c.cut.value as keyof typeof BONELESS];
  const rest: Step = {
    title: 'Rest, then shut down',
    text: '5 minutes on a warm plate, loosely covered, then slice across the grain. Close every vent.',
    change: SHUT,
    timer: { minutes: 5, label: 'Rest' },
    minutes: 5,
  };
  if (c.prep === 'crumbed') {
    return [
      {
        title: 'On the cool side',
        text: `One layer on the oiled grate over the drip tray, a finger’s gap between them. Lid on, vent over them, ${b.crumbed} minutes. A crumb never goes over the coals: it burns before the chicken’s cooked.`,
        change: { food: f('R'), coat, char: 0.1 },
        timer: { minutes: b.crumbed, label: 'First side' },
        minutes: b.crumbed,
        grill: GRILL.one,
      },
      {
        title: 'Flip them gently',
        text: `Turn each with a spatula, not tongs, so the crumb stays on. Another ${b.crumbed - 2}–${b.crumbed + 2} minutes, lid on, until golden. ${check(
          c,
          'Under? 2–3 minutes more. Longer dries them out.'
        )}`,
        change: { char: 0.25 },
        timer: { minutes: b.crumbed - 2, label: 'Second side' },
        minutes: b.crumbed,
        grill: GRILL.one,
        target: offAt(c),
      },
      rest,
    ];
  }
  const drip = c.prep === 'marinated' ? DRIP : '';
  if (c.sweet) {
    const [cool, hot] = b.sweet;
    return [
      {
        title: 'On the cool side first',
        text: `${drip}A sweet marinade burns over the coals before the middle’s cooked, so start them on the empty side. Lid on, ${cool} minutes, turning once half way.`,
        change: { food: f('R'), coat, char: 0.15 },
        timer: { minutes: cool, label: 'Cool side' },
        minutes: cool,
        grill: GRILL.half,
      },
      {
        title: 'Glaze over the coals',
        text: `Brush on the glaze you kept aside and slide them over the coals: ${hot <= 2 ? 'about a minute' : '1–2 minutes'} a side to caramelise, watching every second. ${check(
          c,
          'Under? Back to the cool side, lid on, a few minutes more.'
        )}`,
        change: { food: f('L'), char: 0.6 },
        timer: { minutes: hot, label: 'Glaze' },
        minutes: hot,
        target: offAt(c),
      },
      rest,
    ];
  }
  const side = b.side;
  return [
    {
      title: 'Over the coals',
      text: `${drip}Lay them over the coals, lid down, ${side}–${side + 1} minutes until they lift off the grate without sticking. Flaring up? Slide them to the empty side for a moment, lid on: closing it starves the flames.`,
      change: { food: f('L'), coat, char: 0.3 },
      timer: { minutes: side, label: 'First side' },
      minutes: side + 1,
      grill: GRILL.half,
    },
    {
      title: 'Flip, second side',
      text: `Turn them once, lid down, another ${side}–${side + 1} minutes. Weber AU gives them ${b.on.replace(' min', ' minutes')} all up.`,
      change: { char: 0.55 },
      timer: { minutes: side, label: 'Second side' },
      minutes: side + 1,
      grill: GRILL.half,
    },
    {
      title: `Probe: off at ${offAt(c)}`,
      text: check(
        c,
        `Still under? Slide them to the cool side, lid on, and probe again every minute or two.${
          c.cut.value === 'breast' ? ' Breast dries out fast past 75 °C, so take it off as soon as it’s there.' : ''
        }`
      ),
      change: { food: f('R') },
      minutes: c.tender ? 4 : 2,
      target: offAt(c),
    },
    rest,
  ];
}

/* ---------- The cook ---------- */

/** The setup's numbers after the fuel: the grill, and what catches the fat. */
const STATS: Record<Setup, readonly { label: string; value: string }[]> = {
  two: [
    { label: 'Grill', value: 'indirect medium, 190–230 °C' },
    { label: 'Drip tray', value: 'yes, between the baskets' },
  ],
  one: [
    { label: 'Grill', value: 'about 190–220 °C' },
    { label: 'Drip tray', value: 'yes, empty foil tray' },
  ],
  half: [
    { label: 'Grill', value: 'direct medium, 200–230 °C' },
    { label: 'Flare-ups', value: 'lid on, cool side' },
  ],
};

/** The chicken's steps, numbers and order for its answers. */
export function chickenCook(answers: Answers, fuel: Fuel): Tailored {
  const c = choiceOf(answers);
  const setup = setupOf(c);
  const coat: KettleState['coat'] = c.prep === 'marinated' ? (c.sweet ? 'sweet' : 'marinated') : c.prep;
  const prefix = c.cut.food;
  const f = (side: 'L' | 'R'): Food => (prefix ? `${prefix}${side}` : 'chicken');
  const cooking =
    c.cut.value === 'whole'
      ? wholeSteps(c, coat)
      : c.cut.value === 'spatchcock'
        ? spatchSteps(c, coat)
        : c.cut.kind === 'bone'
          ? boneSteps(c, coat, f)
          : bonelessSteps(c, coat, f);

  const prep =
    c.prep === 'plain'
      ? c.night
        ? 'salted overnight'
        : 'plain'
      : c.prep === 'crumbed'
        ? 'crumbed'
        : `marinated${c.sweet ? ', sweet' : ''}${c.night ? ' overnight' : ''}`;
  const order = [
    c.cut.kind === 'bird' ? `${c.cut.label}, ${c.large ? '2–2.5 kg' : 'under 2 kg'}` : c.cut.label,
    prep,
    ...(asksDone(c) ? [c.tender ? `tender, ${offAt(c)}` : 'just done, 75 °C'] : []),
  ].join(' · ');

  return {
    order,
    readouts: [
      { label: 'Off at', value: offAt(c), target: true },
      { label: 'On the grill', value: onGrill(c) },
      { label: 'Grill', value: GRILL[setup] },
    ],
    stats: [{ label: 'Fuel', value: amountOf(fuel, LOAD[setup]).short }, ...STATS[setup]],
    steps: [...prepSteps(c), light(setup, fuel), POUR[setup], preheat(setup, c.prep === 'crumbed'), ...cooking],
  };
}
