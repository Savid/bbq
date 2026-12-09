import type { JSX, ReactNode } from 'react';
import { isHot, snakeLook, SNAKE_START, SNAKE_SWEEP, type Food, type KettleState } from '@/lib/guide/kettle';
import { C, polar, ventAt, type Paint } from './geometry';
import { Chunk, Coal } from './paint';
import { FoodSlide } from './FoodSlide';

const f1 = (p: readonly number[]): string => p.map(n => n.toFixed(1)).join(' ');
const arc = (a1: number, a2: number, r1: number, r2: number): string =>
  `M${f1(polar(a1, r2))}A${r2} ${r2} 0 0 1 ${f1(polar(a2, r2))}L${f1(polar(a2, r1))}A${r1} ${r1} 0 0 0 ${f1(polar(a1, r1))}Z`;

/** A seeded grid of briquettes inside the bowl where `test` passes: the same jitter every render. */
function field(test: (x: number, y: number, d: number, angle: number) => boolean): [number, number][] {
  let seed = 11;
  const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out: [number, number][] = [];
  for (let y = C - 168; y <= C + 168; y += 24) {
    for (let x = C - 168; x <= C + 168; x += 24) {
      const jx = x + (rnd() - 0.5) * 4;
      const jy = y + (rnd() - 0.5) * 4;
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
const HINGE = Math.sqrt(184 ** 2 - 120 ** 2);

/** Food's centre on the top view, for the foods that slide. */
const TOP_FOOD_AT: Partial<Record<Food, [number, number]>> = {
  steakL: [118, 178],
  steakR: [292, 215],
  wingsL: [100, 210],
  wingsR: [292, 228],
};

function SteakTop({ x, y }: { x: number; y: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <ellipse rx="38" ry="27" strokeWidth={3} className="fill-art-meat stroke-art-crust" />
      <path
        d="M-30 8c10-26 46-32 60-14"
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.9}
        className="stroke-art-fat"
      />
      <path d="M-20-16l14 32M-4-20l14 36M12-18l12 30" strokeWidth={3.5} className="stroke-art-crust" />
    </g>
  );
}

function WingsTop({ at }: { at: [number, number][] }): JSX.Element {
  return (
    <g>
      {at.map(([x, y], i) => (
        <g key={`${x},${y}`} transform={`translate(${x} ${y}) rotate(${i % 2 ? -28 : 24})`}>
          <path
            d="M-22-4c6-10 22-10 28-2l14 2c6 2 6 10 0 12l-14 2c-6 8-22 8-28-2z"
            strokeWidth={2}
            className="fill-art-skin stroke-art-skin-line"
          />
          <path d="M-12-2l6 6M2-4l6 6" strokeWidth={2.5} className="stroke-art-skin-line" />
        </g>
      ))}
    </g>
  );
}

function FoodTop({ food }: { food: Food }): JSX.Element {
  switch (food) {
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
            <rect
              key={y}
              x={C + 50}
              y={y}
              width="30"
              height="12"
              rx="6"
              strokeWidth={1.5}
              className="fill-art-fat stroke-art-ash"
            />
          ))}
          <rect
            x={C - 72}
            y={C - 36}
            width="128"
            height="72"
            rx="16"
            strokeWidth={3}
            className="fill-art-crust stroke-art-cavity"
          />
          <path
            d={`M${C - 60} ${C - 12}h104M${C - 60} ${C + 12}h104`}
            strokeWidth={3}
            strokeDasharray="3 6"
            className="stroke-art-cavity"
          />
        </g>
      );
    case 'chicken':
      return (
        <g className="fill-art-skin stroke-art-skin-line">
          <ellipse cx="160" cy="192" rx="20" ry="10" strokeWidth={2} />
          <ellipse cx="160" cy="228" rx="20" ry="10" strokeWidth={2} />
          <ellipse cx="216" cy="210" rx="50" ry="38" strokeWidth={3} />
          <path d="M196 196c10 8 30 8 40 0" strokeWidth={3} fill="none" />
        </g>
      );
  }
}

const SNAKE_COUNT = 24;
/** The top row skips this many at the head, so the fire starts on a single layer. */
const BARE_HEAD = 4;

