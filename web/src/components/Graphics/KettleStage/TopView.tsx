import type { JSX, ReactNode } from 'react';
import clsx from 'clsx';
import {
  bareEnd,
  snakeLook,
  snakeRings,
  snakeSweep,
  SNAKE_START,
  TOP_UNITS_PER_CM,
  type Food,
  type KettleState,
  type Piece,
} from '@/lib/guide/kettle';
import { ChickenTop } from './chicken';
import { EdgeTop } from './edge';
import { HamTop } from './ham';
import { PorkTop } from './pork';
import { C, isChicken, isPork, polar, ventAt } from './geometry';
import { CHAIN, Chunk, Coal, HIDDEN, THICK, THIN } from './paint';
import { compose, contBetween, type Cont, type Layer } from './tween';

const FOOD = 'fill-art-food stroke-art-ink';

const f1 = (p: readonly number[]): string => p.map(n => n.toFixed(1)).join(' ');
const arc = (a1: number, a2: number, r1: number, r2: number): string =>
  `M${f1(polar(a1, r2))}A${r2} ${r2} 0 0 1 ${f1(polar(a2, r2))}L${f1(polar(a2, r1))}A${r1} ${r1} 0 0 0 ${f1(polar(a1, r1))}Z`;

/** A seeded grid of briquettes inside the bowl where `test` passes: the same jitter every render. */
function field(test: (x: number, y: number, d: number, angle: number) => boolean): [number, number][] {
  let seed = 11;
  const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out: [number, number][] = [];
  for (let y = C - 168; y <= C + 168; y += 22) {
    for (let x = C - 168; x <= C + 168; x += 22) {
      const jx = x + (rnd() - 0.5) * 3;
      const jy = y + (rnd() - 0.5) * 3;
      const d = Math.hypot(jx - C, jy - C);
      if (d < 166 && test(jx, jy, d, (Math.atan2(jy - C, jx - C) * 180) / Math.PI)) out.push([jx, jy]);
    }
  }
  return out;
}

const BANK = field(x => x < 172);
const LEFT_BASKET = field((_x, _y, d, a) => Math.abs(a) > 148 && d > 102);
const RIGHT_BASKET = field((_x, _y, d, a) => Math.abs(a) < 32 && d > 102);

/** A basket's coals from above: two-thirds full leaves its ends bare, and a heap has a second layer in the dips. */
function basketful(coals: [number, number][], fill: KettleState['fill']): [number, number][] {
  if (fill === 'low') return coals.filter(([, y]) => Math.abs(y - C) < 50);
  if (fill === 'level') return coals;
  const top = coals
    .map(([x, y]): [number, number] => [x + 11, y + 11])
    .filter(([x, y]) => Math.hypot(x - C, y - C) > 112 && Math.hypot(x - C, y - C) < 160 && Math.abs(y - C) < 62);
  return [...coals, ...top];
}

const CHARCOAL_GRATE: [number, number, number][] = [];
for (let y = C - 150; y <= C + 150; y += 22) {
  const h = Math.sqrt(150 ** 2 - (y - C) ** 2);
  CHARCOAL_GRATE.push([C - h, C + h, y]);
}
const GRATE_BARS: [number, number, number][] = [];
for (let x = C - 170; x <= C + 170; x += 17) {
  const h = Math.sqrt(Math.max(0, 184 ** 2 - (x - C) ** 2));
  GRATE_BARS.push([x, C - h, C + h]);
}
/** The hinged flaps fold up along chords this far either side of the centre. */
const FLAP = 128;
const HINGE = Math.sqrt(184 ** 2 - FLAP ** 2);
/** The Gourmet BBQ System insert: 30.5 cm across, on a 57 cm grate. */
const RING = 98;

