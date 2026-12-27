/** What the kettle looks like at one moment: the drawings render exactly this. */
export interface KettleState {
  lid: 'on' | 'off';
  /** Where the lid vent sits: over the left, centre or right of the grate. */
  vent: 'l' | 'c' | 'r';
  /** The bottom vents, set with the One-Touch handle. */
  vents: 'open' | 'smoke' | 'closed';
  /** The lid vent. */
  lv: 'open' | 'half' | 'closed';
  grate: boolean;
  coals: null | 'bank' | 'b1' | 'b2' | 'snake';
  /** How full each Char-Basket is: two-thirds, level with its rim, or heaped over it. */
  fill: 'low' | 'level' | 'heaped';
  lit: boolean;
  /** How far round the snake has burnt, 0 to 1. */
  burn: number;
  /** Rows on top of the snake's two-wide base: none for Weber's own snake, two for 135–150 °C. */
  snakeTop: 0 | 1 | 2;
  /** Beads across the snake's base: two, or three for a cold or windy day. */
  snakeBase: 2 | 3;
  /** Bigger briquettes than Heat Beads Classic: Heat Beads Competition and Weber's. */
  big: boolean;
  /** How far round the snake runs, in degrees. */
  sweep: number;
  chunks: boolean;
  /** `dripWater` is the middle drip tray with water in it. */
  pan: null | 'water' | 'dripR' | 'dripC' | 'dripWater';
  food: null | Food;
  /** Which lamb chops are on: the drawings show their shape. */
  chop: 'loin' | 'cutlet' | 'forequarter';
  /** What's on the chicken: the drawings tint it with the marinade or the crumb. */
  coat: 'plain' | 'marinated' | 'sweet' | 'crumbed';
  /** Which cut of pork is on: the drawings show its shape. */
  pork: PorkShape;
  /** The leg ham's weight in kilos: the drawings size it, a half leg or a whole one. */
  ham: number;
  /** Pieces of ham rind crisp on the grate beside the ham. */
  strips: boolean;
  /** Chops or steaks stand on their fat edge over the coals, held together in the tongs. */
  edge: boolean;
  /** The food is wrapped in butcher paper. */
  wrapped: boolean;
  /** Short ribs laid out to scale from above, when there's a count of them; else the drawing's own rack. */
  ribs: readonly Piece[];
  /** How browned the food is, 0 to 1: char on bare corn, a blackened husk. */
  char: number;
  chim: null | 'ground' | 'groundLit' | 'on' | 'onLit' | 'pour';
  /** Firelighters burning on the charcoal grate. */
  cubes: number;
  /** The chimney and its firelighters stand in the middle of the charcoal grate, clear of a snake round the edge. */
  mid: boolean;
  /** Hide the lid vent marker (the parts diagram numbers it instead). */
  noVentMark?: boolean;
}

/**
 * A cut of pork as the drawings show it: pieces for the grill (a bone-in chop,
 * a boneless loin steak, a marbled scotch steak, a whole fillet, belly strips)
 * or a roast (a slab of belly, a rolled loin, a rack).
 */
export type PorkShape = 'chop' | 'steak' | 'scotch' | 'fillet' | 'strip' | 'belly' | 'loin' | 'rack';

/** One piece of meat from above, centred (x, y) top-view units from the kettle's centre, turned `angle` degrees. */
export interface Piece {
  x: number;
  y: number;
  /** Across the bones, and along them. */
  w: number;
  l: number;
  angle: number;
  /** Which end the bones stick out of, along the length. */
  tip: 1 | -1;
  /** How far the bones stick out. */
  bone: number;
  /** How many bones: 1 for a single rib, 3 or 4 for a rack. */
  bones: number;
  /**
   * How far in from each end along the length it's wrapped in foil, because
   * that end sits over the snake: `lo` from the −l/2 end, `hi` from the +l/2 end.
   */
  foil?: { lo: number; hi: number };
  /** A wireless probe is in it, from its bare end. */
  probe?: boolean;
}

/** The end a probe goes in from, along the length: the end clear of the snake, or the one the bones don't stick out of. */
export function bareEnd(p: Piece): 1 | -1 {
  if (p.foil && p.foil.lo !== p.foil.hi) return p.foil.lo < p.foil.hi ? -1 : 1;
  return p.tip > 0 ? -1 : 1;
}

/**
 * `ribs` is a whole rack; `ribsCut` the same rack cut into single ribs. `chops`
 * are lamb chops, shaped by `chop`. `corn` is husked cobs, `husk` cobs in their
 * husks. `chicken` is a whole bird in the middle; `spatch` a spatchcocked one,
 * and the rest chicken pieces. `pork` is pieces of pork shaped by `pork`;
 * `roast` a pork roast in the middle; `bites` cubes of belly over the water
 * pan, and `tray` the same in a foil tray of sauce, covered when `wrapped`.
 * `ham` is a leg ham in the middle, its rind beside it when `strips`; `rind` is
 * the rind alone, once the ham's off. L is over the coals, R the cool side.
 */
