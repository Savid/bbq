/**
 * Pork, every way it goes on a kettle: chops and steaks grilled two-zone, a
 * whole fillet seared then finished on the cool side, belly strips, belly
 * bites low and slow on a snake, and roasts with crackling between two heaped
 * baskets. The cut sets the fire.
 *
 * Temperatures are Australian Pork's (63 °C medium-rare with 3 minutes' rest,
 * 71 °C medium, 77 °C well done and belly's minimum), taken off at the number,
 * except a rolled roast, which FSANZ wants at 75 °C in the centre. Grill times
 * are Weber Australia's barbecue guide (chops) and Australian Pork's barbecue
 * guide (loin and scotch steaks, belly slices); a whole fillet gets Australian
 * Pork's sear, then Weber's and Serious Eats' time to finish; thick belly strips are
 * Heat Beads' 20 minutes on the cool side at 180 °C, then a crisp over the
 * coals. Roasts are Weber AU's: 20–30 minutes at indirect high heat to crackle,
 * then indirect medium for the rest, a minute a millimetre of thickness (20%
 * more for well done). Belly bites are Weber AU's burnt ends: 2 hours
 * unwrapped, 2 in a covered tray of sauce, then 30–60 minutes uncovered.
 * Glazes go on at the end (AmazingRibs: sugar burns), on the cool side.
 */
import type { PorkShape } from './kettle';
import type { Answers, Question, Step, Tailored } from './cooks';
import { amountOf, lightStep, snakeHead, snakeLighting, snakeWait, type Fuel, type Load } from './fuel';

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

/** Overnight in the fridge, planned as 12 hours from seasoning to the next step. */
const OVERNIGHT = 12 * 60;

type CutKey = 'chops' | 'steaks' | 'scotch' | 'fillet' | 'strips' | 'bites' | 'belly' | 'loin' | 'rack';

/** How a cut cooks: grilled pieces, a fillet, belly strips, belly bites on a snake, or a roast. */
type Kind = 'grill' | 'fillet' | 'strips' | 'bites' | 'roast';

interface Thick {
  cm: string;
  /** Minutes over the coals, turning once, for 63 °C. */
  total: readonly [number, number];
  /** For the thickest chop: minutes on the cool side after the sear. */
  cool?: readonly [number, number];
  /** Whose time it is, for the step. */
  why: string;
}

interface Cut {
  value: CutKey;
  label: string;
  /** What the steps call it. */
  name: string;
  kind: Kind;
  shape: PorkShape;
  /** Where the probe goes. */
  probe: string;
  /** Thicknesses to offer, and the one to start on. */
  thick?: readonly Thick[];
  initial?: string;
}

const CUTS: readonly Cut[] = [
  {
    value: 'chops',
    label: 'Chops',
    name: 'chops',
    kind: 'grill',
    shape: 'chop',
    probe: 'from the side into the middle of the thickest chop, clear of the bone',
    // Weber AU: chops 2 cm 6–8 minutes, 2.5–3 cm 8–10, direct medium; 32–38 mm 3–4 minutes a side, then 8–10 indirect.
    thick: [
      { cm: '2', total: [6, 8], why: 'Weber gives a 2 cm chop 6–8 minutes all up, turning once' },
      { cm: '3', total: [8, 10], why: 'Weber gives a 2.5–3 cm chop 8–10 minutes all up, turning once' },
      {
        cm: '4',
        total: [6, 8],
        cool: [8, 10],
        why: 'Weber sears a 3.2–3.8 cm chop 3–4 minutes a side, then 8–10 minutes on the cool side',
      },
    ],
    initial: '2',
  },
  {
    value: 'steaks',
    label: 'Loin steaks',
    name: 'loin steaks',
    kind: 'grill',
    shape: 'steak',
    probe: 'from the side into the middle of the thickest steak',
    // Australian Pork: 125 g, 2 cm, 3 minutes then 2; 180 g, 2.5 cm, 4 then 3.
    thick: [
      { cm: '2', total: [5, 6], why: 'Australian Pork gives a 2 cm loin steak 3 minutes, then 2 on the second side' },
      {
        cm: '2.5',
        total: [7, 8],
        why: 'Australian Pork gives a 2.5 cm loin steak 4 minutes, then 3 on the second side',
      },
    ],
    initial: '2',
  },
  {
    value: 'scotch',
    label: 'Scotch steaks',
    name: 'scotch steaks',
    kind: 'grill',
    shape: 'scotch',
    probe: 'from the side into the middle of the thickest steak',
    // Weber AU's 2 cm chop time; Australian Pork: 250 g, 3 cm, 6 minutes a side.
    thick: [
      { cm: '2', total: [6, 8], why: 'Weber gives 2 cm pork 6–8 minutes all up, turning once' },
      { cm: '3', total: [12, 12], why: 'Australian Pork gives a 3 cm scotch steak 6 minutes a side' },
    ],
    initial: '3',
  },
  {
    value: 'fillet',
    label: 'Fillet',
    name: 'fillets',
    kind: 'fillet',
    shape: 'fillet',
    probe: 'into the thickest end of the biggest fillet, from the side, to its middle',
  },
  {
    value: 'strips',
    label: 'Belly strips',
    name: 'belly strips',
    kind: 'strips',
    shape: 'strip',
    probe: 'from the side into the thickest strip',
    thick: [
      { cm: '1', total: [12, 12], why: 'Australian Pork' },
      { cm: '2', total: [25, 27], why: 'Heat Beads' },
    ],
    initial: '2',
  },
  {
    value: 'bites',
    label: 'Belly bites',
    name: 'belly bites',
    kind: 'bites',
    shape: 'belly',
    probe: 'a cube with a skewer',
  },
  {
    value: 'belly',
    label: 'Belly roast',
    name: 'belly',
    kind: 'roast',
    shape: 'belly',
    probe: 'into the thickest meat from the side, under the rind',
  },
  {
    value: 'loin',
    label: 'Rolled loin',
    name: 'rolled loin',
    kind: 'roast',
    shape: 'loin',
    probe: 'into the centre of the roll from one end, to the middle of its length',
  },
  {
    value: 'rack',
    label: 'Rack',
    name: 'rack',
    kind: 'roast',
    shape: 'rack',
    probe: 'into the centre of the eye of the meat from the side, clear of the bones',
  },
];

