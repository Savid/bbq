import type { JSX } from 'react';
import type { Food, KettleState } from '@/lib/guide/kettle';
import { isChicken } from './geometry';
import { THICK, THIN } from './paint';

type Coat = KettleState['coat'];

/** An ellipse as a path, so the coat and the browning can be laid over it. */
const oval = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;

/** Crumbs speckled over a crumbed piece, from its centre. */
const CRUMBS = [
  [-9, -3],
  [-3, 4],
  [4, -4],
  [10, 2],
  [-13, 3],
  [1, -1],
  [-6, -6],
  [7, 5],
] as const;

/**
 * One piece of chicken, drawn from `d` about (0, 0): its skin, the marinade
 * over it (darker when sweet), golden crumb, and browning as it cooks, with
 * the outline on top. A knuckle of bone pokes out at `knuckle` if it has one.
 */
function Piece({
  d,
  x = 0,
  y = 0,
  rotate = 0,
  coat,
  char,
  knuckle,
  stroke = THIN,
  crumbs = true,
}: {
  d: string;
  x?: number;
  y?: number;
  rotate?: number;
  coat: Coat;
  char: number;
  knuckle?: number;
  stroke?: number;
  /** Speckle a crumbed piece; too small a piece only goes golden. */
  crumbs?: boolean;
}): JSX.Element {
  const crumbed = coat === 'crumbed';
  return (
    <g transform={x || y || rotate ? `translate(${x} ${y})${rotate ? ` rotate(${rotate})` : ''}` : undefined}>
      <path d={d} className={crumbed ? 'fill-art-corn' : 'fill-art-food'} />
      {(coat === 'marinated' || coat === 'sweet') && (
        <path d={d} opacity={coat === 'sweet' ? 0.7 : 0.35} className="fill-art-wood" />
      )}
      {char > 0 && <path d={d} opacity={(char * (crumbed ? 0.3 : 0.5)).toFixed(2)} className="fill-doneness-crust" />}
      {crumbed && crumbs && (
        <g className="fill-art-wood">
          {CRUMBS.map(([cx, cy]) => (
            <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={1.1} />
          ))}
        </g>
      )}
      <path d={d} fill="none" strokeWidth={stroke} className="stroke-art-ink" />
      {knuckle !== undefined && (
        <rect
          x={knuckle}
          y="-4"
          width="9"
          height="8"
          rx="4"
          strokeWidth={THIN}
          className="fill-surface stroke-art-ink"
        />
      )}
    </g>
  );
}

/* Each piece from above, thick end to the left, about to scale with the wings the kettle already drew. */
const WING = 'M-20-4c6-9 20-9 26-2l12 2c5 2 5 8 0 10l-12 2c-6 7-20 7-26-2z';
const DRUM = 'M-24 0c0-9 7-13 15-13 7 0 11 5 17 8l9 2v6l-9 2c-6 3-10 8-17 8-8 0-15-4-15-13z';
const THIGH = 'M-18-9c5-7 27-7 33 0 4 6 3 16-2 20-9 5-25 5-31-1-4-5-4-14 0-19z';
const MARYLAND = 'M-31-9c5-7 25-8 31-1 3 2 6 4 10 4l10 1c3 1 3 6 0 7l-10 1c-4 0-7 2-10 4-6 7-26 6-31 0-4-5-4-11 0-16z';
const FILLET = 'M-19-8c6-6 18-7 28-4s14 9 10 15-14 9-24 7-18-6-17-11 0-4 3-7z';
const BREAST = 'M-28 0c0-9 10-13 22-13 14 0 30 6 34 13-4 7-20 13-34 13-12 0-22-4-22-13z';
const TENDER = 'M-22 0c0-4 5-6 12-6h16c7 0 12 3 12 6s-5 6-12 6H-10c-7 0-12-2-12-6z';
const BODY = 'M-30-32c18-10 46-8 60 4 10 9 10 47 0 56-14 12-42 14-60 4-12-8-14-52 0-64z';

type Group = 'wings' | 'drums' | 'maryl' | 'thighs' | 'fillets' | 'breast' | 'tenders';

/** Each piece's shape, its knuckle of bone, and where they lie: on the cool side (R) or over the coals (L). */
const LAYOUT: Record<
  Group,
  { d: string; knuckle?: number; R: readonly [number, number][]; L: readonly [number, number][] }
> = {
  wings: {
    d: WING,
    R: [
      [247, 174],
      [292, 174],
      [337, 174],
      [247, 228],
      [292, 228],
      [337, 228],
      [247, 282],
      [292, 282],
      [337, 282],
    ],
    L: [
      [78, 150],
      [122, 150],
      [78, 210],
      [122, 210],
      [78, 270],
      [122, 270],
    ],
  },
  drums: {
    d: DRUM,
    knuckle: 22,
    R: [
      [264, 172],
      [330, 178],
      [264, 228],
      [330, 234],
      [264, 284],
      [330, 290],
    ],
    L: [
      [76, 150],
      [138, 156],
      [76, 210],
      [138, 216],
      [76, 270],
      [138, 276],
    ],
  },
  maryl: {
    d: MARYLAND,
    knuckle: 20,
    R: [
      [266, 188],
      [336, 194],
      [266, 258],
      [336, 264],
    ],
    L: [
      [80, 176],
      [146, 182],
      [80, 246],
      [146, 252],
    ],
  },
  thighs: {
    d: THIGH,
    R: [
      [270, 174],
      [324, 178],
      [270, 230],
      [324, 234],
      [270, 286],
      [324, 290],
    ],
    L: [
      [80, 150],
      [134, 154],
      [80, 210],
      [134, 214],
      [80, 270],
      [134, 274],
    ],
  },
  fillets: {
    d: FILLET,
    R: [
      [270, 174],
      [326, 180],
      [270, 230],
      [326, 236],
      [270, 286],
      [326, 292],
    ],
    L: [
      [82, 150],
      [138, 156],
      [82, 210],
      [138, 216],
      [82, 270],
      [138, 276],
    ],
  },
  breast: {
    d: BREAST,
    R: [
      [272, 190],
      [334, 222],
      [272, 254],
      [334, 286],
    ],
    L: [
      [84, 168],
      [140, 200],
      [84, 232],
      [140, 264],
    ],
  },
  tenders: {
    d: TENDER,
    R: [
      [270, 166],
      [328, 172],
      [270, 206],
      [328, 212],
      [270, 246],
      [328, 252],
      [270, 286],
      [328, 292],
    ],
    L: [
      [82, 146],
      [140, 152],
      [82, 186],
      [140, 192],
      [82, 226],
      [140, 232],
      [82, 266],
      [140, 272],
    ],
  },
};

