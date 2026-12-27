import type { JSX, ReactNode } from 'react';
import { bareEnd, isHot, snakeLook, TOP_UNITS_PER_CM, type Food, type KettleState } from '@/lib/guide/kettle';
import {
  BOWL_PATH,
  BOWL_RX,
  BOWL_RY,
  CX,
  SIDE_UNITS_PER_CM,
  GROUND,
  isChicken,
  isPork,
  LID_PATH,
  lidY,
  RIM,
  SIDE_FOOD_X,
  VENT_DX,
  type Paint,
} from './geometry';
import { ChickenSide } from './chicken';
import { EdgeSide } from './edge';
import { HamSide } from './ham';
import { PorkSide } from './pork';
import { BowlFittings, HangingLid, Lid, Undercarriage } from './Kettle';
import { CHAIN, Chimney, Chunk, Coal, HIDDEN, Note, Rising, THICK, THIN } from './paint';
import { compose, contBetween, type Cont, type Layer } from './tween';

const FOOD = `fill-art-food stroke-art-ink`;

/** The kernels' rows, end on: spokes from the cob's core out to its skin. */
const KERNELS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)
  .map(
    a =>
      `M${(Math.cos(a) * 6).toFixed(1)} ${(Math.sin(a) * 6).toFixed(1)}L${(Math.cos(a) * 13).toFixed(1)} ${(Math.sin(a) * 13).toFixed(1)}`
  )
  .join('');

/** A cob end on, cut through: kernels round the core, char browning in, and the husk round it when it's on. */
function CobEnd({ x, husk, char }: { x: number; husk: boolean; char: number }): JSX.Element {
  const cy = husk ? 261 : 265;
  return (
    <g transform={`translate(${x} ${cy})`}>
      {husk && (
        <>
          <circle r="18" strokeWidth={THICK} className="fill-art-husk stroke-art-ink" />
          <circle r="18" opacity={(char * 0.75).toFixed(2)} className="fill-doneness-crust" />
        </>
      )}
      <circle r="14" strokeWidth={husk ? THIN : THICK} className="fill-art-corn stroke-art-ink" />
      <path d={KERNELS} strokeWidth={THIN} className="stroke-art-ink-soft" />
      <circle r="5.5" strokeWidth={THIN} className="fill-art-food stroke-art-ink-soft" />
      {!husk && (
        <circle
          r="12.5"
          fill="none"
          strokeWidth={3}
          strokeDasharray="3 5"
          opacity={char.toFixed(2)}
          className="stroke-doneness-crust"
        />
      )}
    </g>
  );
}

/** Lamb chops lie flat, three in a row side on: cutlets are the smallest, forequarter the biggest. */
const CHOP_WIDTH: Record<KettleState['chop'], number> = { cutlet: 30, loin: 36, forequarter: 40 };

/** A rib's foiled ends seen side on, as [x, width]: only for ribs lying mostly across the view. */
function foilBands(p: KettleState['ribs'][number], x0: number, w: number, k: number): [number, number][] {
  const c = Math.cos((p.angle * Math.PI) / 180);
  if (!p.foil || Math.abs(c) < 0.3) return [];
  const band = (len: number, right: boolean): [number, number] | undefined => {
    if (len <= 0) return undefined;
    const fw = Math.min(w, len * Math.abs(c) * k + 3);
    return [right ? x0 + w - fw + 1.5 : x0 - 1.5, fw];
  };
  return [band(p.foil.hi, c > 0), band(p.foil.lo, c < 0)].filter((b): b is [number, number] => !!b);
}