/**
 * Australian Pork's doneness for steaks, chops and roasts: what the probe
 * reads when it comes off, and the minutes over the coals it adds to the
 * medium-rare times (its chops go from 4 minutes a side, just cooked, to 5–6,
 * cooked through).
 */
const DONE = [
  { value: '63', label: 'Medium-rare', off: 63, extra: 0 },
  { value: '71', label: 'Medium', off: 71, extra: 2 },
  { value: '77', label: 'Well done', off: 77, extra: 4 },
] as const;
type Done = (typeof DONE)[number];

/** A rolled roast's rolled-in outside needs FSANZ's 75 °C in the centre. */
const ROLLED = 75;
/** Australian Pork's minimum for belly. */
const BELLY = 77;

/** Rack sizes: minutes at indirect heat for 63 °C, Weber AU's (a 1–1.5 kg rack 20 + 45–60; 1.5–2.5 kg 1½–2 hours). */
const RACKS = {
  small: { label: '1–1.5 kg', minutes: [65, 80] },
  large: { label: '2–2.5 kg', minutes: [90, 120] },
} as const;
type RackSize = keyof typeof RACKS;

/** Rolled loin by its height: Weber's minute a millimetre. */
const LOIN_CM = ['8', '10', '12'] as const;

/** What the answers come to, each checked: a stored answer the cut doesn't take falls back. */
interface Choice {
  cut: Cut;
  thick?: Thick;
  glazed: boolean;
  night: boolean;
  done: Done;
  rack: RackSize;
  loinCm: number;
}

const glazes = (cut: Cut): boolean => cut.kind === 'grill' || cut.kind === 'fillet' || cut.kind === 'strips';
const seasons = (cut: Cut): boolean => cut.kind !== 'strips';
const asksDone = (cut: Cut): boolean => cut.kind === 'grill' || cut.kind === 'fillet' || cut.value === 'rack';

function choiceOf(answers: Answers): Choice {
  const cut = CUTS.find(c => c.value === answers.cut) ?? (CUTS[0] as Cut);
  const thick = cut.thick
    ? (cut.thick.find(t => t.cm === answers.thickness) ?? cut.thick.find(t => t.cm === cut.initial) ?? cut.thick[0])
    : undefined;
  const cm = LOIN_CM.find(v => v === answers.size) ?? '10';
  return {
    cut,
    thick,
    glazed: glazes(cut) && answers.glaze === 'sweet',
    night: seasons(cut) && answers.season === 'night',
    done: (asksDone(cut) && DONE.find(d => d.value === answers.done)) || DONE[0],
    rack: answers.size === 'large' ? 'large' : 'small',
    loinCm: Number(cm),
  };
}

type Setup = 'direct' | 'basket' | 'roast' | 'snake';

function setupOf(c: Choice): Setup {
  switch (c.cut.kind) {
    case 'roast':
      return 'roast';
    case 'bites':
      return 'snake';
    case 'strips':
      return c.thick?.cm === '1' ? 'direct' : 'basket';
    default:
      return 'direct';
  }
}

const LOAD: Record<Exclude<Setup, 'snake'>, Load> = { direct: 'medium', basket: 'basket', roast: 'hotBaskets' };
const GRILL: Record<Setup, string> = {
  direct: '200–230 °C',
  basket: '180–220 °C',
  roast: '230–260 °C',
  snake: '110–130 °C',
};
const ROAST_MEDIUM = '190–230 °C';

/* ---------- Times ---------- */

/** 75 → "1¼", rounded to the quarter hour. */
function quarters(minutes: number): string {
  const q = Math.round((minutes / 60) * 4) / 4;
  const whole = Math.floor(q);
  const frac = ['', '¼', '½', '¾'][Math.round((q - whole) * 4)] ?? '';
  return `${whole || (frac ? '' : '0')}${frac}`;
}

/** A span of minutes as said: "8–11 min", "65–80 min", "1¾–2 h". */
export function span(lo: number, hi: number): string {
  if (hi < 100) {
    const r = (m: number): number => (m >= 30 ? Math.round(m / 5) * 5 : m);
    return r(lo) === r(hi) ? `${r(lo)} min` : `${r(lo)}–${r(hi)} min`;
  }
  return `${quarters(lo)}–${quarters(hi)} h`;
}

/**
 * Minutes on the cool side for a whole fillet (300–500 g) after its sear, by
 * doneness: Weber AU gives a whole 340–450 g fillet 25–30 minutes at indirect
 * heat, and Serious Eats sears one about 15 minutes before the cool side, so
 * after a 6-minute sear it wants 12–18 more for 63 °C.
 */
const FILLET_COOL: Record<Done['value'], readonly [number, number]> = {
  '63': [12, 18],
  '71': [15, 22],
  '77': [18, 26],
};
/** Australian Pork's sear for a fillet: 6 minutes, turning. */
const FILLET_SEAR = 6;

/** Minutes a roast spends on the grill, before it's probed: its low and high end. */
function roastMinutes(c: Choice): readonly [number, number] {
  switch (c.cut.value) {
    case 'belly':
      // Weber AU: 20–30 minutes indirect high, then 30–40 indirect medium, for a 1.5 kg belly 5–6 cm thick.
      return [50, 70];
    case 'loin':
      // A minute a millimetre for medium; 75 °C is near well done, which Weber gives 20% more.
      return [c.loinCm * 10, c.loinCm * 12];
    default: {
      // Weber's times are for 63 °C; 20% more for well done, and half that for medium.
      const f = 1 + c.done.extra / 20;
      const [lo, hi] = RACKS[c.rack].minutes;
      return [Math.round(lo * f), Math.round(hi * f)];
    }
  }
}