/** A spatchcocked bird from above, legs to the left: thighs and drumsticks splayed out, wings tucked at the breast. */
function Spatchcock({ x, y, coat, char }: { x: number; y: number; coat: Coat; char: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-1, 1].map(side => (
        <g key={side}>
          <Piece d={DRUM} x={-62} y={side * 36} rotate={180 - side * 20} coat={coat} char={char} knuckle={22} />
          <Piece d={WING} x={36} y={side * 40} rotate={side * 30} coat={coat} char={char} />
          <Piece d={THIGH} x={-34} y={side * 26} coat={coat} char={char} />
        </g>
      ))}
      <Piece d={BODY} coat={coat} char={char} stroke={THICK} />
      <path d="M-24 0H26" strokeWidth={THIN} className="stroke-art-ink-soft" />
    </g>
  );
}

/** The whole bird from above: its body, breastbone, and the drumsticks towards the front. */
function Whole({ coat, char }: { coat: Coat; char: number }): JSX.Element {
  return (
    <g>
      <Piece d={oval(160, 192, 19, 9)} coat={coat} char={char} />
      <Piece d={oval(160, 228, 19, 9)} coat={coat} char={char} />
      <Piece d={oval(216, 210, 50, 38)} coat={coat} char={char} stroke={THICK} />
      <path d="M196 196c10 8 30 8 40 0" strokeWidth={THIN} fill="none" className="stroke-art-ink" />
    </g>
  );
}

const groupOf = (food: Food): Group | 'spatch' | 'chicken' | undefined => {
  if (!isChicken(food)) return undefined;
  return food === 'chicken' ? 'chicken' : (food.slice(0, -1) as Group | 'spatch');
};

/** Chicken from above: the whole bird, a spatchcock, or a grate's worth of one cut. */
export function ChickenTop({ food, coat, char }: { food: Food; coat: Coat; char: number }): JSX.Element | null {
  const group = groupOf(food);
  if (!group) return null;
  if (group === 'chicken') return <Whole coat={coat} char={char} />;
  const side = food.endsWith('L') ? 'L' : 'R';
  if (group === 'spatch')
    return <Spatchcock x={side === 'L' ? 128 : 300} y={side === 'L' ? 214 : 224} coat={coat} char={char} />;
  const { d, knuckle, ...at } = LAYOUT[group];
  return (
    <g>
      {at[side].map(([x, y], i) => (
        <Piece
          key={`${x},${y}`}
          d={d}
          x={x}
          y={y}
          rotate={group === 'wings' ? (i % 2 ? -28 : 24) : i % 2 ? -8 : 8}
          coat={coat}
          char={char}
          knuckle={knuckle}
        />
      ))}
    </g>
  );
}

/** Each cut side on, as it lies on the grate (whose bars are at y 279): offsets along the cut, and its half-size. */
const SIDE: Record<Group | 'spatch' | 'chicken', { at: readonly number[]; rx: number; ry: number }> = {
  chicken: { at: [], rx: 0, ry: 0 },
  spatch: { at: [0], rx: 64, ry: 18 },
  wings: { at: [-34, 0, 34], rx: 16, ry: 9 },
  drums: { at: [-40, 0, 40], rx: 19, ry: 9 },
  maryl: { at: [-30, 30], rx: 27, ry: 11 },
  thighs: { at: [-36, 0, 36], rx: 17, ry: 10 },
  fillets: { at: [-36, 0, 36], rx: 17, ry: 6 },
  breast: { at: [-30, 30], rx: 27, ry: 11 },
  tenders: { at: [-36, 0, 36], rx: 15, ry: 5 },
};

/** Chicken on the side cutaway at `x`: a whole bird, a spatchcock flat on the grate, or a row of pieces. */
export function ChickenSide({
  food,
  x,
  coat,
  char,
}: {
  food: Food;
  x: number;
  coat: Coat;
  char: number;
}): JSX.Element | null {
  const group = groupOf(food);
  if (!group) return null;
  if (group === 'chicken') {
    return (
      <g>
        <Piece d={oval(320, 252, 56, 27)} coat={coat} char={char} stroke={THICK} />
        <Piece d={oval(268, 268, 17, 8)} coat={coat} char={char} stroke={THICK} />
      </g>
    );
  }
  const { at, rx, ry } = SIDE[group];
  return (
    <g>
      {at.map((dx, i) => (
        <Piece
          key={dx}
          d={oval(0, 0, rx, ry)}
          x={x + dx}
          y={278 - ry + (group === 'wings' ? (i % 2) * 2 : 0)}
          coat={coat}
          char={char}
          stroke={THICK}
          crumbs={false}
        />
      ))}
    </g>
  );
}