function Snake({ s, paint }: { s: KettleState; paint: Paint }): JSX.Element {
  const coals: ReactNode[] = [];
  for (const r of [147, 170]) {
    for (let i = 0; i < SNAKE_COUNT; i++) {
      const [x, y] = polar(SNAKE_START - (i * SNAKE_SWEEP) / (SNAKE_COUNT - 1), r);
      coals.push(
        <Coal key={`${r}-${i}`} x={x} y={y} r={11} look={snakeLook(i / (SNAKE_COUNT - 1), s.burn)} paint={paint} />
      );
    }
  }
  for (let i = BARE_HEAD; i < SNAKE_COUNT; i++) {
    const [x, y] = polar(SNAKE_START - ((i + 0.5) * SNAKE_SWEEP) / (SNAKE_COUNT - 1), 158.5);
    coals.push(
      <Coal key={`top-${i}`} x={x} y={y} r={10} look={snakeLook((i + 0.5) / (SNAKE_COUNT - 1), s.burn)} paint={paint} />
    );
  }
  return (
    <g>
      {coals}
      {s.chunks &&
        [190, 168, 146, 124].map(a => {
          const [x, y] = polar(a, 158);
          return <Chunk key={a} x={x} y={y} burnt={(SNAKE_START - a) / SNAKE_SWEEP < s.burn - 0.1} />;
        })}
    </g>
  );
}

function ChimneyTop({ s, paint }: { s: KettleState; paint: Paint }): JSX.Element | null {
  if (s.chim === 'on' || s.chim === 'onLit') {
    const hot = s.chim === 'onLit';
    const coals: [number, number][] = [];
    for (let y = C - 32; y <= C + 32; y += 16) {
      for (let x = 88; x <= 152; x += 16) if (Math.hypot(x - 120, y - C) < 38) coals.push([x, y]);
    }
    return (
      <g>
        <rect x="160" y="202" width="40" height="16" rx="6" className="fill-art-iron" />
        <circle cx="120" cy={C} r="50" fill={paint('steel')} strokeWidth={2} className="stroke-art-steel-line" />
        <circle cx="120" cy={C} r="44" className="fill-art-cavity" />
        {coals.map(([x, y]) => (
          <Coal key={`${x},${y}`} x={x} y={y} r={7.5} look={hot ? 'hot' : 'unlit'} paint={paint} />
        ))}
        {hot && (
          <circle cx="120" cy={C} r="42" fill={paint('glow')} opacity={0.7} className="motion-safe:animate-glow" />
        )}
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
          rx="10"
          fill={paint('steel')}
          strokeWidth={2}
          className="stroke-art-steel-line"
        />
        <ellipse cx="-56" cy="0" rx="10" ry="32" className="fill-art-cavity" />
        <rect x="-10" y="-46" width="20" height="14" rx="4" className="fill-art-iron" />
      </g>
    );
  }
  return null;
}

function PanTop({ pan, fill }: { pan: NonNullable<KettleState['pan']>; fill: boolean }): JSX.Element {
  if (pan === 'water') {
    return (
      <g>
        <rect
          x="122"
          y="152"
          width="176"
          height="116"
          rx="12"
          strokeWidth={3}
          className="fill-art-paper stroke-art-tray-line"
        />
        <rect
          x="130"
          y="160"
          width="160"
          height="100"
          rx="8"
          className={fill ? 'origin-bottom fill-art-water transform-fill motion-safe:animate-fill' : 'fill-art-water'}
        />
      </g>
    );
  }
  const [x, y, w, h] = pan === 'dripR' ? [248, 160, 108, 124] : [152, 158, 116, 104];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" strokeWidth={3} className="fill-art-tray stroke-art-tray-line" />
      <rect
        x={x + 10}
        y={y + 10}
        width={w - 20}
        height={h - 20}
        rx="5"
        fill="none"
        strokeWidth={2}
        className="stroke-art-tray-line"
      />
    </g>
  );
}

