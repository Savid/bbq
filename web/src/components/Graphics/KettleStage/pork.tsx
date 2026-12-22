import type { JSX } from 'react';
import type { Food, KettleState, PorkShape } from '@/lib/guide/kettle';
import { C, isPork } from './geometry';
import { EdgeSide, EdgeTop } from './edge';
import { THICK, THIN } from './paint';

type Coat = KettleState['coat'];

/**
 * Cooked pork: the meat, a sweet glaze darkening it, and browning as it
 * cooks, with the outline on top.
 */
export function Cooked({
  d,
  coat,
  char,
  stroke = THICK,
}: {
  d: string;
  coat: Coat;
  char: number;
  stroke?: number;
}): JSX.Element {
  return (
    <>
      <path d={d} className="fill-art-food" />
      {coat === 'sweet' && <path d={d} opacity={0.6} className="fill-art-wood" />}
      {char > 0 && <path d={d} opacity={(char * 0.5).toFixed(2)} className="fill-doneness-crust" />}
      <path d={d} fill="none" strokeWidth={stroke} className="stroke-art-ink" />
    </>
  );
}

/** Rind turning to crackling: pale, then golden as it crisps, with blisters once it's puffed. */
export function Rind({
  d,
  char,
  blisters,
}: {
  d: string;
  char: number;
  blisters: readonly (readonly [number, number])[];
}): JSX.Element {
  const puffed = Math.min(1, Math.max(0, (char - 0.3) / 0.4));
  return (
    <>
      <path d={d} className="fill-art-food" />
      <path d={d} opacity={Math.min(1, char * 1.4).toFixed(2)} className="fill-art-corn" />
      {puffed > 0 && (
        <g opacity={puffed.toFixed(2)} strokeWidth={0.8} className="fill-art-corn stroke-art-ink-soft">
          {blisters.map(([x, y]) => (
            <circle key={`${x},${y}`} cx={x} cy={y} r={2.4} />
          ))}
        </g>
      )}
      <path d={d} fill="none" strokeWidth={THICK} className="stroke-art-ink" />
    </>
  );
}

/* Each piece from above, centred on (0, 0), about to scale with the chicken and lamb the kettle already draws. */

/** A loin chop: the eye, the T of bone, the fillet beside it, and the rind along the fat edge. */
const CHOP = 'M-28-15C-14-20 14-20 26-14c6 4 6 24 0 28-12 6-40 6-54 2-6-4-6-26 0-31z';
const CHOP_RIND = 'M-28-15C-14-20 14-20 26-14l-1 5C13-14-13-14-27-10z';
const CHOP_LINES = 'M-22-6c8-3 20-3 24 0 3 4 3 13 0 16-6 3-18 3-24 0-3-3-3-12 0-16zM8-12v24M8 0h16';
/** A boneless loin steak: the eye and its cap of fat. */
const STEAK = 'M-24 0c0-10 10-15 24-15s24 5 24 15-10 15-24 15-24-5-24-15z';
const STEAK_LINES = 'M-19 3c2-8 10-10 19-10s17 2 19 10';
/** A scotch steak: rounder, with seams of fat through it. */
const SCOTCH = 'M-24-2c1-10 11-15 24-14s23 6 23 15-8 16-23 16-25-6-24-17z';
const SCOTCH_LINES = 'M-14 6c6-4 12-4 18 1M-4-10c2 5 8 7 14 6';
/** A whole fillet, lying along the grate's length: thick at one end, tapering to the tail. */
const FILLET = 'M0-64c9 0 14 6 14 15v72c0 14-6 24-14 27-8-3-14-13-14-27v-72c0-9 5-15 14-15z';
/** A belly strip along the grate, rind on one edge, fat and meat in layers. */
const STRIP = 'M-10-58h20c2 0 3 1 3 3v110c0 2-1 3-3 3h-20c-2 0-3-1-3-3V-55c0-2 1-3 3-3z';
const STRIP_LINES = 'M-7-56v112M-1-56v112M5-56v112';

type Piece = 'chop' | 'steak' | 'scotch' | 'fillet' | 'strip';

const PIECES: Record<Piece, { d: string; lines?: string; rind?: string }> = {
  chop: { d: CHOP, lines: CHOP_LINES, rind: CHOP_RIND },
  steak: { d: STEAK, lines: STEAK_LINES },
  scotch: { d: SCOTCH, lines: SCOTCH_LINES },
  fillet: { d: FILLET },
  strip: { d: STRIP, lines: STRIP_LINES },
};

