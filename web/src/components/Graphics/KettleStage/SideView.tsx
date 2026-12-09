import type { JSX, ReactNode } from 'react';
import { isHot, snakeLook, type Food, type KettleState } from '@/lib/guide/kettle';
import { SIDE_FOOD_X, type Paint } from './geometry';
import { Chimney, Coal, Chunk, Flames } from './paint';
import { FoodSlide } from './FoodSlide';

const DROP = 'motion-safe:animate-drop';

/** A group that drops in when its part of the state changed since the last step. */
function Layer({ changed, late, children }: { changed: boolean; late?: boolean; children: ReactNode }): JSX.Element {
  return <g className={changed ? (late ? 'motion-safe:animate-drop-late' : DROP) : undefined}>{children}</g>;
}

function Steak({ x }: { x: number }): JSX.Element {
  return (
    <g>
      <rect x={x - 45} y="259" width="90" height="21" rx="8" className="fill-art-crust" />
      <rect x={x - 39} y="265" width="78" height="9" rx="4" className="fill-art-meat" />
    </g>
  );
}

function Wings({ x }: { x: number }): JSX.Element {
  return (
    <g>
      {[-34, 0, 34].map((d, i) => (
        <ellipse
          key={d}
          cx={x + d}
          cy={268 + (i % 2) * 2}
          rx="17"
          ry="10"
          strokeWidth={2}
          className="fill-art-skin stroke-art-skin-line"
        />
      ))}
    </g>
  );
}

function FoodShape({ food }: { food: Food }): JSX.Element {
  switch (food) {
    case 'steakL':
    case 'steakR':
      return <Steak x={SIDE_FOOD_X[food]} />;
    case 'wingsL':
    case 'wingsR':
      return <Wings x={SIDE_FOOD_X[food]} />;
    case 'ribs':
      return (
        <g>
          <rect
            x="248"
            y="248"
            width="140"
            height="32"
            rx="12"
            strokeWidth={3}
            className="fill-art-crust stroke-art-cavity"
          />
          <rect
            x="384"
            y="256"
            width="22"
            height="9"
            rx="4.5"
            strokeWidth={1.5}
            className="fill-art-fat stroke-art-ash"
          />
          <rect
            x="384"
            y="268"
            width="22"
            height="9"
            rx="4.5"
            strokeWidth={1.5}
            className="fill-art-fat stroke-art-ash"
          />
        </g>
      );
    case 'chicken':
      return (
        <g strokeWidth={3} className="fill-art-skin stroke-art-skin-line">
          <ellipse cx="320" cy="252" rx="58" ry="28" />
          <ellipse cx="266" cy="268" rx="18" ry="9" strokeWidth={2} />
        </g>
      );
  }
}

const BASKET_COALS: [number, number][] = [
  [20, 324],
  [40, 324],
  [60, 324],
  [80, 324],
  [30, 307],
  [50, 307],
  [70, 307],
  [40, 292],
  [60, 292],
];

const BANK_COALS: [number, number][] = [
  [184, 324],
  [203, 324],
  [222, 324],
  [241, 324],
  [260, 324],
  [279, 324],
  [194, 306],
  [213, 306],
  [232, 306],
  [251, 306],
  [270, 306],
  [213, 290],
  [232, 290],
  [251, 290],
];

function Basket({ x0 }: { x0: number }): JSX.Element {
  return (
    <path
      d={`M${x0} 298H${x0 + 100}L${x0 + 90} 335H${x0 + 10}Z`}
      strokeWidth={3}
      className="fill-art-iron stroke-art-steel-lo"
    />
  );
}

