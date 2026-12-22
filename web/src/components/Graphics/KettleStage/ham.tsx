import type { JSX } from 'react';
import { WHOLE_LEG_KG } from '@/lib/guide/ham';
import type { KettleState } from '@/lib/guide/kettle';
import { C } from './geometry';
import { THICK, THIN } from './paint';
import { Cooked, Rind } from './pork';

type Coat = KettleState['coat'];

/** How wide the ham is from above, as [along it, half its width], hock first; about 7 units a centimetre. */
type Outline = readonly (readonly [number, number])[];
/** A 6 kg half leg: about 28 cm from the hock to the cut face, 22 cm across. */
const HALF: Outline = [
  [-92, 17],
  [-72, 23],
  [-50, 42],
  [-22, 64],
  [12, 75],
  [46, 75],
  [74, 68],
  [88, 60],
];
/** A 9 kg whole leg: about 45 cm, rounded off at the hip end. */
const WHOLE: Outline = [
  [-150, 17],
  [-118, 21],
  [-88, 29],
  [-52, 52],
  [-10, 71],
  [35, 80],
  [80, 76],
  [118, 62],
  [140, 42],
  [150, 24],
  [154, 0],
];

/** Half the width `y` along the ham, smoothed through its outline's points. */
function halfWidth(outline: Outline, y: number): number {
  const i = Math.max(
    0,
    Math.min(
      outline.length - 2,
      outline.findIndex(([at], j) => at <= y && y <= (outline[j + 1]?.[0] ?? at))
    )
  );
  const at = (j: number): readonly [number, number] => outline[Math.max(0, Math.min(outline.length - 1, j))] ?? [0, 0];
  const [[, a], [y1, b], [y2, c], [, d]] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const t = (y - y1) / (y2 - y1);
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3);
}

const f1 = (v: number): string => v.toFixed(1);

/** A ham's outline and the diamonds scored across its fat, drawn once for each shape. */
function drawn(outline: Outline): { d: string; score: string; from: number; to: number } {
  const from = outline[0]?.[0] ?? 0;
  const to = outline.at(-1)?.[0] ?? 0;
  const ys = Array.from({ length: Math.floor((to - from) / 3) + 1 }, (_, i) => from + i * 3);
  if (ys.at(-1) !== to) ys.push(to);
  const side = (s: 1 | -1): string[] => ys.map(y => `${f1(s * halfWidth(outline, y))} ${f1(y)}`);
  const d = `M${side(-1).join('L')}L${side(1).reverse().join('L')}Z`;

  // Two sets of slanting cuts, kept inside the fat: off the foil at the hock, and in from the edge.
  const score: string[] = [];
  const top = from + 34;
  const bottom = to - (outline === HALF ? 16 : 6);
  for (const slant of [1, -1]) {
    for (let c = -300; c <= 300; c += 22) {
      const run: string[] = [];
      for (let y = top; y <= bottom; y += 3) {
        const x = slant * (y * 0.8 + c);
        if (Math.abs(x) < halfWidth(outline, y) - 5) run.push(`${f1(x)} ${y}`);
        else if (run.length) break;
      }
      if (run.length > 2) score.push(`M${run[0] ?? ''}L${run.at(-1) ?? ''}`);
    }
  }
  return { d, score: score.join(''), from, to };
}

const HALF_DRAWN = drawn(HALF);
const WHOLE_DRAWN = drawn(WHOLE);

/** The ham's shape for its weight, and how much bigger or smaller than the drawn one: its length goes with the cube root. */
function shapeOf(kg: number): { whole: boolean; k: number } {
  const whole = kg >= WHOLE_LEG_KG;
  return { whole, k: Math.cbrt(kg / (whole ? 9 : 6)) };
}

const FOIL = 'fill-art-fill-strong stroke-art-ink';

/** A piece of rind, 5 × 3 cm, and where they lie: beside the hock while the ham's on, spread over the middle after. */
const PIECE = 'M-15-9q2-2 5-1 5 1 10 0t11 0q4 0 5 3l1 11q0 4-4 4-6-2-11 0t-12 0q-4 0-5-4z';
const PIECE_BLISTERS = [
  [-9, -3],
  [-1, 3],
  [7, -3],
  [10, 4],
] as const;
const BESIDE = [-1, 1].flatMap(s => [
  [s * 52, -146, s * 14],
  [s * 78, -122, s * 34],
  [s * 50, -118, s * -8],
]) as readonly (readonly [number, number, number])[];
const SPREAD = [-60, -20, 20, 60].flatMap((y, row) =>
  [-42, 0, 42].map((x, col) => [x + (row % 2 ? 6 : -6), y, ((row * 3 + col) % 4) * 9 - 14] as const)
);