/** Grill-cut minutes over the coals, turning once, for this doneness. */
function grillTotal(c: Choice): readonly [number, number] {
  const [lo, hi] = c.thick?.total ?? [6, 8];
  return c.thick?.cool ? [lo, hi] : [lo + c.done.extra, hi + c.done.extra];
}

/** What the readout says for the time on the grill. */
function onGrill(c: Choice): string {
  // A glaze after the sides adds its 4 minutes; on a cool-side finish it takes the last 4 of them.
  const glaze = c.glazed && !c.thick?.cool ? 4 : 0;
  switch (c.cut.kind) {
    case 'grill': {
      const [lo, hi] = grillTotal(c);
      const cool = c.thick?.cool;
      // The fat edge first, 2–3 minutes; the thickest chops then finish on the cool side.
      const coolLo = cool ? cool[0] + c.done.extra : 0;
      const coolHi = cool ? cool[1] + c.done.extra : 0;
      return span(2 + lo + coolLo + glaze, 3 + hi + coolHi + glaze);
    }
    case 'fillet': {
      const [lo, hi] = FILLET_COOL[c.done.value];
      return span(FILLET_SEAR + lo, FILLET_SEAR + hi);
    }
    case 'strips':
      return c.thick?.cm === '1' ? '12 min' : span(25 + (c.glazed ? 2 : 0), 30 + (c.glazed ? 2 : 0));
    case 'bites':
      return '4½–5 h';
    case 'roast': {
      const [lo, hi] = roastMinutes(c);
      return span(lo, hi);
    }
  }
}

/** The take-off temperature. */
function offAt(c: Choice): string {
  switch (c.cut.kind) {
    case 'strips':
      return c.thick?.cm === '1' ? `${BELLY} °C` : `${BELLY}–82 °C`;
    case 'bites':
      return 'Tender';
    case 'roast':
      return c.cut.value === 'loin' ? `${ROLLED} °C` : c.cut.value === 'belly' ? `${BELLY} °C` : `${c.done.off} °C`;
    default:
      return `${c.done.off} °C`;
  }
}

/* ---------- Questions ---------- */

const CUT_QUESTION: Question = {
  key: 'cut',
  label: 'Which cut?',
  look: 'porkCut',
  columns: 3,
  options: CUTS.map(c => ({ value: c.value, label: c.label })),
};

const GLAZE: Question = {
  key: 'glaze',
  label: 'What’s on it?',
  art: 'glaze',
  options: [
    { value: 'plain', label: 'Salt + pepper', note: 'or a rub' },
    { value: 'sweet', label: 'Sweet glaze', note: 'BBQ, honey-soy' },
  ],
};

const SEASON_GRILL: Question = {
  key: 'season',
  label: 'Salt when?',
  art: 'season',
  initial: 'day',
  options: [
    { value: 'night', label: 'Night before', note: 'dry brine' },
    { value: 'day', label: 'On the day', note: '45 min+' },
  ],
};

const SEASON_RIND: Question = {
  key: 'season',
  label: 'Dry the rind?',
  art: 'season',
  initial: 'day',
  options: [
    { value: 'night', label: 'Night before', note: 'crackles best' },
    { value: 'day', label: 'On the day', note: 'boiling water' },
  ],
};

const SEASON_RUB: Question = {
  key: 'season',
  label: 'Rub when?',
  art: 'season',
  initial: 'day',
  options: [
    { value: 'night', label: 'Night before', note: 'overnight' },
    { value: 'day', label: 'On the day', note: 'just before' },
  ],
};

const DONE_QUESTION: Question = {
  key: 'done',
  label: 'How do you like it?',
  look: 'doneness',
  initial: '63',
  options: DONE.map(d => ({ value: d.value, label: d.label, note: `${d.off} °C` })),
};

/**
 * The pork's questions: the cut, then only what that changes. Each answer's
 * note is its time on the grill with the other answers as they are.
 */
export function PORK_QUESTIONS(answers: Answers): readonly Question[] {
  const c = choiceOf(answers);
  const timed = (q: Question): Question => ({
    ...q,
    options: q.options.map(o => ({ ...o, note: onGrill(choiceOf({ ...answers, [q.key]: o.value })) })),
  });
  const questions: Question[] = [timed(CUT_QUESTION)];
  const { cut } = c;
  if (cut.thick) {
    questions.push(
      timed({
        key: 'thickness',
        label: 'How thick?',
        look: 'thickness',
        initial: cut.initial,
        options: cut.thick.map(t => ({ value: t.cm, label: `${t.cm} cm` })),
      })
    );
  }
  if (cut.value === 'loin') {
    questions.push(
      timed({
        key: 'size',
        label: 'How high?',
        look: 'roast',
        initial: '10',
        options: LOIN_CM.map(cm => ({ value: cm, label: `${cm} cm` })),
      })
    );
  }
  if (cut.value === 'rack') {
    questions.push(
      timed({
        key: 'size',
        label: 'How big?',
        look: 'roast',
        options: (Object.keys(RACKS) as RackSize[]).map(k => ({ value: k, label: RACKS[k].label })),
      })
    );
  }
  if (glazes(cut)) questions.push(timed(GLAZE));
  if (cut.kind === 'roast') questions.push(SEASON_RIND);
  else if (cut.kind === 'bites') questions.push(SEASON_RUB);
  else if (seasons(cut)) questions.push(SEASON_GRILL);
  if (asksDone(cut)) questions.push(timed(DONE_QUESTION));
  return questions;
}

/* ---------- The fire ---------- */

function light(setup: Exclude<Setup, 'snake'>, fuel: Fuel): Step {
  const step = lightStep(fuel, LOAD[setup]);
  // Both baskets take a few minutes more to pour and settle.
  return setup === 'roast' ? { ...step, minutes: fuel.wait + 3 } : step;
}

const SPREAD: Step = {
  title: 'Spread over one half',
  text: 'Pour and spread them over one half of the charcoal grate. Pork fat drips and flares: the empty half is where the pork goes to get away from the flames.',
  change: { chim: null, coals: 'bank' },
  minutes: 2,
};

const OIL_GRATE = 'wipe the bars with an oiled paper towel held in tongs, so the pork lets go';