/** The side cutaway (640 × 520) of the kettle in `state`; `prev` is the step before, for motion. */
export function SideView({
  state: s,
  prev,
  paint,
}: {
  state: KettleState;
  prev?: KettleState;
  paint: Paint;
}): JSX.Element {
  const changed = <T,>(pick: (k: KettleState) => T): boolean => !!prev && pick(prev) !== pick(s);
  const lidOn = s.lid === 'on';
  const hot = isHot(s);
  const look = s.lit ? 'hot' : 'unlit';
  const vx = s.vent === 'l' ? 230 : s.vent === 'c' ? 320 : 410;
  const tx = s.vent === 'l' ? 410 : 230;
  const rot = s.vent === 'l' ? -24 : s.vent === 'c' ? 0 : 24;
  const vy = s.vent === 'c' ? 82 : 95;
  const coalKey = (k: KettleState): string => (k.coals ? k.coals + (k.coals === 'snake' ? '' : String(k.lit)) : '');

  const glowing = hot || s.chim === 'onLit';
  const leftFire = s.coals === 'bank' || s.coals === 'b1' || s.chim === 'onLit';
  const cavity = glowing ? (leftFire ? paint('cavityL') : paint('cavityC')) : paint('cavityDark');

  let coals: ReactNode = null;
  let glows: [number, number][] = [];
  if (s.coals === 'bank') {
    coals = BANK_COALS.map(([x, y]) => <Coal key={`${x},${y}`} x={x} y={y} look={look} paint={paint} />);
    glows = [[232, 76]];
  }
  if (s.coals === 'b1' || s.coals === 'b2') {
    const basket = (x0: number): ReactNode => (
      <g key={x0}>
        <Basket x0={x0} />
        {BASKET_COALS.map(([x, y]) => (
          <Coal key={`${x},${y}`} x={x0 + x} y={y} look={look} paint={paint} />
        ))}
      </g>
    );
    coals = s.coals === 'b2' ? [basket(176), basket(364)] : basket(176);
    glows =
      s.coals === 'b2'
        ? [
            [226, 62],
            [414, 62],
          ]
        : [[226, 62]];
  }
  if (s.coals === 'snake') {
    // End-on: the head (left) has no top row; the tail (right) is two wide with one on top.
    const head = snakeLook(0.1, s.burn);
    const tail = snakeLook(0.98, s.burn);
    coals = (
      <>
        <Coal x={182} y={324} look={head} paint={paint} />
        <Coal x={202} y={324} look={head} paint={paint} />
        <Coal x={438} y={324} look={tail} paint={paint} />
        <Coal x={458} y={324} look={tail} paint={paint} />
        <Coal x={448} y={305} look={tail} paint={paint} />
        {s.chunks && <Chunk x={192} y={303} burnt={0.05 < s.burn - 0.1} />}
      </>
    );
    glows = head === 'hot' ? [[192, 34]] : tail === 'hot' ? [[448, 34]] : [];
  }

  const flow = lidOn && hot && s.vents !== 'closed';
  const fireX = s.coals === 'snake' ? (s.burn > 0.85 ? 448 : 192) : s.coals === 'bank' ? 232 : 226;
  const foodX = s.food ? SIDE_FOOD_X[s.food] : vx;
  const pourFresh = changed(k => k.chim) && s.chim === 'pour';

  return (
    <g>
      <rect x="-40" y="500" width="720" height="60" className="fill-art-ground" />

      {(s.chim === 'ground' || s.chim === 'groundLit') && (
        <Layer key={`ground-${s.chim}`} changed={changed(k => k.chim)}>
          <rect x="18" y="496" width="92" height="9" rx="2" className="fill-art-paver" />
          <g transform="translate(62 380)">
            <Chimney hot={s.chim === 'groundLit'} flames={s.chim === 'groundLit'} paint={paint} />
          </g>
        </Layer>
      )}

      {/* Legs, rack, ash catcher and wheels. */}
      <path
        d="M215 372L172 470M425 372L468 470M320 400V498"
        strokeWidth={9}
        strokeLinecap="round"
        className="stroke-art-steel-lo"
      />
      <path
        d="M178 458H462"
        strokeWidth={4}
        strokeDasharray="2 7"
        strokeLinecap="round"
        className="stroke-art-steel-line"
      />
      <rect x="268" y="428" width="104" height="44" rx="9" fill={paint('steel')} />
      <path d="M270 441H370" strokeWidth={2} className="stroke-art-steel-line" />
      <g strokeWidth={5} className="fill-art-iron stroke-art-steel-line">
        <circle cx="172" cy="480" r="18" />
        <circle cx="468" cy="480" r="18" />
      </g>

      {lidOn ? (
        <path d="M130 235A190 155 0 0 1 510 235A190 165 0 0 1 130 235Z" fill={cavity} />
      ) : (
        <path d="M130 235A190 165 0 0 0 510 235Z" fill={cavity} />
      )}

      {/* The charcoal grate. */}
      <path d="M169 335H471" strokeWidth={5} className="stroke-art-steel-line" />
      <path d="M190 335l6 6 6-6M430 335l6 6 6-6" strokeWidth={3} fill="none" className="stroke-art-steel-line" />

      {coals && (
        <Layer key={`coals-${coalKey(s)}`} changed={changed(coalKey) && !!s.coals}>
          {coals}
        </Layer>
      )}
      {hot &&
        glows.map(([x, r]) => (
          <ellipse
            key={x}
            cx={x}
            cy="306"
            rx={r}
            ry="34"
            fill={paint('glow')}
            opacity={0.7}
            className="motion-safe:animate-glow"
          />
        ))}

      {s.pan && (
        <Layer key={`pan-${s.pan}`} changed={changed(k => k.pan)}>
          <Pan pan={s.pan} fill={changed(k => k.pan)} />
        </Layer>
      )}

      {s.cubes && (
        <Layer key="cubes" changed={changed(k => k.cubes)}>
          <rect x="206" y="322" width="16" height="13" rx="2" className="fill-art-paper" />
          <rect x="232" y="322" width="16" height="13" rx="2" className="fill-art-paper" />
          <g transform="translate(227 322) scale(0.35)">
            <Flames paint={paint} />
          </g>
        </Layer>
      )}

      {(s.chim === 'on' || s.chim === 'onLit') && (
        <Layer key="chim-on" changed={changed(k => k.chim === 'on' || k.chim === 'onLit')}>
          <g transform="translate(228 219)">
            <Chimney hot={s.chim === 'onLit'} flames={s.chim === 'onLit'} paint={paint} />
          </g>
        </Layer>
      )}

      {s.chim === 'pour' && (
        <>
          <g transform="translate(262 240)">
            <g transform="rotate(-140)" className={pourFresh ? 'motion-safe:animate-pour' : undefined}>
              <Chimney hot flames={false} paint={paint} />
            </g>
          </g>
          <Layer key="poured" changed={pourFresh} late>
            <Coal x={248} y={258} r={9} look="hot" paint={paint} />
            <Coal x={238} y={272} r={9} look="hot" paint={paint} />
            <Coal x={229} y={286} r={9} look="hot" paint={paint} />
          </Layer>
        </>
      )}

      {!lidOn && hot && s.coals !== 'snake' && !s.food && <Sparks x={glows[0]?.[0] ?? 232} y={286} />}

      {s.grate && (
        <Layer key="grate" changed={changed(k => k.grate)}>
          <path d="M137 280H503" strokeWidth={5} className="stroke-art-grate" />
          <path d="M223 274v12M417 274v12" strokeWidth={3} className="stroke-art-grate" />
        </Layer>
      )}

      {s.food && (
        <FoodSlide
          key={s.food.slice(0, 4)}
          food={s.food}
          from={prev?.food ?? null}
          offset={(from, to) =>
            from.slice(0, 4) === to.slice(0, 4) ? [SIDE_FOOD_X[from] - SIDE_FOOD_X[to], 0] : undefined
          }
          dropIn={changed(k => k.food?.slice(0, 4))}
        >
          <FoodShape food={s.food} />
        </FoodSlide>
      )}

      {flow && (
        <path
          d={`M360 478C340 440 ${fireX} 395 ${fireX} 330C${fireX} 250 ${foodX} 205 ${vx} 112`}
          fill="none"
          strokeWidth={s.lv === 'half' ? 3.5 : 5}
          strokeDasharray="2 12"
          strokeLinecap="round"
          markerEnd={paint('arrow')}
          className="stroke-art-air motion-safe:animate-air"
        />
      )}

      {/* Bowl shell, bottom vent slots and the One-Touch handle. */}
      <path d="M130 235A190 165 0 0 0 510 235" fill="none" stroke={paint('enamel')} strokeWidth={16} />
      <path d="M292 397h56" strokeWidth={5} strokeDasharray="9 5" className="stroke-art-steel-lo" />
      <path
        d="M392 392l40 22"
        strokeWidth={8}
        strokeLinecap="round"
        transform={`rotate(${{ open: 0, smoke: 16, closed: 32 }[s.vents]} 392 392)`}
        className="stroke-art-steel-lo"
      />
      {/* Tuck-Away holder, bowl handle and the rim. */}
      <path
        d="M124 246l-12 6v20l12 4"
        fill="none"
        strokeWidth={5}
        strokeLinejoin="round"
        className="stroke-art-steel-lo"
      />
      <rect
        x="512"
        y="231"
        width="36"
        height="11"
        rx="5.5"
        strokeWidth={2}
        className="fill-art-iron stroke-art-steel-line"
      />
      <path d="M540 242v8" strokeWidth={3} strokeLinecap="round" className="stroke-art-steel-lo" />
      <path d="M120 235H520" strokeWidth={10} strokeLinecap="round" className="stroke-art-enamel-lo" />

      {lidOn && (
        <g key="lid" className={changed(k => k.lid) ? 'motion-safe:animate-lid' : undefined}>
          <path d="M130 230A190 155 0 0 1 510 230" fill="none" stroke={paint('enamel')} strokeWidth={16} />
          <path
            d="M154 176A182 148 0 0 1 262 86"
            fill="none"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.35}
            className="stroke-art-shine"
          />
          <path d="M290 76v-12M350 76v-12" strokeWidth={6} className="stroke-art-steel-lo" />
          <path d="M282 61h76" strokeWidth={14} strokeLinecap="round" className="stroke-art-wood" />
          <path d="M290 70h60" strokeWidth={3} className="stroke-art-steel-line" />
          <circle cx={tx} cy="95" r="14" strokeWidth={4} className="fill-art-paper stroke-art-steel-lo" />
          <path d={`M${tx} 95l7-8`} strokeWidth={2.5} className="stroke-art-needle" />
          <ellipse
            cx={vx}
            cy={vy}
            rx="22"
            ry="7"
            transform={`rotate(${rot} ${vx} ${vy})`}
            className="fill-art-steel-lo"
          />
          {flow && (
            <g
              fill="none"
              strokeWidth={8}
              strokeLinecap="round"
              opacity={s.chunks && s.burn < 0.5 ? 0.95 : 0.6}
              className="stroke-art-smoke"
            >
              <path d={`M${vx - 4} 80c-14-24 12-38 2-62s16-38 6-60`} className="motion-safe:animate-wisp" />
              <path d={`M${vx + 8} 78c12-22-10-38 0-60s-12-36 0-60`} className="motion-safe:animate-wisp-2" />
              <path d={`M${vx} 80c-9-20 9-31 2-50s10-32 4-50`} className="motion-safe:animate-wisp-3" />
            </g>
          )}
        </g>
      )}
    </g>
  );
}