/** Where the pieces lie about the side's centre: six in two columns, two fillets, or five strips side by side. */
const SPREAD: Record<Piece, readonly (readonly [number, number])[]> = {
  chop: [-58, 0, 58].flatMap(y => [-34, 34].map(x => [x, y] as const)),
  steak: [-50, 0, 50].flatMap(y => [-30, 30].map(x => [x, y] as const)),
  scotch: [-52, 0, 52].flatMap(y => [-30, 30].map(x => [x, y] as const)),
  fillet: [
    [-22, 0],
    [22, 6],
  ],
  strip: [-48, -16, 16, 48].map((x, i) => [x, i % 2 ? 6 : 0] as const),
};

/** Each side's centre for the grilled pieces: over the coals (L) or the cool side (R). */
const AT = { L: [104, 200], R: [292, 232] } as const;

function PiecesTop({
  shape,
  side,
  coat,
  char,
}: {
  shape: Piece;
  side: 'L' | 'R';
  coat: Coat;
  char: number;
}): JSX.Element {
  const { d, lines, rind } = PIECES[shape];
  const [cx, cy] = AT[side];
  return (
    <g>
      {SPREAD[shape].map(([x, y], i) => (
        <g
          key={`${x},${y}`}
          transform={`translate(${cx + x} ${cy + y}) rotate(${shape === 'chop' || shape === 'steak' || shape === 'scotch' ? (i % 2 ? 8 : -8) : 0})`}
        >
          <Cooked d={d} coat={coat} char={char} />
          {rind && <path d={rind} strokeWidth={THIN} className="fill-art-food stroke-art-ink" />}
          {lines && <path d={lines} fill="none" strokeWidth={THIN} className="stroke-art-ink-soft" />}
        </g>
      ))}
    </g>
  );
}

/** Score lines and blisters across a rind `w` × `h` about (0, 0), 1 cm apart. */
function scores(w: number, h: number): { lines: string; blisters: [number, number][] } {
  const lines: string[] = [];
  const blisters: [number, number][] = [];
  for (let x = -w / 2 + 8; x < w / 2 - 4; x += 8) {
    lines.push(`M${x} ${-h / 2 + 3}V${h / 2 - 3}`);
    for (let y = -h / 2 + 9; y < h / 2 - 4; y += 12) blisters.push([x + 4, y + ((x / 8) % 2 ? 5 : 0)]);
  }
  return { lines: lines.join(''), blisters };
}

const BELLY = { w: 150, h: 104 };
const BELLY_D = `M${-BELLY.w / 2 + 8} ${-BELLY.h / 2}h${BELLY.w - 16}q8 0 8 8v${BELLY.h - 16}q0 8-8 8h${-(BELLY.w - 16)}q-8 0-8-8v${-(BELLY.h - 16)}q0-8 8-8z`;
const BELLY_SCORE = scores(BELLY.w, BELLY.h);

const LOIN = { w: 140, h: 72 };
const LOIN_D = `M${-LOIN.w / 2 + 30} ${-LOIN.h / 2}h${LOIN.w - 60}c20 0 30 16 30 ${LOIN.h / 2}s-10 ${LOIN.h / 2}-30 ${LOIN.h / 2}h${-(LOIN.w - 60)}c-20 0-30-16-30-${LOIN.h / 2}s10-${LOIN.h / 2} 30-${LOIN.h / 2}z`;
const LOIN_SCORE = scores(LOIN.w - 20, LOIN.h);
const TWINE = [-46, -15, 15, 46].map(x => `M${x} ${-LOIN.h / 2 - 2}V${LOIN.h / 2 + 2}`).join('');

const RACK = { w: 132, h: 60 };
const RACK_D = `M${-RACK.w / 2 + 10} ${-RACK.h / 2}h${RACK.w - 20}q10 0 10 10v${RACK.h - 20}q0 10-10 10h${-(RACK.w - 20)}q-10 0-10-10v${-(RACK.h - 20)}q0-10 10-10z`;
const RACK_SCORE = scores(RACK.w, RACK.h);
const BONES = [-48, -24, 0, 24, 48];