const PREHEAT_DIRECT: Step = {
  title: 'Grate on, lid on, preheat',
  text: `Every vent fully open, lid vent turned over the empty side. 5–10 minutes to about 200–230 °C, Weber’s direct medium heat for pork, then brush the grate and ${OIL_GRATE}.`,
  change: { grate: true, lid: 'on' },
  timer: { minutes: 5, label: 'Preheat' },
  minutes: 8,
  grill: GRILL.direct,
};

const FLARE = 'Flaring up? Slide them over the empty half for a moment, lid on: closing it starves the flames.';

/* ---------- Prep ---------- */

/** ATK's 5 g a pound, as for steak and lamb. */
const SALT = 'about 5 g per 500 g (a little under a level teaspoon of fine salt)';

const GLAZE_NOTE =
  ' Mix your glaze now in a clean bowl: BBQ sauce, or honey and soy. It goes on in the last few minutes only: sugar caramelises from about 110 °C and burns soon after, so earlier it goes black before the pork is cooked.';

/** Trimming before salt: the band of fat round a chop or steak cups it as it shrinks. */
function trim(cut: Cut): string {
  if (cut.kind === 'fillet') return 'Trim the silverskin off the fillets with a small sharp knife. ';
  return 'Snip through the fat edge, and the silverskin under it, in two or three places, so they don’t curl into a cup on the grill. ';
}

function saltSteps(c: Choice, fuel: Fuel): Step[] {
  const them = c.cut.name;
  const glaze = c.glazed ? GLAZE_NOTE : '';
  if (c.night) {
    return [
      {
        title: 'Salt, then the fridge overnight',
        text: `${trim(c.cut)}Pat the ${them} dry and salt both sides, ${SALT}. On a rack in the fridge, uncovered, overnight: a dry brine. The salt works in and the surface dries, so they brown rather than steam; Serious Eats prefers it for chops to a wet brine, which leaves them too wet to brown.`,
        change: {},
        prep: true,
        minutes: OVERNIGHT,
      },
      {
        title: 'Oil and pepper',
        text: `Out of the fridge: rub them with a little oil and pepper. They’re salted already.${glaze}`,
        change: {},
        prep: true,
        minutes: 5,
      },
    ];
  }
  return [
    {
      title: `Trim and salt the ${them}`,
      text: `${trim(c.cut)}Pat them dry, rub with a little oil, and salt both sides, ${SALT}, then pepper. Leave them on a rack, uncovered, while the fire gets going: Serious Eats gives salt at least 45 minutes or none at all, since in between it sits on the surface as brine.${glaze}`,
      change: {},
      prep: true,
      // Lighting, spreading and preheating take fuel.wait + 10: pad the salt so it gets its 45 minutes.
      minutes: Math.max(5, 35 - fuel.wait),
    },
  ];
}

/* ---------- On the grill ---------- */

const range = (lo: number, hi: number): string => (lo === hi ? `${lo}` : `${lo}–${hi}`);

const REST_GRILL: Step = {
  title: 'Rest, then shut down',
  text: '3 minutes on a rack over a plate, as Australian Pork rests it, so it doesn’t sit in its juices; pour them back over to serve. Then close every vent.',
  change: SHUT,
  timer: { minutes: 3, label: 'Rest' },
  minutes: 3,
};

/** Why the take-off temperature is what it is. */
function doneWhy(c: Choice): string {
  const d = c.done;
  if (d.off === 63) {
    return '63 °C, blushing pink, is Australian Pork’s minimum for steaks, chops and roasts, followed by 3 minutes’ rest.';
  }
  return `${d.off} °C is Australian Pork’s ${d.label.toLowerCase()}.`;
}

/** A glaze brushed on over the cool side, lid on, so it sets sticky rather than burns. */
function glazeStep(c: Choice, target: string, there: boolean): Step {
  return {
    title: 'Glaze on the cool side',
    text: `${there ? 'Brush' : 'Slide them over the empty half and brush'} the glaze over the tops. Lid on, 2 minutes; turn, glaze the other side, 2 more. Over the coals the sugar burns before it sets: AmazingRibs puts sauce on only in the last few minutes. Probe ${c.cut.probe} as you turn them: off at ${target}, and if they’re there already, glaze the other side and take them straight off. ${doneWhy(c)}`,
    change: { food: 'porkR', coat: 'sweet', char: 0.6 },
    timer: { minutes: 2, label: 'Glaze, first side' },
    minutes: 4,
    target,
  };
}