/** A wireless probe's handle out of a rib's bare end, side on, half way up the meat: only for ribs lying mostly across the view. */
function ProbeHandle({
  p,
  x0,
  w,
  y,
}: {
  p: KettleState['ribs'][number];
  x0: number;
  w: number;
  y: number;
}): JSX.Element | null {
  const c = Math.cos((p.angle * Math.PI) / 180);
  if (!p.probe || Math.abs(c) < 0.3) return null;
  const right = c * bareEnd(p) > 0;
  const stub = 0.5 * SIDE_UNITS_PER_CM * Math.abs(c);
  const long = 2.5 * SIDE_UNITS_PER_CM * Math.abs(c);
  const from = right ? x0 + w : x0;
  const at = right ? from + stub : from - stub - long;
  return (
    <g>
      <path
        d={`M${from.toFixed(1)} ${y}h${(right ? stub : -stub).toFixed(1)}`}
        strokeWidth={2.2}
        className="stroke-art-ink-soft"
      />
      <rect
        x={at.toFixed(1)}
        y={y - 4}
        width={long.toFixed(1)}
        height="8"
        rx="4"
        strokeWidth={THIN}
        className="fill-art-ink stroke-art-ink"
      />
    </g>
  );
}

/**
 * The ribs laid out from above, seen side on: each piece's front-to-back
 * extent, to the side view's scale, with its bones where they point this way.
 */
function RibsSide({ ribs, wrapped }: { ribs: KettleState['ribs']; wrapped: boolean }): JSX.Element {
  const k = SIDE_UNITS_PER_CM / TOP_UNITS_PER_CM;
  const seen = new Map<string, JSX.Element>();
  ribs.forEach(p => {
    const t = (p.angle * Math.PI) / 180;
    const hx = Math.abs(Math.cos(t)) * (p.l / 2) + Math.abs(Math.sin(t)) * (p.w / 2);
    const x0 = CX + (p.x - hx) * k;
    const w = 2 * hx * k;
    const key = `${Math.round(x0)}-${Math.round(w)}`;
    if (seen.has(key)) return;
    const along = Math.abs(Math.cos(t)) > 0.7;
    const end = Math.cos(t) * p.tip > 0 ? x0 + w - 4 : x0 - p.bone * k;
    seen.set(
      key,
      <g key={key}>
        {along && !wrapped && (
          <rect
            x={end}
            y="258"
            width={p.bone * k + 4}
            height="9"
            rx="4.5"
            strokeWidth={THIN}
            className="fill-surface stroke-art-ink"
          />
        )}
        <rect
          x={x0}
          y={wrapped ? 245 : 248}
          width={w}
          height={wrapped ? 35 : 31}
          rx={wrapped ? 5 : 8}
          strokeWidth={THICK}
          className={wrapped ? 'fill-surface stroke-art-ink' : FOOD}
        />
        {foilBands(p, x0, w, k).map(([fx, fw]) => (
          <rect
            key={fx}
            x={fx}
            y={wrapped ? 242 : 245}
            width={fw}
            height={wrapped ? 41 : 37}
            rx="3"
            strokeWidth={THIN}
            className="fill-art-foil stroke-art-ink"
          />
        ))}
        <ProbeHandle p={p} x0={x0} w={w} y={wrapped ? 262 : 263} />
      </g>
    );
  });
  return <g>{[...seen.values()]}</g>;
}