/** Food's centre on the top view, for the foods that slide. */
const TOP_FOOD_AT: Partial<Record<Food, [number, number]>> = {
  steakL: [118, 178],
  steakR: [292, 215],
  wingsL: [100, 210],
  wingsR: [292, 228],
  spatchL: [128, 214],
  spatchR: [300, 224],
  drumsL: [107, 213],
  drumsR: [297, 231],
  marylL: [113, 214],
  marylR: [301, 226],
  thighsL: [107, 212],
  thighsR: [297, 232],
  filletsL: [110, 213],
  filletsR: [298, 233],
  breastL: [112, 216],
  breastR: [303, 238],
  tendersL: [111, 209],
  tendersR: [299, 229],
  chopsL: [104, 200],
  chopsR: [292, 232],
  porkL: [104, 200],
  porkR: [292, 232],
};

function SteakTop({ x, y }: { x: number; y: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <ellipse rx="38" ry="26" strokeWidth={THICK} className={FOOD} />
      <path d="M-28 8c10-24 42-30 56-12" fill="none" strokeWidth={THIN} className="stroke-art-ink" />
    </g>
  );
}

/** Six lamb chops in two columns, drawn as the chop they are, each turned a little. */
function ChopsTop({ x, y, chop }: { x: number; y: number; chop: KettleState['chop'] }): JSX.Element {
  return (
    <g>
      {[-58, 0, 58].flatMap(dy =>
        [-34, 34].map((dx, i) => (
          <g key={`${dx},${dy}`} transform={`translate(${x + dx} ${y + dy}) rotate(${i ? 8 : -8}) scale(1.2)`}>
            <Chop chop={chop} />
          </g>
        ))
      )}
    </g>
  );
}

/** One chop from above, about 44 units across before it's scaled to the grate. */
function Chop({ chop }: { chop: KettleState['chop'] }): JSX.Element {
  switch (chop) {
    case 'loin':
      // The T-bone splits the eye of loin from the fillet; the fat tail curls off one side.
      return (
        <g>
          <path d="M12 4c8 0 15 3 18 9-7 1-15-1-20-5z" strokeWidth={THIN} className={FOOD} />
          <rect x="-22" y="-14" width="38" height="26" rx="10" strokeWidth={THICK} className={FOOD} />
          <path d="M5-14v24M-1-14h12" fill="none" strokeWidth={THIN} className="stroke-art-ink" />
        </g>
      );
    case 'cutlet':
      // The eye of the rack, and its Frenched bone.
      return (
        <g>
          <rect x="2" y="-3" width="28" height="6" rx="3" strokeWidth={THIN} className="fill-surface stroke-art-ink" />
          <ellipse cx="-8" cy="0" rx="14" ry="11" strokeWidth={THICK} className={FOOD} />
          <ellipse
            cx="-9"
            cy="0"
            rx="8"
            ry="6"
            fill="none"
            strokeWidth={THIN}
            strokeDasharray={HIDDEN}
            className="stroke-art-ink-soft"
          />
        </g>
      );
    case 'forequarter':
      // Shoulder, cut across: a round bone and seams of fat.
      return (
        <g>
          <path d="M-24-4c1-11 15-15 27-14s20 7 19 16-9 16-22 16-25-5-24-18z" strokeWidth={THICK} className={FOOD} />
          <circle cx="7" cy="-3" r="5" strokeWidth={THIN} className="fill-surface stroke-art-ink" />
          <path
            d="M-17 6c6-4 12-4 18 1M-12-9c4 3 9 4 13 3"
            fill="none"
            strokeWidth={THIN}
            className="stroke-art-ink-soft"
          />
        </g>
      );
  }
}

/** A rib bone poking out of the meat's right side. */
function Bone({ y }: { y: number }): JSX.Element {
  return (
    <rect x={C + 50} y={y} width="30" height="11" rx="5.5" strokeWidth={THIN} className="fill-surface stroke-art-ink" />
  );
}

/** Meat wrapped in butcher paper: the paper over it, the meat under it as a hidden line. */
function Parcel({ x, y, w, h }: { x: number; y: number; w: number; h: number }): JSX.Element {
  return (
    <g>
      <rect
        x={x - 6}
        y={y - 5}
        width={w + 12}
        height={h + 10}
        rx="4"
        strokeWidth={THICK}
        className="fill-surface stroke-art-ink"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={Math.min(10, h / 3)}
        fill="none"
        strokeWidth={THIN}
        strokeDasharray={HIDDEN}
        className="stroke-art-ink-soft"
      />
      <path d={`M${x - 6} ${y + h / 2}L${x + h / 2} ${y - 5}`} strokeWidth={THIN} className="stroke-art-ink-soft" />
    </g>
  );
}