/** The kettle in `state` seen from above (420 × 420); `prev` is the step before, for motion. */
export function TopView({
  state: s,
  prev,
  paint,
}: {
  state: KettleState;
  prev?: KettleState;
  paint: Paint;
}): JSX.Element {
  const changed = <T,>(pick: (k: KettleState) => T): boolean => !!prev && pick(prev) !== pick(s);
  const drop = (c: boolean): string | undefined => (c ? 'motion-safe:animate-drop' : undefined);
  const look = s.lit ? 'hot' : 'unlit';
  const hot = isHot(s);
  const coalKey = (k: KettleState): string => (k.coals ? k.coals + (k.coals === 'snake' ? '' : String(k.lit)) : '');

  let coals: ReactNode = null;
  let glows: [number, number, number][] = [];
  const pile = (at: [number, number][]): ReactNode =>
    at.map(([x, y]) => <Coal key={`${x},${y}`} x={x} y={y} r={11.5} look={look} paint={paint} />);
  if (s.coals === 'bank') {
    coals = pile(BANK);
    glows = [[100, C, 100]];
  }
  if (s.coals === 'b1' || s.coals === 'b2') {
    coals = (
      <>
        <path d={arc(145, 215, 96, 176)} strokeWidth={3} className="fill-art-iron stroke-art-steel-lo" />
        {pile(LEFT_BASKET)}
        {s.coals === 'b2' && (
          <>
            <path d={arc(-35, 35, 96, 176)} strokeWidth={3} className="fill-art-iron stroke-art-steel-lo" />
            {pile(RIGHT_BASKET)}
          </>
        )}
      </>
    );
    glows =
      s.coals === 'b2'
        ? [
            [76, C, 74],
            [344, C, 74],
          ]
        : [[76, C, 74]];
  }
  if (s.coals === 'snake') {
    coals = <Snake s={s} paint={paint} />;
    if (s.burn > 0) {
      const [x, y] = polar(SNAKE_START - s.burn * SNAKE_SWEEP, 158);
      glows = [[x, y, 46]];
    }
  }
  const chim = <ChimneyTop s={s} paint={paint} />;
  const [vx, vy] = ventAt(s);
  const foodFamily = (k: KettleState): string | undefined => k.food?.slice(0, 4);

  return (
    <g>
      <circle cx={C} cy={C} r="206" className="fill-art-enamel-lo" />
      <circle cx={C} cy={C} r="192" fill={paint('bowl')} />
      <circle cx={C} cy={C} r="202" fill="none" strokeWidth={3} className="stroke-art-enamel-hi" />
      <g strokeWidth={3} opacity={0.45} className="stroke-art-steel-line">
        {CHARCOAL_GRATE.map(([x1, x2, y]) => (
          <line key={y} x1={x1.toFixed(1)} y1={y} x2={x2.toFixed(1)} y2={y} />
        ))}
      </g>

      {coals && (
        <g key={`coals-${coalKey(s)}`} className={drop(changed(coalKey) && !!s.coals)}>
          {coals}
        </g>
      )}
      {hot &&
        glows.map(([x, y, r]) => (
          <circle
            key={`${x.toFixed(0)},${y.toFixed(0)}`}
            cx={Number(x.toFixed(1))}
            cy={Number(y.toFixed(1))}
            r={r}
            fill={paint('glow')}
            opacity={0.7}
            className="motion-safe:animate-glow"
          />
        ))}

      {s.cubes && (
        <g key="cubes" className={drop(changed(k => k.cubes))}>
          <rect x="104" y="202" width="13" height="12" rx="2" className="fill-art-paper" />
          <rect x="126" y="202" width="13" height="12" rx="2" className="fill-art-paper" />
          <circle cx="110" cy="208" r="5" className="fill-art-ember" />
          <circle cx="132" cy="208" r="5" className="fill-art-ember" />
        </g>
      )}

      {s.pan && (
        <g key={`pan-${s.pan}`} className={drop(changed(k => k.pan))}>
          <PanTop pan={s.pan} fill={changed(k => k.pan)} />
        </g>
      )}

      {s.chim && s.chim !== 'ground' && s.chim !== 'groundLit' && (
        <g key={`chim-${s.chim}`} className={drop(changed(k => k.chim))}>
          {chim}
        </g>
      )}

      {s.grate && (
        <g key="grate" className={drop(changed(k => k.grate))}>
          <g strokeWidth={2} opacity={0.3} className="stroke-art-grate">
            {GRATE_BARS.map(([x, y1, y2]) => (
              <line key={x} x1={x} y1={y1.toFixed(1)} x2={x} y2={y2.toFixed(1)} />
            ))}
          </g>
          <circle cx={C} cy={C} r="72" fill="none" strokeWidth={3} opacity={0.5} className="stroke-art-grate" />
          <g strokeWidth={3} strokeDasharray="6 6" opacity={0.55} className="stroke-art-grate">
            <line x1="90" y1={(C - HINGE).toFixed(1)} x2="90" y2={(C + HINGE).toFixed(1)} />
            <line x1="330" y1={(C - HINGE).toFixed(1)} x2="330" y2={(C + HINGE).toFixed(1)} />
          </g>
        </g>
      )}

      {s.food && (
        <FoodSlide
          key={foodFamily(s)}
          food={s.food}
          from={prev?.food ?? null}
          offset={(from, to) => {
            const a = TOP_FOOD_AT[from];
            const b = TOP_FOOD_AT[to];
            return a && b ? [a[0] - b[0], a[1] - b[1]] : undefined;
          }}
          dropIn={changed(foodFamily)}
        >
          <FoodTop food={s.food} />
        </FoodSlide>
      )}

      {s.lid === 'on' && !s.noVentMark && (
        <g key={`vent-${vx},${vy}`} transform={`translate(${vx} ${vy})`}>
          <g className={drop(changed(k => k.lid + ventAt(k).join()))}>
            <circle
              r="25"
              strokeWidth={2.5}
              strokeDasharray="5 5"
              opacity={0.9}
              className="origin-center fill-stage-raised stroke-art-paper transform-fill motion-safe:animate-spin"
            />
            <path d="M-10-5h20M-10 5h20" strokeWidth={3} className="stroke-art-paper" />
          </g>
        </g>
      )}
    </g>
  );
}