function grillSteps(c: Choice): Step[] {
  const thick = c.thick as Thick;
  const off = offAt(c);
  const [lo, hi] = grillTotal(c);
  const side = [Math.floor(lo / 2), Math.ceil(hi / 2)] as const;
  const sideText = `${range(side[0], side[1])} minutes`;
  const extra = c.done.extra
    ? ` For ${c.done.label.toLowerCase()}, Australian Pork goes a minute or two a side longer.`
    : '';
  const steps: Step[] = [
    {
      title: 'Fat edge down first',
      text: `Stand them up on their fat edge over the coals, three or four held together in the tongs, 2–3 minutes until the fat and any rind on it are golden: Australian Pork sears the edges of chops and steaks. It flares, so lid off and stay with them.`,
      change: { food: 'porkL', pork: c.cut.shape, coat: 'plain', char: 0.1, edge: true, lid: 'off' },
      timer: { minutes: 2, label: 'Fat edge' },
      minutes: 3,
      grill: GRILL.direct,
    },
    {
      title: 'Sear the first side',
      text: `Lay them flat over the coals, lid down, ${sideText}. ${thick.why}.${thick.cool ? '' : extra} ${FLARE}`,
      change: { char: 0.35, edge: false, lid: 'on' },
      timer: { minutes: side[0], label: 'First side' },
      minutes: side[1],
      grill: GRILL.direct,
    },
    {
      title: 'Flip, second side',
      text: `Turn them once, lid down, another ${sideText}.`,
      change: { char: 0.55 },
      timer: { minutes: side[0], label: 'Second side' },
      minutes: side[1],
      grill: GRILL.direct,
    },
  ];
  const probe = `Probe ${c.cut.probe}: off at ${off}. ${doneWhy(c)}`;
  if (thick.cool) {
    const [cLo, cHi] = [thick.cool[0] + c.done.extra, thick.cool[1] + c.done.extra];
    const coolFor = c.glazed ? cHi - 4 : cHi;
    steps.push({
      title: 'Finish on the cool side',
      text: `Slide them across over the empty half, lid on with the vent above them, ${range(cLo, cHi)} minutes${
        c.glazed ? ', the last 4 of them glazing' : ''
      }.${c.done.extra ? ` For ${c.done.label.toLowerCase()}, expect the long end.` : ''}${
        c.glazed ? '' : ` ${probe} Still under? Another few minutes, lid on.`
      }`,
      change: { food: 'porkR', char: 0.6 },
      timer: {
        minutes: Math.max(2, (c.glazed ? cLo - 4 : cLo) - 1),
        label: c.glazed ? 'Cool side' : 'First probe check',
      },
      minutes: coolFor,
      grill: GRILL.direct,
      ...(c.glazed ? {} : { target: off }),
    });
    if (c.glazed) steps.push(glazeStep(c, off, true));
    return [...steps, REST_GRILL];
  }
  if (c.glazed) return [...steps, glazeStep(c, off, false), REST_GRILL];
  return [
    ...steps,
    {
      title: `Probe: off at ${off}`,
      text: `${probe} Still under? Slide them to the cool side, lid on, and probe again every minute or two.`,
      change: { food: 'porkR' },
      minutes: 2,
      target: off,
    },
    REST_GRILL,
  ];
}

function filletSteps(c: Choice): Step[] {
  const off = offAt(c);
  const [lo, hi] = FILLET_COOL[c.done.value];
  const coolFor = c.glazed ? Math.max(2, hi - 4) : hi;
  const steps: Step[] = [
    {
      title: 'Sear all round',
      text: `Over the coals, lid off, turning a quarter turn every minute or so, ${FILLET_SEAR} minutes until browned all over: Australian Pork’s sear for a fillet. Tuck the thin tail under so it cooks as thick as the rest. ${FLARE}`,
      change: { food: 'porkL', pork: 'fillet', coat: 'plain', char: 0.4, lid: 'off' },
      timer: { minutes: FILLET_SEAR, label: 'Sear' },
      minutes: FILLET_SEAR,
      grill: GRILL.direct,
    },
    {
      title: 'Finish on the cool side',
      text: `Slide them over the empty half, lid on with the vent above them, about ${range(lo, hi)} minutes${
        c.glazed ? ', the last 4 of them glazing' : ''
      }.${c.glazed ? '' : ` Probe ${c.cut.probe}: off at ${off}. ${doneWhy(c)} Still under? A couple of minutes more, lid on.`}`,
      change: { food: 'porkR', char: 0.55, lid: 'on' },
      timer: { minutes: Math.max(2, c.glazed ? lo - 4 : lo), label: c.glazed ? 'Cool side' : 'First probe check' },
      minutes: coolFor,
      grill: GRILL.direct,
      ...(c.glazed ? {} : { target: off }),
    },
  ];
  if (c.glazed) steps.push(glazeStep(c, off, true));
  steps.push({
    ...REST_GRILL,
    text: '3 minutes on a rack, loosely covered, then slice it on an angle. Then close every vent.',
  });
  return steps;
}

/* ---------- Belly strips ---------- */

function stripSteps(c: Choice, fuel: Fuel): Step[] {
  const thin = c.thick?.cm === '1';
  const off = offAt(c);
  const prep: Step = {
    title: 'Season the strips',
    text: `Pat them dry, season with salt and pepper, and toss with a little oil, as Australian Pork does.${
      thin ? '' : ' Leave any rind on: it crisps over the coals at the end.'
    }${c.glazed ? GLAZE_NOTE : ''}`,
    change: {},
    prep: true,
    minutes: 10,
  };
  const probeText = thin
    ? 'Too thin to probe well: cut into the thickest, which should be cooked through with no pink. Australian Pork’s minimum for belly is 77 °C.'
    : `Probe ${c.cut.probe}: 77 °C is Australian Pork’s minimum for belly; Heat Beads take it to 82 °C, where the fat has softened.`;
  if (thin) {
    return [
      prep,
      lightStep(fuel, 'medium'),
      SPREAD,
      PREHEAT_DIRECT,
      {
        title: 'Strips over the coals',
        text: `Lid off. Lay them across the bars over the coals and cook 8 minutes, turning several times, until caramelised: Australian Pork’s time for 1 cm belly slices. The fat drips and flares: move any that catch to the empty half, and put the lid on for a moment if it roars.`,
        change: { food: 'porkL', pork: 'strip', coat: 'plain', char: 0.45, lid: 'off' },
        timer: { minutes: 8, label: 'Turning' },
        minutes: 8,
        grill: GRILL.direct,
      },
      c.glazed
        ? {
            title: 'Baste with the glaze',
            text: `Keep turning them over the coals another 4 minutes, brushing on the glaze each time, until glazed and just firm, as Australian Pork finishes them. Any that blacken go to the empty half. ${probeText}`,
            change: { coat: 'sweet', char: 0.7 },
            timer: { minutes: 4, label: 'Glaze' },
            minutes: 4,
            grill: GRILL.direct,
            target: off,
          }
        : {
            title: 'Crisp them up',
            text: `Another 4 minutes, turning, until golden at the edges and just firm. ${probeText}`,
            change: { char: 0.75 },
            timer: { minutes: 4, label: 'Crisp' },
            minutes: 4,
            grill: GRILL.direct,
            target: off,
          },
      {
        ...REST_GRILL,
        text: '3 minutes on a rack, then serve. Lid on and close every vent.',
        change: { ...SHUT, lid: 'on' },
      },
    ];
  }
  const steps: Step[] = [
    prep,
    lightStep(fuel, 'basket'),
    {
      title: 'One basket, one drip tray',
      text: 'Pour into one Char-Basket against the wall. An empty foil tray on the other side catches the belly’s fat, so it renders into the tray instead of flaring on the coals.',
      change: { chim: null, coals: 'b1', fill: 'heaped', pan: 'dripR' },
      minutes: 3,
    },
    {
      title: 'Grate on, lid on, preheat',
      text: `A hinged side of the grate over the basket. 5–10 minutes, both vents open, lid vent over the empty side, to about 180–220 °C on the cool side; then brush the grate and ${OIL_GRATE}.`,
      change: { grate: true, lid: 'on' },
      timer: { minutes: 5, label: 'Preheat' },
      minutes: 8,
      grill: GRILL.basket,
    },
    {
      title: 'Render on the cool side',
      text: 'One layer over the drip tray, a finger apart, fattiest edge towards the coals. Lid on, vent above them, 20 minutes, turning once half way: Heat Beads give belly 20 minutes on the cool side at 180 °C. The fat melts into the tray, not onto the coals, which is what stops the flare-ups.',
      change: { food: 'porkR', pork: 'strip', coat: 'plain', char: 0.3 },
      timer: { minutes: 10, label: 'Turn them' },
      minutes: 20,
      grill: GRILL.basket,
    },
  ];
  if (c.glazed) {
    steps.push({
      title: 'Glaze on the cool side',
      text: 'Brush the glaze over the tops, lid on, 5 minutes so it sets sticky; then turn, glaze the other side, and on to the coals.',
      change: { coat: 'sweet', char: 0.45 },
      timer: { minutes: 5, label: 'Glaze' },
      minutes: 5,
      grill: GRILL.basket,
    });
  }
  steps.push(
    {
      title: 'Crisp over the coals',
      text: `${
        c.glazed
          ? 'Over the basket for 1–2 minutes a side at most, lid off, watching every second: the glaze burns fast.'
          : 'Over the basket for about 5 minutes, lid off, turning often, until crisp at the edges: Heat Beads’ finish.'
      } They flare: stay with them, and pull any that catch back to the cool side. ${probeText}`,
      change: { food: 'porkL', char: 0.8, lid: 'off' },
      timer: { minutes: c.glazed ? 2 : 5, label: 'Crisp' },
      minutes: 5,
      target: off,
    },
    {
      ...REST_GRILL,
      text: '3 minutes on a rack, then cut them into pieces across the grain. Lid on and close every vent.',
      change: { ...SHUT, lid: 'on' },
    }
  );
  return steps;
}