function FoodShape({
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
  const x = SIDE_FOOD_X[food];
  if (isChicken(food)) return <ChickenSide food={food} x={x} coat={coat} char={char} />;
  if (isPork(food))
    return <PorkSide food={food} x={x} pork={pork} coat={coat} char={char} wrapped={wrapped} edge={edge} />;
  if (food === 'ham' || food === 'rind')
    return <HamSide food={food} x={x} kg={ham} strips={strips} coat={coat} char={char} />;
  if ((food === 'ribs' || food === 'ribsCut') && ribs.length) return <RibsSide ribs={ribs} wrapped={wrapped} />;
  // Single ribs stand one behind the other, so side on they look like the rack. In paper, the meat is hidden.
  if ((food === 'ribs' || food === 'ribsCut') && wrapped) {
    return (
      <g>
        <rect
          x="240"
          y="243"
          width="174"
          height="37"
          rx="6"
          strokeWidth={THICK}
          className="fill-surface stroke-art-ink"
        />
        <path d="M240 262L262 243M392 243L414 262" strokeWidth={THIN} className="stroke-art-ink-soft" />
        <rect
          x="248"
          y="248"
          width="158"
          height="31"
          rx="8"
          fill="none"
          strokeWidth={THIN}
          strokeDasharray={HIDDEN}
          className="stroke-art-ink-soft"
        />
      </g>
    );
  }
  switch (food) {
    case 'steakL':
    case 'steakR':
      return <rect x={x - 45} y="259" width="90" height="20" rx="6" strokeWidth={THICK} className={FOOD} />;
    case 'chopsL':
    case 'chopsR': {
      const w = CHOP_WIDTH[chop];
      if (edge && food === 'chopsL' && chop !== 'cutlet') {
        return (
          <EdgeSide
            x={x}
            length={w}
            height={22}
            body={(d, key) => <path key={key} d={d} strokeWidth={THICK} className={FOOD} />}
          />
        );
      }
      return (
        <g strokeWidth={THICK} className={FOOD}>
          {[-44, 0, 44].map(d => (
            <rect key={d} x={x + d - w / 2} y="265" width={w} height="14" rx="5" />
          ))}
        </g>
      );
    }
    case 'ribs':
    case 'ribsCut':
      return (
        <g strokeWidth={THICK}>
          <rect x="248" y="248" width="140" height="31" rx="8" className={FOOD} />
          <rect
            x="384"
            y="255"
            width="22"
            height="9"
            rx="4.5"
            strokeWidth={THIN}
            className="fill-surface stroke-art-ink"
          />
          <rect
            x="384"
            y="267"
            width="22"
            height="9"
            rx="4.5"
            strokeWidth={THIN}
            className="fill-surface stroke-art-ink"
          />
        </g>
      );
    case 'cornL':
    case 'huskL':
    case 'huskR':
      // Cobs lie across the bars, so the cut shows them end on.
      return (
        <g>
          {[-38, 0, 38].map(d => (
            <CobEnd key={d} x={x + d} husk={food !== 'cornL'} char={char} />
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** Bottom-row beads along the snake in the close-up, and where its top row starts: after the 4 bare ones. */
const STRIP = Array.from({ length: 12 }, (_, i) => 142 + 24 * i);
const BARE = 4;

/** A chunk drawn a third larger, to suit the close-up's beads. */
function BigChunk({ x, y }: { x: number; y: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) scale(1.3)`}>
      <Chunk x={0} y={0} burnt={false} />
    </g>
  );
}

/**
 * A close-up of the snake while it's being set up, above the kettle: end on,
 * two beads with the top rows on them (none for Weber's own snake) and a chunk
 * on that; and along the snake, the bare head where the fire starts, then
 * chunks sitting in the dips of the top row, a gap apart.
 */
function ChunkCloseUp({
  top,
  base,
  big,
}: {
  top: KettleState['snakeTop'];
  base: KettleState['snakeBase'];
  big: boolean;
}): JSX.Element {
  const r = big ? 13 : 12;
  // With no top row the chunks sit in the groove of the two below.
  const dy = top === 0 ? 22 : 0;
  return (
    <g>
      <rect
        x="8"
        y="46"
        width="436"
        height="184"
        rx="6"
        strokeWidth={THIN}
        className="fill-surface stroke-art-ink-soft"
      />
      <text x="22" y="66" fontSize={15} dominantBaseline="middle" className="fill-muted font-mono">
        Close-up
      </text>
      {base === 3 ? (
        [40, 64, 88].map(x => <Coal key={x} x={x} y={182} r={r} look="unlit" />)
      ) : (
        <>
          <Coal x={52} y={182} r={r} look="unlit" />
          <Coal x={76} y={182} r={r} look="unlit" />
        </>
      )}
      {top === 2 && (
        <>
          <Coal x={52} y={160} r={r} look="unlit" />
          <Coal x={76} y={160} r={r} look="unlit" />
        </>
      )}
      {top === 1 && <Coal x={64} y={162} r={r} look="unlit" />}
      <BigChunk x={64} y={top === 2 ? 130 : 134 + dy} />
      <path d="M118 84V220" strokeWidth={THIN} strokeDasharray={HIDDEN} className="stroke-art-ink-soft" />
      {STRIP.map(x => (
        <Coal key={x} x={x} y={182} r={r} look="unlit" />
      ))}
      {top > 0 && STRIP.slice(BARE, -1).map(x => <Coal key={`top-${x}`} x={x + 12} y={162} r={r} look="unlit" />)}
      <BigChunk x={262} y={134 + dy} />
      <BigChunk x={334} y={134 + dy} />
      <path
        d={`M281 ${114 + dy}v12M317 ${114 + dy}v12M281 ${120 + dy}H317`}
        strokeWidth={THIN}
        className="stroke-art-ink"
      />
      <Note
        text={top === 0 ? 'On the snake' : top === 2 ? 'On the top rows' : 'On the top row'}
        x={298}
        y={80}
        size={19}
      />
      <Note text="5 cm" x={299} y={102 + dy} size={16} />
      <Note text="End on" x={64} y={212} size={19} />
      <Note text={top === 0 ? 'Lit end' : 'Bare head'} x={178} y={212} size={19} />
    </g>
  );
}

/** The lit-head close-up's beads: 14 along a straight stretch of the snake, from its start. */
const HEAD_X0 = 120;
const HEAD_STEP = 22;
const HEAD_N = 14;
const headX = (i: number): number => HEAD_X0 + i * HEAD_STEP;

/**
 * A close-up of the snake's start as the lit beads go on, above the kettle:
 * from the side and from above. On a snake with a top row, they're piled on
 * the 4 bare beads, filling the top row's gap up against its first bead; on
 * Weber's two rows with nothing on top, heaped on and against the end. An
 * arrow shows which way the fire then travels.
 */
function LitCloseUp({
  top,
  base,
  big,
  paint,
}: {
  top: KettleState['snakeTop'];
  base: KettleState['snakeBase'];
  big: boolean;
  paint: Paint;
}): JSX.Element {
  const wide = base === 3;
  // From above, two rows side by side, or three a little smaller to fit the box.
  const r = (big ? 11 : 10) * (wide ? 0.85 : 1);
  const rows = wide ? [183, 200, 217] : [186, 208];
  const along = Array.from({ length: HEAD_N }, (_, i) => i);
  // Where the unlit top row starts: after the 4 bare beads, sitting in the dips of the row below.
  const tops = top > 0 ? along.slice(BARE, -1) : [];
  const unlit = (key: string, x: number, y: number, rr = r): JSX.Element => (
    <Coal key={key} x={x} y={y} r={rr} look="unlit" />
  );
  const lit = (key: string, x: number, y: number, rr = r): JSX.Element => (
    <Coal key={key} x={x} y={y} r={rr} look="hot" />
  );
  // The lit pile: on the 4 bare beads with a second layer on them, or on Weber's end and against it.
  const sideLit =
    top > 0
      ? [
          ...[0, 1, 2, 3].map(i => lit(`sl${i}`, headX(i) + 11, 127)),
          ...[0.5, 1.5, 2.5].map(i => lit(`sh${i}`, headX(i) + 11, 108)),
        ]
      : [
          ...[0, 1, 2].map(i => lit(`sl${i}`, headX(i) + 11, 127)),
          ...[0.5, 1.5].map(i => lit(`sh${i}`, headX(i) + 11, 108)),
          lit('se0', headX(-1), 146),
          lit('se1', headX(-1), 127),
        ];
  const aboveTop = top === 2 ? (wide ? [191.5, 208.5] : [190, 204]) : top === 1 ? [197] : [];
  const aboveLit =
    top > 0
      ? [0, 1, 2, 3].flatMap(i => aboveTop.map(y => lit(`al${i}-${y}`, headX(i) + 11, y, top === 2 ? r * 0.8 : r)))
      : [
          ...[0, 1, 2].flatMap(i => (wide ? [191.5, 208.5] : [197]).map(y => lit(`al${i}-${y}`, headX(i) + 11, y))),
          ...rows.map(y => lit(`ae${y}`, headX(-1), y)),
        ];
  // Drawn a third bigger than the chunk close-up, over the top of the bowl: this is the step that has to be clear.
  return (
    <g transform="translate(8 46) scale(1.3) translate(-8 -46)">
      <rect
        x="8"
        y="46"
        width="436"
        height="184"
        rx="6"
        strokeWidth={THIN}
        className="fill-surface stroke-art-ink-soft"
      />
      <text x="22" y="66" fontSize={15} dominantBaseline="middle" className="fill-muted font-mono">
        Close-up
      </text>
      <text x="22" y="132" fontSize={14} dominantBaseline="middle" className="fill-muted font-mono">
        Side
      </text>
      <text x="22" y="197" fontSize={14} dominantBaseline="middle" className="fill-muted font-mono">
        Above
      </text>
      {/* From the side: the bottom row, the top row from the fifth bead on, and the lit pile. */}
      <path d={`M${headX(-1) - 12} 157H${headX(HEAD_N - 1) + 14}`} strokeWidth={THIN} className="stroke-art-ink" />
      {along.map(i => unlit(`sb${i}`, headX(i), 146))}
      {tops.map(i => unlit(`st${i}`, headX(i) + 11, 127))}
      {sideLit}
      {/* From above: the rows side by side, the top rows over the dips between them, and the lit pile. */}
      {along.flatMap(i => rows.map(y => unlit(`ab${i}-${y}`, headX(i), y)))}
      {tops.flatMap(i => aboveTop.map(y => unlit(`at${i}-${y}`, headX(i) + 11, y, top === 2 ? r * 0.8 : r * 0.9)))}
      {aboveLit}
      <path d="M262 96H408" strokeWidth={1.4} markerEnd={paint('arrow')} className="fill-none stroke-art-ink" />
      <Note text="Fire travels" x={335} y={84} size={16} />
      <Note
        text={top > 0 ? 'Lit, on the bare head' : 'Lit, on and against the end'}
        x={top > 0 ? 166 : 140}
        y={84}
        size={16}
      />
      {top > 0 && (
        <Note
          text={wide ? '4 bare rows of 3 under them' : '4 bare beads under them'}
          x={wide ? 176 : 166}
          y={168}
          size={13}
        />
      )}
    </g>
  );
}

/** A basket's coals from its left end, by how full it is: its rim is at y 298, and only a heap rises over it. */
const BASKET_COALS: Record<KettleState['fill'], readonly (readonly [number, number])[]> = (() => {
  const floor = [20, 40, 60, 80].map(x => [x, 325] as const);
  const level = [...floor, ...[12.5, 31, 50, 69, 87.5].map(x => [x, 308] as const)];
  return {
    low: [...floor, [30, 308], [70, 308]],
    level,
    heaped: [...level, ...[22, 40.5, 59.5, 78].map(x => [x, 291] as const)],
  };
})();

const BANK_COALS: [number, number][] = [
  [184, 325],
  [203, 325],
  [222, 325],
  [241, 325],
  [260, 325],
  [279, 325],
  [194, 308],
  [213, 308],
  [232, 308],
  [251, 308],
  [270, 308],
  [213, 291],
  [232, 291],
  [251, 291],
];

function Basket({ x0 }: { x0: number }): JSX.Element {
  return (
    <path
      d={`M${x0} 298H${x0 + 100}L${x0 + 90} 335H${x0 + 10}Z`}
      strokeWidth={THIN}
      className="fill-art-fill stroke-art-ink"
    />
  );
}

function Pan({ pan }: { pan: NonNullable<KettleState['pan']> }): JSX.Element {
  const [cx, hw] = pan === 'water' ? [320, 62] : pan === 'dripR' ? [408, 46] : [320, 40];
  const wet = pan === 'water' || pan === 'dripWater';
  return (
    <g>
      <path
        d={`M${cx - hw} 312H${cx + hw}L${cx + hw - 6} 335H${cx - hw + 6}Z`}
        strokeWidth={THICK}
        className="fill-art-fill stroke-art-ink"
      />
      {wet && (
        <path d={`M${cx - hw + 5} 318H${cx + hw - 5}L${cx + hw - 9} 333H${cx - hw + 9}Z`} className="fill-art-water" />
      )}
    </g>
  );
}

/** The layers of the side cutaway at one step, in drawing order. */
function sideLayers(s: KettleState, c: Cont, paint: Paint, foodDx: number): Layer[] {
  const lidOn = s.lid === 'on';
  const hot = isHot({ ...s, burn: c.burn });
  const look = s.lit ? 'hot' : 'unlit';
  const vx = s.vent === 'l' ? CX - VENT_DX : s.vent === 'c' ? CX : CX + VENT_DX;
  const ventY = s.vent === 'c' ? lidY(0) : lidY(VENT_DX) - 14;

  let coals: ReactNode = null;
  // Bigger briquettes (Heat Beads Competition, Weber's) are drawn bigger.
  const r = s.big ? 10 : 9;
  if (s.coals === 'bank') {
    coals = BANK_COALS.map(([x, y]) => <Coal key={`${x},${y}`} x={x} y={y} r={r} look={look} />);
  }
  if (s.coals === 'b1' || s.coals === 'b2') {
    const basket = (x0: number): ReactNode => (
      <g key={x0}>
        <Basket x0={x0} />
        {BASKET_COALS[s.fill].map(([x, y]) => (
          <Coal key={`${x},${y}`} x={x0 + x} y={y} r={r} look={look} />
        ))}
      </g>
    );
    coals = (
      <>
        {basket(176)}
        {s.coals === 'b2' && basket(364)}
        {s.coals === 'b2' && s.chunks && <Chunk x={226} y={s.fill === 'heaped' ? 275 : 291} burnt={false} />}
      </>
    );
  }
  if (s.coals === 'snake') {
    // End-on: the head (left) has no top row; the tail (right) is two or three wide with its top rows on.
    const head = snakeLook(0.1, c.burn);
    const tail = snakeLook(0.98, c.burn);
    const up = 325 - r * 1.9;
    const wide = s.snakeBase === 3;
    coals = (
      <>
        {wide && <Coal x={172} y={325} r={r} look={head} />}
        <Coal x={wide ? 192 : 182} y={325} r={r} look={head} />
        <Coal x={wide ? 212 : 202} y={325} r={r} look={head} />
        {wide && <Coal x={428} y={325} r={r} look={tail} />}
        <Coal x={wide ? 448 : 438} y={325} r={r} look={tail} />
        <Coal x={wide ? 468 : 458} y={325} r={r} look={tail} />
        {s.snakeTop === 2 && (
          <>
            <Coal x={438} y={up} r={r} look={tail} />
            <Coal x={458} y={up} r={r} look={tail} />
          </>
        )}
        {s.snakeTop === 1 && <Coal x={448} y={up} r={r} look={tail} />}
      </>
    );
  }

  const flow = lidOn && hot && s.vents !== 'closed';
  const fireX = s.coals === 'snake' ? (c.burn > 0.85 ? 448 : 192) : s.coals === 'bank' ? 232 : 226;
  const foodX = s.food ? SIDE_FOOD_X[s.food] : vx;
  const air = `M300 452C300 420 ${fireX} 400 ${fireX} 346C${fireX} 250 ${foodX} 200 ${vx} ${ventY + 8}`;
  const ground = s.chim === 'ground' || s.chim === 'groundLit';
  const upright = s.chim === 'on' || s.chim === 'onLit' || s.chim === 'pour';
  // The chimney tips from standing on the grate to pouring into the basket.
  const tip = s.chim === 'on' ? 0 : c.tip;
  // In the middle of the charcoal grate, clear of a snake round the edge.
  const mx = s.mid ? 57 : 0;
  const at = (a: number, b: number): number => a + (b - a) * tip;
  const coalKey = s.coals
    ? `coals:${s.coals}${s.coals === 'snake' ? '' : String(s.lit)}${s.coals === 'b2' && s.chunks ? ':wood' : ''}`
    : '';

  return [
    {
      id: 'axis',
      key: 'axis:1',
      node: (
        <path
          d={`M${CX} 40V${GROUND + 15}`}
          strokeWidth={THIN}
          strokeDasharray={CHAIN}
          className="stroke-art-ink-soft"
        />
      ),
    },
    {
      id: 'ground',
      key: ground ? `chim:${s.chim}` : '',
      travel: 40,
      node: ground && (
        <g>
          <rect
            x="-36"
            y={GROUND - 8}
            width="92"
            height="8"
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
          <g transform={`translate(10 ${GROUND - 124})`}>
            <Chimney hot={s.chim === 'groundLit'} />
          </g>
          {s.chim === 'groundLit' && <Rising x={10} y={GROUND - 132} spread={22} />}
        </g>
      ),
    },
    {
      // While the snake is set up, before the grate hides it or a chimney stands in the way.
      id: 'closeup',
      key: s.coals === 'snake' && s.chunks && s.burn <= 0 && !s.grate && !s.chim ? 'closeup:1' : '',
      node: <ChunkCloseUp top={s.snakeTop} base={s.snakeBase} big={s.big} />,
    },
    { id: 'stand', key: 'stand:1', node: <Undercarriage handle={270 + 50 * c.vents} part="stand" /> },
    {
      id: 'inside',
      key: 'inside:1',
      node: (
        <>
          <path
            d={lidOn ? `${LID_PATH}A${BOWL_RX} ${BOWL_RY} 0 0 1 ${CX - BOWL_RX} ${RIM}Z` : `${BOWL_PATH}Z`}
            className="fill-surface"
          />
          <path d="M163 336H477" strokeWidth={THICK} className="stroke-art-ink" />
          <path d="M190 336l6 6 6-6M430 336l6 6 6-6" strokeWidth={THIN} fill="none" className="stroke-art-ink" />
        </>
      ),
    },
    { id: 'coals', key: coalKey, travel: 24, node: coals },
    { id: 'pan', key: s.pan ? `pan:${s.pan}` : '', travel: 24, node: s.pan && <Pan pan={s.pan} /> },
    {
      id: 'cubes',
      key: s.cubes ? `cubes:${s.cubes}` : '',
      travel: 16,
      node: (
        // As many firelighters as the step lights, side by side round the middle of the fire.
        <g strokeWidth={THIN} className="fill-art-hot stroke-art-ink">
          {Array.from({ length: s.cubes }, (_, i) => (
            <rect key={i} x={227 + mx + (i - (s.cubes - 1) / 2) * 26 - 8} y="323" width="16" height="12" rx="1" />
          ))}
        </g>
      ),
    },
    {
      id: 'chimney',
      key: upright ? `${s.chim === 'on' ? 'chim:on' : 'chim:tip'}${s.mid ? ':mid' : ''}` : '',
      travel: 40,
      node: upright && (
        <g>
          <g
            transform={`translate(${(at(228, 262) + mx).toFixed(1)} ${at(219, 240).toFixed(1)}) rotate(${at(0, -140).toFixed(1)})`}
          >
            <Chimney hot={s.chim !== 'on'} />
          </g>
          {tip < 0.1 && s.chim !== 'on' && <Rising x={228 + mx} y={212} spread={22} />}
          {tip > 0.6 && (
            <path
              d="M262 250C254 262 240 274 232 290"
              fill="none"
              strokeWidth={THIN}
              opacity={((tip - 0.6) / 0.4).toFixed(2)}
              markerEnd={paint('arrow')}
              className="stroke-art-ink"
            />
          )}
        </g>
      ),
    },
    {
      id: 'grate',
      key: s.grate ? 'grate:1' : '',
      travel: 36,
      node: (
        <g strokeWidth={THICK} className="stroke-art-ink">
          <path d="M138 280H502" />
          <path d="M222 275v10M418 275v10" strokeWidth={THIN} />
        </g>
      ),
    },
    {
      id: 'food',
      key: s.food
        ? `food:${s.food.slice(0, 4)}${s.ribs.length}${s.wrapped ? ':paper' : ''}${s.edge ? ':edge' : ''}${s.strips ? ':rind' : ''}`
        : '',
      travel: 30,
      node: s.food && (
        <g transform={foodDx ? `translate(${foodDx.toFixed(1)} 0)` : undefined}>
          <FoodShape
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
      id: 'shell',
      key: 'shell:1',
      node: (
        <>
          <path d={BOWL_PATH} fill="none" strokeWidth={THICK} className="stroke-art-ink" />
          <Undercarriage handle={270 + 50 * c.vents} part="catcher" />
          <BowlFittings />
          <path d={`M${CX - BOWL_RX - 2} ${RIM}H${CX + BOWL_RX + 2}`} strokeWidth={2.5} className="stroke-art-ink" />
        </>
      ),
    },
    { id: 'hanging', key: lidOn ? '' : 'hang:1', node: <HangingLid /> },
    { id: 'lid', key: lidOn ? `lid:${s.vent}` : '', travel: 90, node: <Lid vent={s.vent} tab={c.lv * 10} /> },
    {
      id: 'air',
      key: flow ? `air:${air}` : '',
      node: (
        <path
          d={air}
          fill="none"
          strokeWidth={s.lv === 'half' ? THIN : 1.4}
          strokeDasharray="6 4"
          markerEnd={paint('arrow')}
          className="stroke-art-ink motion-safe:animate-air"
        />
      ),
    },
    {
      id: 'smoke',
      key: flow ? `smoke:${vx}` : '',
      node: <Rising x={vx} y={ventY - 6} spread={14} heavy={s.chunks && c.burn < 0.5} />,
    },
    {
      // While the lit beads go on the snake, before the water pan and grate go in: over the bowl, so drawn last.
      id: 'litcloseup',
      key: s.coals === 'snake' && s.burn > 0 && !s.pan && !s.grate && !s.chim ? 'litcloseup:1' : '',
      node: <LitCloseUp top={s.snakeTop} base={s.snakeBase} big={s.big} paint={paint} />,
    },
  ];
}

/**
 * The side cutaway of the kettle at `state`, or `mix` of the way from
 * `state` to `next`: changed parts fade and travel into place, and the
 * snake's burn, the vents and the chimney's tip move continuously.
 */
export function SideView({
  state,
  next,
  mix = 0,
  paint,
}: {
  state: KettleState;
  next?: KettleState;
  mix?: number;
  paint: Paint;
}): JSX.Element {
  const c = contBetween(state, next, mix);
  const slides = !!next && !!state.food && !!next.food && state.food.slice(0, 4) === next.food.slice(0, 4);
  const foodDx = slides && next.food && state.food ? (SIDE_FOOD_X[state.food] - SIDE_FOOD_X[next.food]) * (1 - mix) : 0;
  const a = sideLayers(state, c, paint, 0);
  const b = next ? sideLayers(next, c, paint, foodDx) : undefined;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {compose(a, b, mix)}
    </g>
  );
}
