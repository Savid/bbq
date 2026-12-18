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
  pan: null | 'water' | 'dripR' | 'dripC';
  food: null | Food;
  /** Which lamb chops are on: the drawings show their shape. */
  chop: 'loin' | 'cutlet' | 'forequarter';
  /** What's on the chicken: the drawings tint it with the marinade or the crumb. */
  coat: 'plain' | 'marinated' | 'sweet' | 'crumbed';
  /** The food is wrapped in butcher paper. */
  wrapped: boolean;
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
 * `ribs` is a whole rack; `ribsCut` the same rack cut into single ribs. `chops`
 * are lamb chops, shaped by `chop`. `corn` is husked cobs, `husk` cobs in their
 * husks. `chicken` is a whole bird in the middle; `spatch` a spatchcocked one,
 * and the rest chicken pieces. L is over the coals, R the cool side.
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
  | 'huskR';

export const BASE: KettleState = {
  lid: 'off',
  vent: 'r',
  vents: 'open',
  lv: 'open',
  grate: false,
  coals: null,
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
  wrapped: false,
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

/** The snake starts at this angle (degrees, clockwise from 3 o'clock) and runs this far round. */
export const SNAKE_START = 200;
export const SNAKE_SWEEP = 190;

/** How far round this snake runs, in degrees. */
export const snakeSweep = (s: KettleState): number => s.sweep;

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