/* ---------- Belly bites, low and slow ---------- */

function bitesSteps(c: Choice, fuel: Fuel): Step[] {
  const top = fuel.snakeTop.low;
  const lit = amountOf(fuel, 'snake');
  const lighting = snakeLighting(fuel);
  const { bead, beads } = fuel;
  const cube =
    'A 1 kg piece of skinless belly (ask the butcher to take the rind off), cut into 3 cm cubes. Weber’s rub is their pork rub, 2 tablespoons a kilo; any pork rub, or brown sugar, paprika, salt and pepper, does.';
  const prep: Step = c.night
    ? {
        title: 'Cube and rub, then the fridge',
        text: `${cube} Toss the cubes in the rub, spread them on a tray and into the fridge, covered, overnight.`,
        change: {},
        prep: true,
        minutes: OVERNIGHT,
      }
    : {
        title: 'Cube and rub the belly',
        text: `${cube} Toss the cubes in the rub and back in the fridge until the snake’s settled.`,
        change: {},
        prep: true,
        minutes: 15,
      };
  const layout =
    top === 0
      ? `Round the outside of the charcoal grate, about half way, lay two rows of Weber briquettes side by side, each leaning on the one before at about 45° so the fire runs along them: Weber’s own snake, which Weber gets 8–12 hours from. This cook needs about 6, settling included.`
      : `Round the outside of the charcoal grate, about half way, lay a row two ${beads} wide, then a single row on top, each ${bead} sitting in the dip between the two below: Heat Beads’ own snake, which they say burns 6–10 hours. This cook needs about 6, settling included. Stop the top row 4 ${beads} short of the start: that bare head is where the lit ${beads} go.`;
  const settle = `Grate in, lid on, vents open, lid vent over the middle, and clip a probe at grate level in the centre. Give it up to an hour to settle at 110–130 °C, Weber’s indirect very low heat, going by the grate probe, not the lid’s gauge. Once it holds there, close the lid vent halfway; if it creeps over 130 °C, ease the bottom vents towards the smoke setting.`;
  return [
    prep,
    {
      title: 'Build the snake',
      text: `${fuel.snakeBag(false)} ${layout}`,
      change: { coals: 'snake', lit: false, snakeTop: top, snakeBase: 2, sweep: 190 },
      minutes: 10,
    },
    {
      title: 'Cherry chunks on the snake',
      text: `3–4 cherry chunks, a sweet smoke that suits pork, ${
        top === 0 ? 'in the groove between the two rows' : 'in the dips of the top row'
      } so they can’t roll off. The first goes just past where the lit ${beads} will be, the rest about 5 cm apart along the next stretch, so they catch one after another through the first couple of hours. No need to soak them.`,
      change: { chunks: true },
      minutes: 3,
    },
    {
      title: lit.title,
      text: `A handful struggles to catch, so light about 15 and put only ${fuel.head} on the snake. ${lighting.where} ${lighting.wait} ${lighting.stuck}`,
      change: { chim: 'onLit', mid: true },
      timer: { minutes: fuel.wait, label: `Lighting ${beads}` },
      minutes: snakeWait(fuel),
    },
    {
      title: top === 0 ? 'Lit briquettes onto the end' : 'Lit beads onto the head',
      text: snakeHead(fuel, top),
      change: { chim: null, mid: false, burn: 0.07 },
      minutes: 2,
    },
    {
      title: 'Water pan in the middle',
      text: 'Now the chimney’s out, your enamel tray on the charcoal grate in the middle, filled with warm water: it holds the heat low and steady.',
      change: { pan: 'water' },
      minutes: 3,
    },
    {
      title: 'Let it settle',
      text: settle,
      change: { grate: true, lid: 'on', lv: 'half', burn: 0.1 },
      timer: { minutes: 60, label: 'Settling' },
      minutes: 60,
      grill: GRILL.snake,
    },
    {
      title: 'Belly on over the water',
      text: 'Spread the cubes over the grate above the water pan, a finger apart so the smoke gets all round them. Lid shut for 2 hours, Weber’s time, until they’re dark and caramelised. Cooked over indirect heat the fat drips into the water, not the fire: AmazingRibs warn that over coals it flares and burns them.',
      change: { food: 'bites', pork: 'belly', coat: 'plain', char: 0.35, burn: 0.12 },
      timer: { minutes: 120, label: 'Smoke' },
      minutes: 120,
      grill: GRILL.snake,
    },
    {
      title: 'Into a tray of sauce, foil on',
      text: 'Tip them into a foil tray with the BBQ sauce, 2 tablespoons of honey and 125 ml of water, enough to come three-quarters of the way up them: Weber’s amounts for a kilo. Weber’s sauce is ¾ cup of tomato sauce simmered 5 minutes with brown sugar, cider vinegar and Worcestershire; a bottled BBQ sauce does. Toss, cover tight with foil and back on the grate in the middle, lid on, 2 hours until tender. While the lid’s up, top up the water pan with warm water.',
      change: { food: 'tray', wrapped: true, coat: 'sweet', char: 0.5, burn: 0.4 },
      timer: { minutes: 120, label: 'In the tray' },
      minutes: 120,
      grill: GRILL.snake,
    },
    {
      title: 'Foil off, let it go sticky',
      text: 'Uncover and give them 30–60 minutes more, stirring once, until the sauce has thickened and clings, and a skewer slides into a cube with no resistance. The sugar is safe in this low heat; it would burn over coals.',
      change: { wrapped: false, char: 0.85, burn: 0.58 },
      timer: { minutes: 30, label: 'Check the sauce' },
      minutes: 45,
      grill: GRILL.snake,
      target: 'Tender',
    },
    {
      title: 'Serve, then shut down',
      text: 'Straight from the tray, with toothpicks. Close every vent; unburnt beads keep for next time.',
      change: { ...SHUT, burn: 0.62 },
      minutes: 10,
    },
  ];
}