/** Where the cobs lie, across the bars, and their char spots: the same spread on each, shifted along it. */
const COB_YS = [156, 192, 228, 264];
const CHAR_SPOTS: readonly (readonly [number, number])[] = [
  [-40, -5],
  [-24, 6],
  [-8, -4],
  [8, 7],
  [22, -6],
  [34, 3],
];

/** A cob from above: kernel rows and char spots, or the husk wrapped over it, blackening as it cooks. */
function Cob({ x, y, i, husk, char }: { x: number; y: number; i: number; husk: boolean; char: number }): JSX.Element {
  if (husk) {
    const leaf = `M${x - 58} ${y - 13}C${x - 10} ${y - 19} ${x + 40} ${y - 14} ${x + 68} ${y}C${x + 40} ${y + 14} ${x - 10} ${y + 19} ${x - 58} ${y + 13}Z`;
    return (
      <g>
        <rect
          x={x - 68}
          y={y - 4}
          width="12"
          height="8"
          rx="2"
          strokeWidth={THIN}
          className="fill-art-husk stroke-art-ink"
        />
        <path d={leaf} strokeWidth={THICK} className="fill-art-husk stroke-art-ink" />
        <path d={leaf} opacity={(char * 0.75).toFixed(2)} className="fill-doneness-crust" />
        <path
          d={`M${x - 50} ${y - 6}C${x} ${y - 10} ${x + 36} ${y - 7} ${x + 62} ${y}M${x - 50} ${y + 6}C${x} ${y + 10} ${x + 36} ${y + 7} ${x + 62} ${y}`}
          fill="none"
          strokeWidth={THIN}
          className="stroke-art-ink-soft"
        />
      </g>
    );
  }
  const shift = ((i * 11) % 18) - 9;
  return (
    <g>
      <path
        d={`M${x - 54} ${y - 10}Q${x - 54} ${y - 13} ${x - 48} ${y - 13}H${x + 30}C${x + 46} ${y - 13} ${x + 56} ${y - 6} ${x + 56} ${y}C${x + 56} ${y + 6} ${x + 46} ${y + 13} ${x + 30} ${y + 13}H${x - 48}Q${x - 54} ${y + 13} ${x - 54} ${y + 10}Z`}
        strokeWidth={THICK}
        className="fill-art-corn stroke-art-ink"
      />
      <path
        d={`M${x - 48} ${y - 6.5}H${x + 38}M${x - 48} ${y}H${x + 44}M${x - 48} ${y + 6.5}H${x + 38}`}
        strokeWidth={THIN}
        strokeDasharray="4 2"
        className="stroke-art-ink-soft"
      />
      <g opacity={char.toFixed(2)} className="fill-doneness-crust">
        {CHAR_SPOTS.map(([dx, dy]) => (
          <ellipse key={dx} cx={x + dx + shift} cy={y + dy} rx="4.5" ry="2.8" />
        ))}
      </g>
    </g>
  );
}

/**
 * Short ribs laid out to scale from above: each piece's meat, its bones
 * sticking out one end, or a paper parcel once it's wrapped.
 */
