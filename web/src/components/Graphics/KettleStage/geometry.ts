import type { Food, KettleState } from '@/lib/guide/kettle';

/** Marker references for one drawing: `url(#<prefix>-<name>)`. */
export type Paint = (name: 'arrow') => string;

export function paintFor(prefix: string): Paint {
  return name => `url(#${prefix}-${name})`;
}

export interface NoteSpec {
  text: string;
  x: number;
  y: number;
  align?: 'start' | 'middle';
  /** The point a leader line runs to. */
  to?: readonly [number, number];
}

/*
 * The side elevation, measured off Weber's front photo of the 57 cm
 * Master-Touch (14801024) and its spec (107 cm tall with the lid on, 20 cm
 * wheels), at 6.55 units a centimetre. It is cut through the front-to-back
 * plane: the front (bowl handle, front leg) is on the left, the back
 * (Tuck-Away hook, wheels) on the right.
 */

/** The side view's centre line, the rim, and the ground. */
export const CX = 320;
/** The side view's scale: 6.55 units a centimetre, off Weber's photos. */
export const SIDE_UNITS_PER_CM = 6.55;
export const RIM = 235;
export const GROUND = 765;
/** Half the rim's width, and the bowl's depth below it. */
export const BOWL_RX = 190;
export const BOWL_RY = 180;
/** The lid shell: half-width, dome height above its 6-unit lip, and how square its shoulders are. */
const LID_A = 184;
const LID_B = 103;
const LID_N = 2.25;
const LIP = RIM - 6;

/** Height of the lid's outer surface `dx` from the centre line. */
export function lidY(dx: number): number {
  const t = Math.min(1, Math.abs(dx) / LID_A);
  return LIP - LID_B * (1 - t ** LID_N) ** (1 / LID_N);
}

/** A point on the lid surface and the angle (degrees) of its outward normal from straight up. */
export function onLid(dx: number): { x: number; y: number; angle: number } {
  const slope = (lidY(dx + 0.5) - lidY(dx - 0.5)) / 1;
  return { x: CX + dx, y: lidY(dx), angle: (Math.atan(slope) * 180) / Math.PI };
}

/** The lid's outline from the left of its lip to the right, as path commands. */
export const LID_PATH = (() => {
  const pts: string[] = [];
  for (let dx = -LID_A; dx <= LID_A; dx += 4) pts.push(`${(CX + dx).toFixed(1)} ${lidY(dx).toFixed(1)}`);
  return `M${CX - BOWL_RX} ${RIM}V${LIP}H${CX - LID_A}L${pts.join('L')}H${CX + BOWL_RX}V${RIM}`;
})();

/** The bowl's outline, rim to rim round the bottom. */
export const BOWL_PATH = `M${CX - BOWL_RX} ${RIM}A${BOWL_RX} ${BOWL_RY} 0 0 0 ${CX + BOWL_RX} ${RIM}`;

/** The bowl wall's x on the `side` at height `y`. */
export function bowlX(y: number, side: -1 | 1): number {
  const t = Math.min(1, Math.max(0, (y - RIM) / BOWL_RY));
  return CX + side * BOWL_RX * Math.sqrt(1 - t * t);
}

/** Where the lid vent and thermometer sit, 17 cm and 9.5 cm out from the handle. */
export const VENT_DX = 111;
export const THERMO_DX = 62;

/** The ash catcher's vented band and bucket, and the legs' and wheels' layout. */
export const BAND = { top: 404, bottom: 468, half: 84 } as const;
/** The One-Touch marks on the band, in its own units from its top left: shut, smoke, open, the sweep arrow's middle, and their height. */
export const BAND_MARKS = { shut: 18, smoke: 48, open: 80, clean: 121, y: 50 } as const;
/** The One-Touch handle's x on the band for a setting between open (0), smoke (1) and shut (2): under its mark. */
export const bandHandleX = (vents: number): number =>
  vents <= 1
    ? BAND_MARKS.open - (BAND_MARKS.open - BAND_MARKS.smoke) * vents
    : BAND_MARKS.smoke - (BAND_MARKS.smoke - BAND_MARKS.shut) * (vents - 1);
/** The throttled-down handle: half way from open to the smoke mark, as the vents' `smoke` setting draws it. */
export const NUDGED = 0.5;
export const BUCKET_BOTTOM = 534;
export const FRONT_LEG = { top: [232, BAND.top], foot: [104, GROUND] } as const;
export const BACK_LEG = { top: [368, BAND.top], axle: [428, GROUND - 65] } as const;
export const WHEEL_R = 65;
export const RACK_Y = 692;

/** A tube of width `w` from one point to another, as a closed path. */
export function tube(x0: number, y0: number, x1: number, y1: number, w: number): string {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const nx = (-(y1 - y0) / len) * (w / 2);
  const ny = ((x1 - x0) / len) * (w / 2);
  const p = (x: number, y: number): string => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M${p(x0 + nx, y0 + ny)}L${p(x1 + nx, y1 + ny)}L${p(x1 - nx, y1 - ny)}L${p(x0 - nx, y0 - ny)}Z`;
}

/** The x of a leg at height `y`. */
export function legX(leg: { top: readonly [number, number] }, end: readonly [number, number], y: number): number {
  const [x0, y0] = leg.top;
  const [x1, y1] = end;
  return x0 + ((y - y0) / (y1 - y0)) * (x1 - x0);
}

/** Food's x on the side cutaway, so it can slide from spot to spot. */
export const SIDE_FOOD_X: Record<Food, number> = {
  steakL: 240,
  steakR: 410,
  wingsR: 410,
  wingsL: 230,
  spatchR: 400,
  spatchL: 236,
  drumsR: 410,
  drumsL: 232,
  marylR: 410,
  marylL: 234,
  thighsR: 410,
  thighsL: 232,
  filletsR: 410,
  filletsL: 232,
  breastR: 410,
  breastL: 234,
  tendersR: 410,
  tendersL: 232,
  chopsL: 232,
  chopsR: 410,
  ribs: 318,
  ribsCut: 318,
  chicken: 320,
  cornL: 240,
  huskL: 240,
  huskR: 410,
  porkL: 232,
  porkR: 410,
  roast: 320,
  bites: 320,
  tray: 320,
  ham: 320,
  rind: 320,
};

/** Whether a food is chicken, which `chicken.tsx` draws: a whole bird, a spatchcock or pieces. */
export const isChicken = (food: Food): boolean =>
  food === 'chicken' || /^(spatch|wings|drums|maryl|thighs|fillets|breast|tenders)[LR]$/.test(food);

/** Whether a food is pork, which `pork.tsx` draws: pieces, a roast, belly bites or their tray. */
export const isPork = (food: Food): boolean =>
  food === 'porkL' || food === 'porkR' || food === 'roast' || food === 'bites' || food === 'tray';

/** The top view's centre. */
export const C = 210;

/** A point at `angle` degrees (clockwise from 3 o'clock) and radius `r` from the centre. */
export function polar(angle: number, r: number): [number, number] {
  return [C + r * Math.cos((angle * Math.PI) / 180), C + r * Math.sin((angle * Math.PI) / 180)];
}

/** Where the lid vent sits over the top view. */
export function ventAt(s: KettleState): [number, number] {
  if (s.food === 'ribs' || s.food === 'ribsCut' || s.food === 'bites' || s.food === 'tray') return [252, 190];
  if (s.vent === 'c') return [C, C];
  return s.vent === 'l' ? [120, 140] : [300, 140];
}