export type Food =
  | 'steakL'
  | 'steakR'
  | 'wingsR'
  | 'wingsL'
  | 'spatchR'
  | 'spatchL'
  | 'drumsR'
  | 'drumsL'
  | 'marylR'
  | 'marylL'
  | 'thighsR'
  | 'thighsL'
  | 'filletsR'
  | 'filletsL'
  | 'breastR'
  | 'breastL'
  | 'tendersR'
  | 'tendersL'
  | 'chopsL'
  | 'chopsR'
  | 'ribs'
  | 'ribsCut'
  | 'chicken'
  | 'cornL'
  | 'huskL'
  | 'huskR'
  | 'porkL'
  | 'porkR'
  | 'roast'
  | 'bites'
  | 'tray'
  | 'ham'
  | 'rind';

export const BASE: KettleState = {
  lid: 'off',
  vent: 'r',
  vents: 'open',
  lv: 'open',
  grate: false,
  coals: null,
  fill: 'level',
  lit: true,
  burn: 0,
  snakeTop: 1,
  snakeBase: 2,
  big: false,
  sweep: 190,
  chunks: false,
  pan: null,
  food: null,
  chop: 'loin',
  coat: 'plain',
  pork: 'chop',
  ham: 6,
  strips: false,
  edge: false,
  wrapped: false,
  ribs: [],
  char: 0,
  chim: null,
  cubes: 0,
  mid: false,
};

/** Whether the fire gives off heat. */
export function isHot(s: KettleState): boolean {
  if (!s.coals) return false;
  return s.coals === 'snake' ? s.burn > 0 : s.lit;
}

export type CoalLook = 'hot' | 'unlit' | 'ash';

/** The snake starts at this angle (degrees, clockwise from 3 o'clock); `sweep` says how far round it runs. */
export const SNAKE_START = 200;

/** How far round this snake runs, in degrees. */
export const snakeSweep = (s: KettleState): number => s.sweep;

/**
 * The top-down drawing's scale: the 43 cm charcoal grate (Weber part 7441)
 * is drawn 300 units across, about 7 units a centimetre. The snake and the
 * meat on the grate are both drawn at it, so what fits on the drawing fits in
 * the kettle.
 */
export const TOP_UNITS_PER_CM = 300 / 43.2;
/** The cooking grate's radius in those units: 54.6 cm across (Weber part 7436). */
export const GRATE_R = (54.6 / 2) * TOP_UNITS_PER_CM;
/** Where the snake's outside edge sits, leaning on the bowl just past the charcoal grate's rim. */
const SNAKE_OUTER = 157;

/** The snake's rings from above, in units from the centre: its base rows, the rows on top, and its inside edge. */
export interface SnakeRings {
  /** A briquette's radius from above: about 3.7 cm across leaning, 4.2 cm for the bigger ones. */
  r: number;
  base: readonly number[];
  tops: readonly number[];
  /** The inside edge of the snake: the meat should stay inside this, or over the open end. */
  inner: number;
}

export function snakeRings(s: Pick<KettleState, 'big' | 'snakeBase' | 'snakeTop'>): SnakeRings {
  const r = (s.big ? 4.2 : 3.7) * TOP_UNITS_PER_CM * 0.5;
  const base = Array.from({ length: s.snakeBase }, (_, i) => SNAKE_OUTER - r - 2 * r * i);
  // One on top sits in the dip between two; two on a two-wide base stack straight up; two on three sit in its dips.
  const dips = base.slice(1).map((b, i) => (b + (base[i] ?? b)) / 2);
  const tops =
    s.snakeTop === 0
      ? []
      : s.snakeTop === 1
        ? [dips[Math.floor((dips.length - 1) / 2)] ?? 0]
        : s.snakeBase === 2
          ? base
          : dips;
  return { r, base, tops, inner: Math.min(...base) - r };
}

/**
 * About how many briquettes a snake takes: each row's length round the ring
 * over a briquette's width, less the 4 left bare at the head of each top row.
 */
export function snakeBeads(s: Pick<KettleState, 'big' | 'snakeBase' | 'snakeTop' | 'sweep'>): number {
  const { r, base, tops } = snakeRings(s);
  const along = (radius: number): number => Math.round((((s.sweep * Math.PI) / 180) * radius) / (2 * r));
  return base.reduce((n, b) => n + along(b), 0) + tops.reduce((n, t) => n + along(t) - 4, 0);
}

/** A snake briquette at fraction p along it, when the fire has reached `burn`. */
export function snakeLook(p: number, burn: number): CoalLook {
  if (burn <= 0) return 'unlit';
  if (p < burn - 0.1) return 'ash';
  if (p < burn + 0.04) return 'hot';
  return 'unlit';
}

/** The kettle's settings as short phrases, for the step card. */
export function settings(s: KettleState): string[] {
  const out = [
    s.lid === 'on' ? 'Lid on' : 'Lid off',
    s.grate ? 'Grate in' : 'Grate out',
    { open: 'Bottom vents open', smoke: 'Bottom vents on smoke', closed: 'Bottom vents shut' }[s.vents],
  ];
  if (s.lid === 'on') out.push({ open: 'Lid vent open', half: 'Lid vent half', closed: 'Lid vent shut' }[s.lv]);
  return out;
}

/** Each step's state: the base, then every step's changes applied in order. */
export function accumulate(changes: readonly Partial<KettleState>[], base: KettleState = BASE): KettleState[] {
  let state = base;
  return changes.map(change => (state = { ...state, ...change }));
}