function RibPieces({ ribs, wrapped }: { ribs: KettleState['ribs']; wrapped: boolean }): JSX.Element {
  return (
    <g>
      {ribs.map(p => {
        const across = p.w / p.bones;
        return (
          <g
            key={`${p.x.toFixed(1)},${p.y.toFixed(1)}`}
            transform={`translate(${(C + p.x).toFixed(1)} ${(C + p.y).toFixed(1)}) rotate(${p.angle.toFixed(1)})`}
          >
            {Array.from({ length: p.bones }, (_, j) => (
              <rect
                key={j}
                x={p.tip > 0 ? p.l / 2 - 4 : -p.l / 2 - p.bone}
                y={-p.w / 2 + across * (j + 0.3)}
                width={p.bone + 4}
                height={across * 0.4}
                rx={across * 0.2}
                strokeWidth={THIN}
                className="fill-surface stroke-art-ink"
              />
            ))}
            {wrapped ? (
              <rect
                x={-p.l / 2 - 3}
                y={-p.w / 2 - 3}
                width={p.l + 6}
                height={p.w + 6}
                rx="3"
                strokeWidth={THICK}
                className="fill-surface stroke-art-ink"
              />
            ) : (
              <rect
                x={-p.l / 2}
                y={-p.w / 2}
                width={p.l}
                height={p.w}
                rx={Math.min(6, p.w / 4)}
                strokeWidth={THICK}
                className={FOOD}
              />
            )}
            {p.foil && p.foil.lo > 0 && <FoilEnd from={-p.l / 2} to={-p.l / 2 + p.foil.lo} w={p.w} />}
            {p.foil && p.foil.hi > 0 && <FoilEnd from={p.l / 2 - p.foil.hi} to={p.l / 2} w={p.w} />}
            {p.probe && <ProbeIn p={p} wrapped={wrapped} />}
          </g>
        );
      })}
    </g>
  );
}

/**
 * A wireless probe in a rib, from above, in the rib's own frame: in from the
 * bare end to the middle, beside the bone, its handle out past the end. The
 * metal inside shows dashed, and hides under the paper once it's wrapped.
 */
function ProbeIn({ p, wrapped }: { p: Piece; wrapped: boolean }): JSX.Element {
  const cm = TOP_UNITS_PER_CM;
  const s = bareEnd(p);
  const v = p.bones > 1 ? -p.w / 2 + p.w / p.bones : -p.w * 0.2;
  const end = p.l / 2;
  const handle = s * (end + 0.5 * cm);
  return (
    <g>
      {!wrapped && (
        <path
          d={`M${(s * 0.8).toFixed(1)} ${v.toFixed(1)}H${(s * end).toFixed(1)}`}
          strokeWidth={1.6}
          strokeDasharray="3 2"
          className="stroke-art-ink"
        />
      )}
      <path
        d={`M${(s * end).toFixed(1)} ${v.toFixed(1)}H${handle.toFixed(1)}`}
        strokeWidth={2.2}
        className="stroke-art-ink-soft"
      />
      <rect
        x={(s > 0 ? handle : handle - 2.5 * cm).toFixed(1)}
        y={(v - 0.6 * cm).toFixed(1)}
        width={(2.5 * cm).toFixed(1)}
        height={(1.2 * cm).toFixed(1)}
        rx={(0.6 * cm).toFixed(1)}
        strokeWidth={THIN}
        className="fill-art-ink stroke-art-ink"
      />
    </g>
  );
}

/** Foil wrapped round one end of a rib, from above: a crinkled sleeve a little wider than the meat. */
function FoilEnd({ from, to, w }: { from: number; to: number; w: number }): JSX.Element {
  const pad = 2.5;
  const x0 = from - (from < 0 ? pad : 0);
  const x1 = to + (to > 0 ? pad : 0);
  const creases = [0.3, 0.62].map(f => x0 + (x1 - x0) * f);
  return (
    <g>
      <rect
        x={x0}
        y={-w / 2 - pad}
        width={x1 - x0}
        height={w + 2 * pad}
        rx="2"
        strokeWidth={THIN}
        className="fill-art-foil stroke-art-ink"
      />
      {creases.map(x => (
        <path
          key={x}
          d={`M${x.toFixed(1)} ${-w / 2}l2 ${w * 0.3}-2 ${w * 0.35}2 ${w * 0.35}`}
          strokeWidth={0.8}
          className="fill-none stroke-art-ink-soft"
        />
      ))}
    </g>
  );
}