function Pan({ pan, fill }: { pan: NonNullable<KettleState['pan']>; fill: boolean }): JSX.Element {
  const [cx, hw, wet] = pan === 'water' ? [320, 62, true] : pan === 'dripR' ? [408, 46, false] : [320, 40, false];
  return (
    <g>
      <path
        d={`M${cx - hw} 312H${cx + hw}L${cx + hw - 6} 335H${cx - hw + 6}Z`}
        strokeWidth={3}
        className={wet ? 'fill-art-paper stroke-art-tray-line' : 'fill-art-tray stroke-art-tray-line'}
      />
      {wet ? (
        <rect
          x={cx - hw + 6}
          y="318"
          width={2 * hw - 12}
          height="14"
          rx="3"
          className={fill ? 'origin-bottom fill-art-water transform-fill motion-safe:animate-fill' : 'fill-art-water'}
        />
      ) : (
        <path d={`M${cx - hw + 8} 330h${2 * hw - 16}`} strokeWidth={3} opacity={0.6} className="stroke-art-wood" />
      )}
    </g>
  );
}

const SPARK_CLASSES = [
  'motion-safe:animate-spark',
  'motion-safe:animate-spark-2',
  'motion-safe:animate-spark-3',
  'motion-safe:animate-spark-4',
] as const;

function Sparks({ x, y }: { x: number; y: number }): JSX.Element {
  return (
    <g className="motion-reduce:hidden">
      {SPARK_CLASSES.map((cls, i) => (
        <circle key={cls} cx={x + (i - 1.5) * 18} cy={y} r="2.6" opacity={0} className={`fill-art-flame-tip ${cls}`} />
      ))}
    </g>
  );
}