/** A roast from above, in the middle over the drip tray: rind up, scored, crackling as it cooks. */
function RoastTop({ shape, char }: { shape: PorkShape; char: number }): JSX.Element {
  if (shape === 'loin') {
    return (
      <g transform={`translate(${C} ${C})`}>
        <Rind d={LOIN_D} char={char} blisters={LOIN_SCORE.blisters} />
        <path d={LOIN_SCORE.lines} strokeWidth={THIN} className="stroke-art-ink-soft" />
        <path d={TWINE} strokeWidth={1.6} className="stroke-art-ink" />
      </g>
    );
  }
  if (shape === 'rack') {
    return (
      <g transform={`translate(${C} ${C - 8})`}>
        {BONES.map(x => (
          <path
            key={x}
            d={`M${x - 6} ${RACK.h / 2 - 4}h12v24c0 4-3 6-6 6s-6-2-6-6z`}
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
        ))}
        <Rind d={RACK_D} char={char} blisters={RACK_SCORE.blisters} />
        <path d={RACK_SCORE.lines} strokeWidth={THIN} className="stroke-art-ink-soft" />
      </g>
    );
  }
  return (
    <g transform={`translate(${C} ${C})`}>
      <Rind d={BELLY_D} char={char} blisters={BELLY_SCORE.blisters} />
      <path d={BELLY_SCORE.lines} strokeWidth={THIN} className="stroke-art-ink-soft" />
    </g>
  );
}

/** Cubes of belly in rows over the water pan. */
const CUBES: readonly (readonly [number, number])[] = [-39, -13, 13, 39].flatMap(y =>
  [-65, -39, -13, 13, 39, 65].map(x => [x, y] as const)
);
const CUBE = 'M-9-6q0-3 3-3h12q3 0 3 3v12q0 3-3 3H-6q-3 0-3-3z';

function Bites({ coat, char }: { coat: Coat; char: number }): JSX.Element {
  return (
    <g transform={`translate(${C} ${C})`}>
      {CUBES.map(([x, y]) => (
        <g key={`${x},${y}`} transform={`translate(${x} ${y})`}>
          <Cooked d={CUBE} coat={coat} char={char} stroke={THIN} />
        </g>
      ))}
    </g>
  );
}