/* ---------- Roasts with crackling ---------- */

const SCORE =
  'Score the rind at 1 cm intervals, through the rind and just into the fat, about 3 mm deep, not into the meat.';

/** Buying and scoring: what Weber AU, Australian Pork and Heat Beads say makes crackling. */
function buyAndScore(cut: Cut): string {
  const buy =
    'Buy it from the counter, not vacuum-sealed (Weber: it’s much harder to crackle), with white skin and a good layer of fat under it, Heat Beads’ crackling rules.';
  switch (cut.value) {
    case 'loin':
      return `${buy} Rolled loin usually comes scored and tied; if not, score the rind at 1 cm intervals round the roll without cutting the string.`;
    case 'rack':
      return `${buy} ${SCORE} Wrap the exposed bones in foil so they don’t scorch, as Weber does.`;
    default:
      return `${buy} ${SCORE}`;
  }
}

const SCALD =
  'On a rack in the sink, pour a jug of boiling water over the rind and pat it completely dry, as Australian Pork does: the scores open and the skin tightens.';

function roastPrep(c: Choice): Step[] {
  const it = c.cut.name;
  if (c.night) {
    return [
      {
        title: 'Score, then dry overnight',
        text: `${buyAndScore(c.cut)} Pat it dry and sit it rind up on a rack over a tray in the fridge, uncovered, overnight: a dry rind is what crackles, and Australian Pork calls this a must. Pale, damp skin can take 24–48 hours, Weber says; cover the meat, not the rind, with plastic wrap if it’s that long.`,
        change: {},
        prep: true,
        minutes: OVERNIGHT,
      },
      {
        title: 'Scald and dry the rind',
        text: `Out of the fridge: ${SCALD.charAt(0).toLowerCase()}${SCALD.slice(1)} For more blistering, Serious Eats mixes a little baking powder into the salt that goes on next.`,
        change: {},
        prep: true,
        minutes: 10,
      },
    ];
  }
  return [
    {
      title: `Score, scald and dry the ${it}`,
      text: `${buyAndScore(c.cut)} ${SCALD} Rind up, uncovered, into the fridge while the fire gets going: Australian Pork dries it at least an hour, and overnight is better.`,
      change: {},
      prep: true,
      minutes: 30,
    },
  ];
}