function FoodTop({
  food,
  wrapped,
  ribs,
  chop,
  pork,
  ham,
  strips,
  coat,
  char,
  edge,
}: {
  food: Food;
  wrapped: boolean;
  ribs: KettleState['ribs'];
  chop: KettleState['chop'];
  pork: KettleState['pork'];
  ham: number;
  strips: boolean;
  coat: KettleState['coat'];
  char: number;
  edge: boolean;
}): JSX.Element | null {
  if (isChicken(food)) return <ChickenTop food={food} coat={coat} char={char} />;
  if (isPork(food)) return <PorkTop food={food} pork={pork} coat={coat} char={char} wrapped={wrapped} edge={edge} />;
  if (food === 'ham' || food === 'rind') return <HamTop food={food} kg={ham} strips={strips} coat={coat} char={char} />;
  switch (food) {
    case 'chopsL':
      if (edge && chop !== 'cutlet') {
        return (
          <EdgeTop
            x={104}
            y={200}
            length={chop === 'loin' ? 62 : 56}
            thick={8}
            body={(d, key) => <path key={key} d={d} strokeWidth={THICK} className={FOOD} />}
          />
        );
      }
      return <ChopsTop x={104} y={200} chop={chop} />;
    case 'chopsR':
      return <ChopsTop x={292} y={232} chop={chop} />;
    case 'steakL':
      return <SteakTop x={118} y={178} />;
    case 'steakR':
      return <SteakTop x={292} y={215} />;
    case 'ribs':
      if (ribs.length) return <RibPieces ribs={ribs} wrapped={wrapped} />;
      return (
        <g>
          {[C - 26, C - 4, C + 18].map(y => (
            <Bone key={y} y={y} />
          ))}
          {wrapped ? (
            <Parcel x={C - 72} y={C - 36} w={128} h={72} />
          ) : (
            <>
              <rect x={C - 72} y={C - 36} width="128" height="72" rx="10" strokeWidth={THICK} className={FOOD} />
              <path
                d={`M${C - 60} ${C - 12}h104M${C - 60} ${C + 12}h104`}
                strokeWidth={THIN}
                strokeDasharray={HIDDEN}
                className="stroke-art-ink-soft"
              />
            </>
          )}
        </g>
      );
    case 'ribsCut':
      if (ribs.length) return <RibPieces ribs={ribs} wrapped={wrapped} />;
      // The same rack cut between the bones, a finger's width apart.
      return (
        <g>
          {[C - 30, C, C + 30].map(y => (
            <g key={y}>
              <Bone y={y - 5.5} />
              {wrapped ? (
                <Parcel x={C - 72} y={y - 11} w={128} h={22} />
              ) : (
                <rect x={C - 72} y={y - 11} width="128" height="22" rx="7" strokeWidth={THICK} className={FOOD} />
              )}
            </g>
          ))}
        </g>
      );
    case 'cornL':
    case 'huskL':
    case 'huskR':
      return (
        <g>
          {COB_YS.map((y, i) => (
            <Cob key={y} x={food === 'huskR' ? 312 : 106} y={y} i={i} husk={food !== 'cornL'} char={char} />
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** The top row skips this many at the head, so the fire starts on a single layer. */
const BARE_HEAD = 4;
/** Where the chunks sit, in beads along the snake: between top-row beads, three beads apart. */
const CHUNKS = [BARE_HEAD + 1, BARE_HEAD + 4, BARE_HEAD + 7, BARE_HEAD + 10];

function Snake({ s, burn }: { s: KettleState; burn: number }): JSX.Element {
  const sweep = snakeSweep(s);
  // Drawn to scale: briquettes their real width, round the rings the snake sits on.
  const rings = snakeRings(s);
  const mid = rings.base.reduce((a, b) => a + b, 0) / rings.base.length;
  const count = Math.max(2, Math.round((((sweep * Math.PI) / 180) * mid) / (2 * rings.r)) + 1);
  const coals: ReactNode[] = [];
  for (const r of rings.base) {
    for (let i = 0; i < count; i++) {
      const [x, y] = polar(SNAKE_START - (i * sweep) / (count - 1), r);
      coals.push(<Coal key={`${r}-${i}`} x={x} y={y} r={rings.r} look={snakeLook(i / (count - 1), burn)} />);
    }
  }
  // The rows on top, in the dips of the base or stacked on it; none for Weber's own snake.
  for (const r of rings.tops) {
    for (let i = BARE_HEAD; i < count - 1; i++) {
      const [x, y] = polar(SNAKE_START - ((i + 0.5) * sweep) / (count - 1), r);
      coals.push(
        <Coal key={`top-${r}-${i}`} x={x} y={y} r={rings.r * 0.88} look={snakeLook((i + 0.5) / (count - 1), burn)} />
      );
    }
  }
  const chunkR = rings.tops.length ? rings.tops.reduce((a, b) => a + b, 0) / rings.tops.length : mid;
  return (
    <g>
      {coals}
      {s.chunks &&
        CHUNKS.map(n => {
          // On the top row, in the dip between two of its beads: the first just past the bare head, then a gap.
          // With no top row (Weber's own snake), at the front just past where the lit ones are heaped, in the groove.
          const p = (s.snakeTop ? n : n - 1) / (count - 1);
          const [x, y] = polar(SNAKE_START - p * sweep, chunkR);
          return <Chunk key={n} x={x} y={y} burnt={p < burn - 0.1} />;
        })}
    </g>
  );
}

function ChimneyTop({ s }: { s: KettleState }): JSX.Element | null {
  if (s.chim === 'on' || s.chim === 'onLit') {
    const hot = s.chim === 'onLit';
    // In the middle of the charcoal grate, clear of a snake round the edge.
    const mx = s.mid ? C - 120 : 0;
    const coals: [number, number][] = [];
    for (let y = C - 32; y <= C + 32; y += 16) {
      for (let x = 88; x <= 152; x += 16) if (Math.hypot(x - 120, y - C) < 38) coals.push([x, y]);
    }
    return (
      <g transform={mx ? `translate(${mx} 0)` : undefined}>
        <rect
          x="160"
          y="203"
          width="40"
          height="14"
          rx="3"
          strokeWidth={THIN}
          className="fill-art-fill-strong stroke-art-ink"
        />
        <circle cx="120" cy={C} r="50" strokeWidth={THICK} className="fill-art-fill stroke-art-ink" />
        <circle cx="120" cy={C} r="44" strokeWidth={THIN} className="fill-surface stroke-art-ink" />
        {coals.map(([x, y]) => (
          <Coal key={`${x},${y}`} x={x} y={y} r={s.big ? 7.8 : 7} look={hot ? 'hot' : 'unlit'} />
        ))}
      </g>
    );
  }
  if (s.chim === 'pour') {
    return (
      <g transform="translate(170 140) rotate(-35)">
        <rect
          x="-56"
          y="-32"
          width="112"
          height="64"
          rx="4"
          strokeWidth={THICK}
          className="fill-art-fill stroke-art-ink"
        />
        <ellipse cx="-56" cy="0" rx="10" ry="32" strokeWidth={THIN} className="fill-surface stroke-art-ink" />
        <rect
          x="-10"
          y="-46"
          width="20"
          height="14"
          rx="3"
          strokeWidth={THIN}
          className="fill-art-fill-strong stroke-art-ink"
        />
      </g>
    );
  }
  return null;
}

function PanTop({ pan }: { pan: NonNullable<KettleState['pan']> }): JSX.Element {
  if (pan === 'water') {
    return (
      <g>
        <rect
          x="122"
          y="152"
          width="176"
          height="116"
          rx="8"
          strokeWidth={THICK}
          className="fill-art-fill stroke-art-ink"
        />
        <rect x="130" y="160" width="160" height="100" rx="5" className="fill-art-water" />
      </g>
    );
  }
  const [x, y, w, h] = pan === 'dripR' ? [248, 160, 108, 124] : [152, 158, 116, 104];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" strokeWidth={THICK} className="fill-art-fill stroke-art-ink" />
      <rect
        x={x + 10}
        y={y + 10}
        width={w - 20}
        height={h - 20}
        rx="4"
        strokeWidth={THIN}
        className={clsx('stroke-art-ink-soft', pan === 'dripWater' ? 'fill-art-water' : 'fill-none')}
      />
    </g>
  );
}

/** The layers of the top view at one step, in drawing order. */
function topLayers(s: KettleState, c: Cont, shift: readonly [number, number]): Layer[] {
  const look = s.lit ? 'hot' : 'unlit';
  let coals: ReactNode = null;
  const pile = (at: [number, number][]): ReactNode =>
    at.map(([x, y]) => <Coal key={`${x},${y}`} x={x} y={y} r={s.big ? 11 : 10} look={look} />);
  if (s.coals === 'bank') coals = pile(BANK);
  if (s.coals === 'b1' || s.coals === 'b2') {
    coals = (
      <>
        <path d={arc(145, 215, 96, 176)} strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
        {pile(basketful(LEFT_BASKET, s.fill))}
        {s.coals === 'b2' && (
          <>
            <path d={arc(-35, 35, 96, 176)} strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
            {pile(basketful(RIGHT_BASKET, s.fill))}
            {s.chunks && <Chunk x={80} y={C} burnt={false} />}
          </>
        )}
      </>
    );
  }
  if (s.coals === 'snake') coals = <Snake s={s} burn={c.burn} />;
  const [vx, vy] = ventAt(s);
  const onGrate = !!s.chim && s.chim !== 'ground' && s.chim !== 'groundLit';
  const coalKey = s.coals
    ? `coals:${s.coals}${s.coals === 'snake' ? '' : String(s.lit)}${s.coals === 'b2' && s.chunks ? ':wood' : ''}`
    : '';

  return [
    {
      id: 'bowl',
      key: 'bowl:1',
      node: (
        <>
          {/* The bowl handle at the front (left) and the Tuck-Away hook at the back (right). */}
          <path d={`M6 ${C - 40}H-8M6 ${C + 40}H-8`} strokeWidth={THIN} className="stroke-art-ink" />
          <rect
            x="-26"
            y={C - 60}
            width="18"
            height="120"
            rx="7"
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
          <path
            d={`M412 ${C - 30}H436Q444 ${C - 30} 444 ${C - 22}V${C + 22}Q444 ${C + 30} 436 ${C + 30}H412`}
            fill="none"
            strokeWidth={2}
            className="stroke-art-ink"
          />
          <circle cx={C} cy={C} r="204" strokeWidth={THICK} className="fill-surface stroke-art-ink" />
          <circle cx={C} cy={C} r="192" fill="none" strokeWidth={THIN} className="stroke-art-ink-soft" />
          <path
            d={`M${C} 2V418M2 ${C}H418`}
            strokeWidth={THIN}
            strokeDasharray={CHAIN}
            className="stroke-art-ink-soft"
          />
          {/* The One-Touch blades in the bottom of the bowl, hidden under the charcoal grate. */}
          <g fill="none" strokeWidth={THIN} strokeDasharray={HIDDEN} className="stroke-art-ink-soft">
            <circle cx={C} cy={C} r="44" />
            {[-90, 30, 150].map(a => (
              <path key={a} d={arc(a - 22, a + 22, 14, 38)} />
            ))}
          </g>
        </>
      ),
    },
    {
      // The charcoal grate, dashed once the cooking grate hides it.
      id: 'charcoal-grate',
      key: `cgrate:${String(s.grate)}`,
      node: (
        <g strokeWidth={THIN} strokeDasharray={s.grate ? HIDDEN : undefined} className="stroke-art-ink-soft">
          {CHARCOAL_GRATE.map(([x1, x2, y]) => (
            <line key={y} x1={x1.toFixed(1)} y1={y} x2={x2.toFixed(1)} y2={y} />
          ))}
        </g>
      ),
    },
    { id: 'coals', key: coalKey, node: coals },
    {
      id: 'cubes',
      key: s.cubes ? `cubes:${s.cubes}` : '',
      node: (
        <g strokeWidth={THIN} className="fill-art-hot stroke-art-ink">
          {Array.from({ length: s.cubes }, (_, i) => (
            <rect
              key={i}
              x={121.5 + (s.mid ? C - 120 : 0) + (i - (s.cubes - 1) / 2) * 22 - 6.5}
              y="202"
              width="13"
              height="12"
              rx="1"
            />
          ))}
        </g>
      ),
    },
    { id: 'pan', key: s.pan ? `pan:${s.pan}` : '', node: s.pan && <PanTop pan={s.pan} /> },
    {
      id: 'chimney',
      key: onGrate ? `chim:${s.chim}${s.mid ? ':mid' : ''}` : '',
      node: <ChimneyTop s={s} />,
    },
    {
      id: 'grate',
      key: s.grate ? 'grate:1' : '',
      node: (
        <g>
          <g strokeWidth={THIN} className="stroke-art-ink-soft">
            {GRATE_BARS.map(([x, y1, y2]) => (
              <line key={x} x1={x} y1={y1.toFixed(1)} x2={x} y2={y2.toFixed(1)} />
            ))}
          </g>
          <circle cx={C} cy={C} r="184" fill="none" strokeWidth={THICK} className="stroke-art-ink" />
          <circle cx={C} cy={C} r={RING} fill="none" strokeWidth={THICK} className="stroke-art-ink" />
          <g strokeWidth={THICK} className="stroke-art-ink">
            <line x1={C - FLAP} y1={(C - HINGE).toFixed(1)} x2={C - FLAP} y2={(C + HINGE).toFixed(1)} />
            <line x1={C + FLAP} y1={(C - HINGE).toFixed(1)} x2={C + FLAP} y2={(C + HINGE).toFixed(1)} />
          </g>
          {/* The grate's two handles, one on each hinged flap. */}
          <path
            d={`M${C - 176} ${C - 22}h-10v44h10M${C + 176} ${C - 22}h10v44h-10`}
            fill="none"
            strokeWidth={THIN}
            className="stroke-art-ink"
          />
        </g>
      ),
    },
    {
      id: 'food',
      key: s.food
        ? `food:${s.food.slice(0, 4)}${s.ribs.length}${s.wrapped ? ':paper' : ''}${s.edge ? ':edge' : ''}${s.strips ? ':rind' : ''}`
        : '',
      node: s.food && (
        <g transform={shift[0] || shift[1] ? `translate(${shift[0].toFixed(1)} ${shift[1].toFixed(1)})` : undefined}>
          <FoodTop
            food={s.food}
            wrapped={s.wrapped}
            ribs={s.ribs}
            chop={s.chop}
            pork={s.pork}
            ham={s.ham}
            strips={s.strips}
            coat={s.coat}
            char={c.char}
            edge={s.edge}
          />
        </g>
      ),
    },
    {
      // The lid vent above: dashed, because the lid is off this view.
      id: 'vent',
      key: s.lid === 'on' && !s.noVentMark ? `vent:${vx},${vy}` : '',
      node: (
        <g transform={`translate(${vx} ${vy})`}>
          <circle r="22" fill="none" strokeWidth={THICK} strokeDasharray={HIDDEN} className="stroke-art-ink" />
          <path d="M-9-4h18M-9 4h18" strokeWidth={THIN} className="stroke-art-ink" />
        </g>
      ),
    },
  ];
}

/** The kettle seen from above at `state`, or `mix` of the way from `state` to `next`. */
export function TopView({
  state,
  next,
  mix = 0,
}: {
  state: KettleState;
  next?: KettleState;
  mix?: number;
}): JSX.Element {
  const c = contBetween(state, next, mix);
  const from = state.food ? TOP_FOOD_AT[state.food] : undefined;
  const to = next?.food ? TOP_FOOD_AT[next.food] : undefined;
  const slides = !!from && !!to && state.food?.slice(0, 4) === next?.food?.slice(0, 4);
  const shift: [number, number] =
    slides && from && to ? [(from[0] - to[0]) * (1 - mix), (from[1] - to[1]) * (1 - mix)] : [0, 0];
  const a = topLayers(state, c, [0, 0]);
  const b = next ? topLayers(next, c, shift) : undefined;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {compose(a, b, mix)}
    </g>
  );
}