/** The foil tray of sauce in the middle, the cubes in it; covered, the foil hides them. */
function TrayTop({ wrapped, char }: { wrapped: boolean; char: number }): JSX.Element {
  return (
    <g transform={`translate(${C} ${C})`}>
      <rect
        x={-86}
        y={-62}
        width={172}
        height={124}
        rx={6}
        strokeWidth={THICK}
        className="fill-art-fill stroke-art-ink"
      />
      {wrapped ? (
        <g>
          <rect
            x={-90}
            y={-66}
            width={180}
            height={132}
            rx={8}
            strokeWidth={THICK}
            className="fill-art-fill-strong stroke-art-ink"
          />
          <path
            d="M-70-40l30 12 24-10 30 14 26-8 30 10M-74 20l28-10 30 12 26-8 32 12 30-8"
            fill="none"
            strokeWidth={THIN}
            className="stroke-art-ink-soft"
          />
        </g>
      ) : (
        <g>
          <rect x={-78} y={-54} width={156} height={108} rx={4} opacity={0.6} className="fill-art-wood" />
          {CUBES.map(([x, y]) => (
            <g key={`${x},${y}`} transform={`translate(${x * 0.95} ${y * 0.95})`}>
              <Cooked d={CUBE} coat="sweet" char={char} stroke={THIN} />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** Pork from above: the pieces on one side, a roast in the middle, belly bites over the water, or their tray. */
export function PorkTop({
  food,
  pork,
  coat,
  char,
  wrapped,
  edge,
}: {
  food: Food;
  pork: PorkShape;
  coat: Coat;
  char: number;
  wrapped: boolean;
  edge: boolean;
}): JSX.Element | null {
  if (!isPork(food)) return null;
  if (food === 'roast') return <RoastTop shape={pork} char={char} />;
  if (food === 'bites') return <Bites coat={coat} char={char} />;
  if (food === 'tray') return <TrayTop wrapped={wrapped} char={char} />;
  const shape: Piece = pork === 'belly' || pork === 'loin' || pork === 'rack' ? 'chop' : pork;
  if (edge && food === 'porkL' && shape in EDGE) {
    return (
      <EdgeTop
        x={AT.L[0]}
        y={AT.L[1]}
        length={EDGE[shape as keyof typeof EDGE].top}
        body={(d, key) => <Cooked key={key} d={d} coat={coat} char={char} />}
      />
    );
  }
  return <PiecesTop shape={shape} side={food === 'porkL' ? 'L' : 'R'} coat={coat} char={char} />;
}

/** A chop or steak stood on its fat edge: as long as it is across from above, and as tall side on as it is wide. */
const EDGE = {
  chop: { top: 56, side: 42, height: 28 },
  steak: { top: 48, side: 36, height: 22 },
  scotch: { top: 48, side: 38, height: 24 },
} as const;

/** Each piece side on, as it lies on the grate (whose bars are at y 279): offsets along the cut, and its half-size. */
const SIDE: Record<Piece, { at: readonly number[]; rx: number; ry: number }> = {
  chop: { at: [-46, 0, 46], rx: 21, ry: 7 },
  steak: { at: [-44, 0, 44], rx: 18, ry: 7 },
  scotch: { at: [-44, 0, 44], rx: 19, ry: 9 },
  fillet: { at: [-18, 18], rx: 11, ry: 11 },
  strip: { at: [-30, 0, 30], rx: 10, ry: 5 },
};

const pill = (x: number, y: number, rx: number, ry: number): string =>
  `M${x - rx + ry} ${y - ry}h${2 * (rx - ry)}a${ry} ${ry} 0 0 1 0 ${2 * ry}h${-2 * (rx - ry)}a${ry} ${ry} 0 0 1 0 ${-2 * ry}z`;

/** Pork on the side cutaway at `x`: pieces in a row, a roast, the bites, or their tray. */
export function PorkSide({
  food,
  x,
  pork,
  coat,
  char,
  wrapped,
  edge,
}: {
  food: Food;
  x: number;
  pork: PorkShape;
  coat: Coat;
  char: number;
  wrapped: boolean;
  edge: boolean;
}): JSX.Element | null {
  if (!isPork(food)) return null;
  if (food === 'roast') {
    // The belly lies flat, the loin rolled along the grate, the rack standing on its bones.
    const [w, h] = pork === 'loin' ? [132, 62] : pork === 'rack' ? [122, 54] : [140, 34];
    const top = 279 - h;
    const meat = `M${x - w / 2 + 8} ${top}h${w - 16}q8 0 8 8v${h - 8}H${x - w / 2}v${-(h - 8)}q0-8 8-8z`;
    const rind = `M${x - w / 2 + 8} ${top}h${w - 16}q8 0 8 8v2H${x - w / 2}v-2q0-8 8-8z`;
    return (
      <g>
        {pork === 'rack' && (
          <path
            d={`M${x + w / 2 - 4} 262h18c3 0 5 2 5 5s-2 5-5 5h-18z`}
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
        )}
        <Cooked d={meat} coat="plain" char={char * 0.4} />
        <Rind d={rind} char={char} blisters={[]} />
        {pork === 'loin' && (
          <path
            d={[-46, -15, 15, 46].map(dx => `M${x + dx} ${top - 1}V279`).join('')}
            strokeWidth={1.4}
            className="stroke-art-ink"
          />
        )}
      </g>
    );
  }
  if (food === 'bites' || food === 'tray') {
    const cubes = (
      <g>
        {[-70, -42, -14, 14, 42, 70].map(dx => (
          <g key={dx} transform={`translate(${x + dx} ${food === 'tray' ? 262 : 269})`}>
            <Cooked d={CUBE} coat={food === 'tray' ? 'sweet' : coat} char={char} stroke={THICK} />
          </g>
        ))}
      </g>
    );
    if (food === 'bites') return cubes;
    return (
      <g>
        {!wrapped && cubes}
        <path d={`M${x - 84} 249h168l-7 30H${x - 77}z`} fill="none" strokeWidth={THICK} className="stroke-art-ink" />
        <path d={`M${x - 80} 266h160l-3 13H${x - 77}z`} opacity={0.6} className="fill-art-wood" />
        {wrapped && (
          <path
            d={`M${x - 88} 250c16-14 160-14 176 0z`}
            strokeWidth={THICK}
            className="fill-art-fill-strong stroke-art-ink"
          />
        )}
      </g>
    );
  }
  const shape: Piece = pork === 'belly' || pork === 'loin' || pork === 'rack' ? 'chop' : pork;
  if (edge && food === 'porkL' && shape in EDGE) {
    const { side, height } = EDGE[shape as keyof typeof EDGE];
    return (
      <EdgeSide
        x={x}
        length={side}
        height={height}
        body={(d, key) => <Cooked key={key} d={d} coat={coat} char={char} />}
      />
    );
  }
  const { at, rx, ry } = SIDE[shape];
  return (
    <g>
      {at.map(dx => (
        <Cooked key={dx} d={pill(x + dx, 279 - ry, rx, ry)} coat={coat} char={char} />
      ))}
    </g>
  );
}
