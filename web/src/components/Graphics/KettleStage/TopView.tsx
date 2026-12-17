import type { JSX, ReactNode } from 'react';
import { snakeLook, snakeSweep, SNAKE_START, SNAKE_SWEEP, type Food, type KettleState } from '@/lib/guide/kettle';
import { C, polar, ventAt } from './geometry';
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
  chopsL: [104, 200],
  chopsR: [292, 232],
};

function SteakTop({ x, y }: { x: number; y: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <ellipse rx="38" ry="26" strokeWidth={THICK} className={FOOD} />
      <path d="M-28 8c10-24 42-30 56-12" fill="none" strokeWidth={THIN} className="stroke-art-ink" />
    </g>
  );
}

function WingsTop({ at }: { at: [number, number][] }): JSX.Element {
  return (
    <g>
      {at.map(([x, y], i) => (
        <path
          key={`${x},${y}`}
          transform={`translate(${x} ${y}) rotate(${i % 2 ? -28 : 24})`}
          d="M-20-4c6-9 20-9 26-2l12 2c5 2 5 8 0 10l-12 2c-6 7-20 7-26-2z"
          strokeWidth={THIN}
          className={FOOD}
        />
      ))}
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

function FoodTop({
  food,
  wrapped,
  chop,
  char,
}: {
  food: Food;
  wrapped: boolean;
  chop: KettleState['chop'];
  char: number;
}): JSX.Element {
  switch (food) {
    case 'chopsL':
      return <ChopsTop x={104} y={200} chop={chop} />;
    case 'chopsR':
      return <ChopsTop x={292} y={232} chop={chop} />;
    case 'steakL':
      return <SteakTop x={118} y={178} />;
    case 'steakR':
      return <SteakTop x={292} y={215} />;
    case 'wingsR':
      return (
        <WingsTop
          at={[
            [247, 174],
            [292, 174],
            [337, 174],
            [247, 228],
            [292, 228],
            [337, 228],
            [247, 282],
            [292, 282],
            [337, 282],
          ]}
        />
      );
    case 'wingsL':
      return (
        <WingsTop
          at={[
            [78, 150],
            [122, 150],
            [78, 210],
            [122, 210],
            [78, 270],
            [122, 270],
          ]}
        />
      );
    case 'ribs':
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
    case 'chicken':
      return (
        <g className={FOOD}>
          <ellipse cx="160" cy="192" rx="19" ry="9" strokeWidth={THIN} />
          <ellipse cx="160" cy="228" rx="19" ry="9" strokeWidth={THIN} />
          <ellipse cx="216" cy="210" rx="50" ry="38" strokeWidth={THICK} />
          <path d="M196 196c10 8 30 8 40 0" strokeWidth={THIN} fill="none" />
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
  }
}

const SNAKE_COUNT = 24;
/** The top row skips this many at the head, so the fire starts on a single layer. */
const BARE_HEAD = 4;
/** Where the chunks sit, in beads along the snake: between top-row beads, three beads apart. */
const CHUNKS = [BARE_HEAD + 1, BARE_HEAD + 4, BARE_HEAD + 7, BARE_HEAD + 10];

function Snake({ s, burn }: { s: KettleState; burn: number }): JSX.Element {
  const sweep = snakeSweep(s);
  const scale = s.big ? 1.12 : 1;
  // The same spacing however far round it runs; bigger briquettes, fewer of them.
  const count = Math.round((SNAKE_COUNT * sweep) / SNAKE_SWEEP / scale);
  const coals: ReactNode[] = [];
  for (const r of [147, 170]) {
    for (let i = 0; i < count; i++) {
      const [x, y] = polar(SNAKE_START - (i * sweep) / (count - 1), r);
      coals.push(<Coal key={`${r}-${i}`} x={x} y={y} r={10 * scale} look={snakeLook(i / (count - 1), burn)} />);
    }
  }
  // The rows on top: none for Weber's own snake, one, or two for a hotter one.
  const tops = s.snakeTop === 2 ? [151, 166] : s.snakeTop === 1 ? [158.5] : [];
  for (const r of tops) {
    for (let i = BARE_HEAD; i < count; i++) {
      const [x, y] = polar(SNAKE_START - ((i + 0.5) * sweep) / (count - 1), r);
      coals.push(
        <Coal
          key={`top-${r}-${i}`}
          x={x}
          y={y}
          r={(s.snakeTop === 2 ? 8 : 9) * scale}
          look={snakeLook((i + 0.5) / (count - 1), burn)}
        />
      );
    }
  }
  return (
    <g>
      {coals}
      {s.chunks &&
        CHUNKS.map(n => {
          // On the top row, in the dip between two of its beads: the first just past the bare head, then a gap.
          // With no top row (Weber's own snake), at the front, in the groove between the two rows.
          const p = (s.snakeTop ? n : n - BARE_HEAD + 1) / (count - 1);
          const [x, y] = polar(SNAKE_START - p * sweep, 158);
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
        fill="none"
        strokeWidth={THIN}
        className="stroke-art-ink-soft"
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
        {pile(LEFT_BASKET)}
        {s.coals === 'b2' && (
          <>
            <path d={arc(-35, 35, 96, 176)} strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
            {pile(RIGHT_BASKET)}
          </>
        )}
      </>
    );
  }
  if (s.coals === 'snake') coals = <Snake s={s} burn={c.burn} />;
  const [vx, vy] = ventAt(s);
  const onGrate = !!s.chim && s.chim !== 'ground' && s.chim !== 'groundLit';
  const coalKey = s.coals ? `coals:${s.coals}${s.coals === 'snake' ? '' : String(s.lit)}` : '';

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
      key: s.food ? `food:${s.food.slice(0, 4)}${s.wrapped ? ':paper' : ''}` : '',
      node: s.food && (
        <g transform={shift[0] || shift[1] ? `translate(${shift[0].toFixed(1)} ${shift[1].toFixed(1)})` : undefined}>
          <FoodTop food={s.food} wrapped={s.wrapped} chop={s.chop} char={c.char} />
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