function Pieces({ at, char }: { at: readonly (readonly [number, number, number])[]; char: number }): JSX.Element {
  return (
    <g>
      {at.map(([x, y, turn]) => (
        <g key={`${x},${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <Rind d={PIECE} char={char} blisters={PIECE_BLISTERS} />
        </g>
      ))}
    </g>
  );
}

/**
 * A leg ham from above, lying along the gap between the baskets: the fat
 * scored in diamonds, foil round the hock and over a half leg's cut face, and
 * the rind beside the hock; or the rind alone, once the ham's off.
 */
export function HamTop({
  food,
  kg,
  strips,
  coat,
  char,
}: {
  food: 'ham' | 'rind';
  kg: number;
  strips: boolean;
  coat: Coat;
  char: number;
}): JSX.Element {
  if (food === 'rind') {
    return (
      <g transform={`translate(${C} ${C})`}>
        <Pieces at={SPREAD} char={char} />
      </g>
    );
  }
  const { whole, k } = shapeOf(kg);
  const { d, score, from, to } = whole ? WHOLE_DRAWN : HALF_DRAWN;
  return (
    <g transform={`translate(${C} ${C})`}>
      {strips && <Pieces at={BESIDE} char={char} />}
      <g transform={`scale(${k.toFixed(3)})`}>
        <Cooked d={d} coat={coat} char={char} />
        <path d={score} fill="none" strokeWidth={THIN} className="stroke-art-ink-soft" />
        <path
          d={`M-22 ${from + 30}q4-10 1-20t3-16q18-7 36 0 2 8 1 17t3 19q-22 7-44 0z`}
          strokeWidth={THICK}
          className={FOIL}
        />
        <path
          d={`M-12 ${from - 2}l5 14-4 12M6 ${from - 3}l-3 13 6 14`}
          fill="none"
          strokeWidth={THIN}
          className="stroke-art-ink-soft"
        />
        {!whole && (
          <>
            <path d={`M-71 ${to - 16}q70 12 142 0l-7 20q-64 13-128 0z`} strokeWidth={THICK} className={FOIL} />
            <path
              d={`M-46 ${to - 6}l14 6 16-5 18 7 17-6 20 5`}
              fill="none"
              strokeWidth={THIN}
              className="stroke-art-ink-soft"
            />
          </>
        )}
      </g>
    </g>
  );
}

/** The ham end on, 144 across and 104 high, sitting on the grate at y 0: its fat, and the scores round it. */
const END = 'M-50 0C-68-8-74-30-72-52-69-84-38-104 0-104S69-84 72-52C74-30 68-8 50 0Z';
const END_SCORE =
  'M-66-60C-40-44-20-40-8-40M-54-82C-34-62-20-52-8-46M-30-98C-22-78-14-62-6-52M0-104V-56M30-98C22-78 14-62 6-52M54-82C34-62 20-52 8-46M66-60C40-44 20-40 8-40M-60-34C-64-66-34-90 0-90S64-66 60-34M-44-30C-46-56-26-74 0-74S46-56 44-30';

/** Rind side on, on the grate's bars at y 279: curling up at the ends as it crisps. */
function RindSide({ x, char }: { x: number; char: number }): JSX.Element {
  const lift = 3 + 6 * char;
  return (
    <Rind
      d={`M${x - 16} ${f1(277 - lift)}Q${x} ${f1(277 + lift * 0.4)} ${x + 16} ${f1(277 - lift)}l1-5Q${x} ${f1(271 + lift * 0.3)} ${x - 17} ${f1(272 - lift)}z`}
      char={char}
      blisters={[]}
    />
  );
}

/**
 * A leg ham on the side cutaway, seen from the hock end, since it lies along
 * the gap between the baskets; or its rind alone.
 */
export function HamSide({
  food,
  x,
  kg,
  strips,
  coat,
  char,
}: {
  food: 'ham' | 'rind';
  x: number;
  kg: number;
  strips: boolean;
  coat: Coat;
  char: number;
}): JSX.Element {
  if (food === 'rind') {
    return (
      <g>
        {[-42, 0, 42].map(dx => (
          <RindSide key={dx} x={x + dx} char={char} />
        ))}
      </g>
    );
  }
  const { k } = shapeOf(kg);
  return (
    <g>
      <g transform={`translate(${x} 279) scale(${k.toFixed(3)})`}>
        <Cooked d={END} coat={coat} char={char} />
        <path d={END_SCORE} fill="none" strokeWidth={THIN} className="stroke-art-ink-soft" />
        <path
          d="M-20-40q-2-16 10-20 10-6 22 0 11 5 9 19 1 14-10 19-11 5-22 0-10-5-9-18z"
          strokeWidth={THICK}
          className={FOIL}
        />
        <path
          d="M-10-50l7 9-6 10M4-54l-2 12 9 6M-2-42l3 14"
          fill="none"
          strokeWidth={THIN}
          className="stroke-art-ink-soft"
        />
      </g>
      {strips && [-68, 68].map(dx => <RindSide key={dx} x={x + dx} char={char} />)}
    </g>
  );
}