function roastSteps(c: Choice, fuel: Fuel): Step[] {
  const off = offAt(c);
  const [, hi] = roastMinutes(c);
  const crackle = 25;
  const probeAt = 10;
  const ease = Math.round((hi - crackle - probeAt) / 5) * 5;
  const why =
    c.cut.value === 'loin'
      ? 'A rolled roast goes to 75 °C in the centre, FSANZ’s minimum: rolling puts the outside, where the bacteria are, in the middle.'
      : c.cut.value === 'belly'
        ? '77 °C is Australian Pork’s minimum for belly; going well past it is fine, since the fat only softens more.'
        : `${doneWhy(c)} It climbs 3–6 °C more as it rests, Weber says.`;
  const amount =
    c.cut.value === 'belly'
      ? 'Australian Pork uses a tablespoon of each for a kilo of belly'
      : 'Weber uses 2 teaspoons of oil and 2–3 of salt for a 1–2 kg roast';
  return [
    {
      title: 'Both baskets heaped, tray between',
      text: 'Pour into both Char-Baskets, heaped, and push them against the wall on opposite sides; a foil drip tray on the charcoal grate between them. A very hot fire is Heat Beads’ first rule of crackling: baskets heaped to overflowing.',
      change: { chim: null, coals: 'b2', fill: 'heaped', pan: 'dripC' },
      minutes: 5,
    },
    {
      title: 'Grate on, lid on, preheat hot',
      text: 'Grate handles over the baskets. Lid on with the vent centred over the middle, every vent wide open. About 10 minutes to 230–260 °C, Weber’s indirect high heat, then brush the grate clean: Weber cleans it first to keep flare-ups down.',
      change: { grate: true, lid: 'on', vent: 'c' },
      timer: { minutes: 10, label: 'Preheat' },
      minutes: 10,
      grill: GRILL.roast,
    },
    {
      title: 'Oil, salt, pork on',
      text: `Rub a little olive oil into the rind, then salt, working it into the scores (${amount}). Rind up in the middle of the grate, over the drip tray. Lid on, and don’t lift it for 20–30 minutes while the rind crackles: Weber’s blast of indirect high heat.`,
      change: { food: 'roast', pork: c.cut.shape, coat: 'plain', char: 0.1 },
      timer: { minutes: 20, label: 'Crackle' },
      minutes: crackle,
      grill: GRILL.roast,
    },
    {
      title: 'Crackled? Ease to roasting heat',
      text: `Lift the lid: the rind should be puffed and blistered all over. Still smooth in patches? Lid back on, 10 minutes more. Then close the lid vent halfway to bring it down to 190–230 °C, Weber’s indirect medium heat, and leave it about ${ease} minutes.${
        c.cut.value === 'belly'
          ? ' Weber’s belly gets 30–40 minutes at this heat.'
          : c.cut.value === 'loin'
            ? ` Weber’s rule is a minute a millimetre of height for medium: this ${c.loinCm} cm roll is about ${c.loinCm * 10} minutes, and about 20% longer for 75 °C.`
            : ' Weber’s rule is a minute a millimetre of thickness through the eye.'
      }`,
      change: { lv: 'half', char: 0.65 },
      timer: { minutes: ease, label: 'Roasting' },
      minutes: ease,
      grill: ROAST_MEDIUM,
    },
    {
      title: `Probe: off at ${off}`,
      text: `Probe ${c.cut.probe}: off at ${off}. ${why} Under? Lid on, check every 10 minutes. Still under after 30 more? The fire’s fading: open the lid vent fully and add 8–10 unlit ${fuel.beads} to each basket through the hinged sides.`,
      change: { char: 0.8 },
      timer: { minutes: probeAt, label: 'Check again' },
      minutes: probeAt,
      grill: ROAST_MEDIUM,
      target: off,
    },
    {
      title: 'Rest, then carve',
      text: 'Rest it 15 minutes, as Weber does, with foil loosely over the meat but not the rind, so the crackling stays crisp. Rind still chewy in places? Cut it off and put it back on the grate over the tray, lid on, 15 minutes while the meat rests: Weber’s fix. Then close every vent. Cut the crackling with scissors, then slice the meat.',
      change: { ...SHUT, char: 0.85 },
      timer: { minutes: 15, label: 'Rest' },
      minutes: 15,
    },
  ];
}

/* ---------- The cook ---------- */

/** The setup's numbers after the fuel: the grill, and what catches the fat. */
const STATS: Record<Setup, readonly { label: string; value: string }[]> = {
  direct: [
    { label: 'Grill', value: 'direct medium, 200–230 °C' },
    { label: 'Flare-ups', value: 'lid on, cool side' },
  ],
  basket: [
    { label: 'Grill', value: 'about 180–220 °C' },
    { label: 'Drip tray', value: 'yes, under the belly' },
  ],
  roast: [
    { label: 'Grill', value: '230–260 °C, then 190–230 °C' },
    { label: 'Drip tray', value: 'yes, between the baskets' },
  ],
  snake: [
    { label: 'Grill', value: '110–130 °C at the grate' },
    { label: 'Water pan', value: 'warm water, top up at 2 h' },
  ],
};

/** The pork's steps, numbers and order for its answers. */
export function porkCook(answers: Answers, fuel: Fuel): Tailored {
  const c = choiceOf(answers);
  const setup = setupOf(c);
  const { cut } = c;
  const off = offAt(c);

  let steps: Step[];
  switch (cut.kind) {
    case 'grill':
      steps = [...saltSteps(c, fuel), light('direct', fuel), SPREAD, PREHEAT_DIRECT, ...grillSteps(c)];
      break;
    case 'fillet':
      steps = [...saltSteps(c, fuel), light('direct', fuel), SPREAD, PREHEAT_DIRECT, ...filletSteps(c)];
      break;
    case 'strips':
      steps = stripSteps(c, fuel);
      break;
    case 'bites':
      steps = bitesSteps(c, fuel);
      break;
    case 'roast':
      steps = [...roastPrep(c), light('roast', fuel), ...roastSteps(c, fuel)];
      break;
  }

  const fuelStat =
    setup === 'snake'
      ? `snake, 2 wide${fuel.snakeTop.low ? ' + 1 on top' : ''}, half way`
      : amountOf(fuel, LOAD[setup]).short;

  const order = [
    cut.label,
    ...(c.thick ? [`${c.thick.cm} cm`] : []),
    ...(cut.value === 'loin' ? [`${c.loinCm} cm high`] : []),
    ...(cut.value === 'rack' ? [RACKS[c.rack].label] : []),
    ...(asksDone(cut) ? [`${c.done.label.toLowerCase()}, ${c.done.off} °C`] : []),
    ...(c.glazed ? ['glazed'] : []),
    ...(c.night
      ? [cut.kind === 'roast' ? 'dried overnight' : cut.kind === 'bites' ? 'rubbed overnight' : 'salted overnight']
      : []),
  ].join(' · ');

  const offNote =
    cut.kind === 'bites'
      ? 'a skewer slides in'
      : cut.value === 'loin'
        ? 'rolled: FSANZ'
        : cut.kind === 'roast'
          ? 'rest 15 min'
          : 'rest 3 min';

  return {
    order,
    readouts: [
      { label: 'Off at', value: off, target: true, note: offNote },
      { label: 'On the grill', value: onGrill(c) },
      { label: 'Grill', value: GRILL[setup] },
    ],
    stats: [{ label: 'Fuel', value: fuelStat }, ...STATS[setup]],
    steps,
  };
}
