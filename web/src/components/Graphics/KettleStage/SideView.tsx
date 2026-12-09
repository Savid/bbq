import type { JSX, ReactNode } from 'react';
import { isHot, snakeLook, type Food, type KettleState } from '@/lib/guide/kettle';
import { SIDE_FOOD_X, type Paint } from './geometry';
import { CHAIN, Chimney, Chunk, Coal, HIDDEN, THICK, THIN } from './paint';
import { FoodSlide } from './FoodSlide';

const FADE = 'motion-safe:animate-fade-in';

/** A group that fades in when its part of the state changed since the last step. */
function Layer({ changed, children }: { changed: boolean; children: ReactNode }): JSX.Element {
  return <g className={changed ? FADE : undefined}>{children}</g>;
}

const FOOD = `fill-art-food stroke-art-ink`;

function FoodShape({ food }: { food: Food }): JSX.Element {
  const x = SIDE_FOOD_X[food];
  switch (food) {
    case 'steakL':
    case 'steakR':
      return <rect x={x - 45} y="259" width="90" height="20" rx="6" strokeWidth={THICK} className={FOOD} />;
    case 'wingsL':
    case 'wingsR':
      return (
        <g strokeWidth={THICK} className={FOOD}>
          {[-34, 0, 34].map((d, i) => (
            <ellipse key={d} cx={x + d} cy={268 + (i % 2) * 2} rx="16" ry="9" />
          ))}
        </g>
      );
    case 'ribs':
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
    case 'chicken':
      return (
        <g strokeWidth={THICK} className={FOOD}>
          <ellipse cx="320" cy="252" rx="56" ry="27" />
          <ellipse cx="268" cy="268" rx="17" ry="8" />
        </g>
      );
  }
}

const BASKET_COALS: [number, number][] = [
  [20, 325],
  [40, 325],
  [60, 325],
  [80, 325],
  [30, 308],
  [50, 308],
  [70, 308],
  [40, 291],
  [60, 291],
];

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
  const [cx, hw, wet] = pan === 'water' ? [320, 62, true] : pan === 'dripR' ? [408, 46, false] : [320, 40, false];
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
  const vy = s.vent === 'c' ? 80 : 93;
  const coalKey = (k: KettleState): string => (k.coals ? k.coals + (k.coals === 'snake' ? '' : String(k.lit)) : '');

  let coals: ReactNode = null;
  if (s.coals === 'bank') {
    coals = BANK_COALS.map(([x, y]) => <Coal key={`${x},${y}`} x={x} y={y} look={look} />);
  }
  if (s.coals === 'b1' || s.coals === 'b2') {
    const basket = (x0: number): ReactNode => (
      <g key={x0}>
        <Basket x0={x0} />
        {BASKET_COALS.map(([x, y]) => (
          <Coal key={`${x},${y}`} x={x0 + x} y={y} look={look} />
        ))}
      </g>
    );
    coals = s.coals === 'b2' ? [basket(176), basket(364)] : basket(176);
  }
  if (s.coals === 'snake') {
    // End-on: the head (left) has no top row; the tail (right) is two wide with one on top.
    const head = snakeLook(0.1, s.burn);
    const tail = snakeLook(0.98, s.burn);
    coals = (
      <>
        <Coal x={182} y={325} look={head} />
        <Coal x={202} y={325} look={head} />
        <Coal x={438} y={325} look={tail} />
        <Coal x={458} y={325} look={tail} />
        <Coal x={448} y={308} look={tail} />
        {s.chunks && <Chunk x={192} y={304} burnt={0.05 < s.burn - 0.1} />}
      </>
    );
  }

  const flow = lidOn && hot && s.vents !== 'closed';
  const fireX = s.coals === 'snake' ? (s.burn > 0.85 ? 448 : 192) : s.coals === 'bank' ? 232 : 226;
  const foodX = s.food ? SIDE_FOOD_X[s.food] : vx;

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Ground, the centre axis and the 57 cm dimension. */}
      <path d="M0 499H640" strokeWidth={THIN} className="stroke-art-ink-soft" />
      <path d="M320 34V506" strokeWidth={THIN} strokeDasharray={CHAIN} className="stroke-art-ink-soft" />
      <g strokeWidth={THIN} className="stroke-art-ink-soft">
        <path d="M130 228V14M510 228V14" />
        <path d="M132 22H272" markerStart={paint('arrow')} className="stroke-art-ink" />
        <path d="M368 22H508" markerEnd={paint('arrow')} className="stroke-art-ink" />
      </g>
      <text x="320" y="22" textAnchor="middle" dominantBaseline="middle" className="fill-muted font-mono text-title">
        Ø 57 cm
      </text>

      {(s.chim === 'ground' || s.chim === 'groundLit') && (
        <Layer key={`ground-${s.chim}`} changed={changed(k => k.chim)}>
          <rect
            x="18"
            y="491"
            width="92"
            height="8"
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
          <g transform="translate(62 375)">
            <Chimney hot={s.chim === 'groundLit'} />
          </g>
        </Layer>
      )}

      {/* Legs, rack, ash catcher and wheels. */}
      <path d="M215 372L172 466M425 372L468 466M320 400V496" strokeWidth={THICK} className="stroke-art-ink" />
      <path d="M180 456H460" strokeWidth={THIN} strokeDasharray={HIDDEN} className="stroke-art-ink-soft" />
      <rect
        x="270"
        y="428"
        width="100"
        height="42"
        rx="6"
        strokeWidth={THICK}
        className="fill-art-fill stroke-art-ink"
      />
      <g strokeWidth={THICK} className="fill-art-fill-strong stroke-art-ink">
        <circle cx="172" cy="482" r="16" />
        <circle cx="468" cy="482" r="16" />
      </g>
      <g className="fill-art-ink">
        <circle cx="172" cy="482" r="2.5" />
        <circle cx="468" cy="482" r="2.5" />
      </g>

      {/* The inside, filled so the axis stops at the shell. */}
      {lidOn ? (
        <path d="M130 235A190 155 0 0 1 510 235A190 165 0 0 1 130 235Z" className="fill-surface" />
      ) : (
        <path d="M130 235A190 165 0 0 0 510 235Z" className="fill-surface" />
      )}

      {/* The charcoal grate. */}
      <path d="M169 336H471" strokeWidth={THICK} className="stroke-art-ink" />
      <path d="M190 336l6 6 6-6M430 336l6 6 6-6" strokeWidth={THIN} fill="none" className="stroke-art-ink" />

      {coals && (
        <Layer key={`coals-${coalKey(s)}`} changed={changed(coalKey) && !!s.coals}>
          {coals}
        </Layer>
      )}

      {s.pan && (
        <Layer key={`pan-${s.pan}`} changed={changed(k => k.pan)}>
          <Pan pan={s.pan} />
        </Layer>
      )}

      {s.cubes && (
        <Layer key="cubes" changed={changed(k => k.cubes)}>
          <rect
            x="206"
            y="323"
            width="16"
            height="12"
            rx="1"
            strokeWidth={THIN}
            className="fill-art-hot stroke-art-ink"
          />
          <rect
            x="232"
            y="323"
            width="16"
            height="12"
            rx="1"
            strokeWidth={THIN}
            className="fill-art-hot stroke-art-ink"
          />
        </Layer>
      )}

      {(s.chim === 'on' || s.chim === 'onLit') && (
        <Layer key="chim-on" changed={changed(k => k.chim === 'on' || k.chim === 'onLit')}>
          <g transform="translate(228 219)">
            <Chimney hot={s.chim === 'onLit'} />
          </g>
        </Layer>
      )}

      {s.chim === 'pour' && (
        <Layer key="pour" changed={changed(k => k.chim)}>
          <g transform="translate(262 240) rotate(-140)">
            <Chimney hot />
          </g>
          <path
            d="M262 250C254 262 240 274 232 290"
            fill="none"
            strokeWidth={THIN}
            markerEnd={paint('arrow')}
            className="stroke-art-ink"
          />
        </Layer>
      )}

      {s.grate && (
        <Layer key="grate" changed={changed(k => k.grate)}>
          <path d="M137 280H503" strokeWidth={THICK} className="stroke-art-ink" />
          <path d="M223 275v10M417 275v10" strokeWidth={THIN} className="stroke-art-ink" />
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
          fadeIn={changed(k => k.food?.slice(0, 4))}
        >
          <FoodShape food={s.food} />
        </FoodSlide>
      )}

      {/* Air in at the bottom vents, through the coals, over the food and out the lid vent. */}
      {flow && (
        <path
          d={`M336 470C336 440 ${fireX} 400 ${fireX} 346C${fireX} 250 ${foodX} 210 ${vx} 112`}
          fill="none"
          strokeWidth={s.lv === 'half' ? THIN : 1.4}
          strokeDasharray="6 4"
          markerEnd={paint('arrow')}
          className="stroke-art-ink"
        />
      )}

      {/* The bowl, its bottom vents and the One-Touch handle. */}
      <path d="M130 235A190 165 0 0 0 510 235" fill="none" strokeWidth={THICK} className="stroke-art-ink" />
      <path d="M296 398h48" strokeWidth={3} strokeDasharray="8 4" strokeLinecap="butt" className="stroke-art-ink" />
      <path
        d="M392 392l38 21"
        strokeWidth={3}
        transform={`rotate(${{ open: 0, smoke: 16, closed: 32 }[s.vents]} 392 392)`}
        className="stroke-art-ink"
      />
      {/* Tuck-Away holder, bowl handle and the rim. */}
      <path d="M124 246l-12 6v20l12 4" fill="none" strokeWidth={THIN} className="stroke-art-ink" />
      <rect
        x="512"
        y="231"
        width="36"
        height="10"
        rx="3"
        strokeWidth={THIN}
        className="fill-art-fill-strong stroke-art-ink"
      />
      <path d="M540 241v8" strokeWidth={THIN} className="stroke-art-ink" />
      <path d="M122 235H518" strokeWidth={2.5} className="stroke-art-ink" />

      {lidOn && (
        <g key="lid" className={changed(k => k.lid) ? FADE : undefined}>
          <path d="M130 230A190 155 0 0 1 510 230" fill="none" strokeWidth={THICK} className="stroke-art-ink" />
          <path d="M292 75v-11M348 75v-11" strokeWidth={THIN} className="stroke-art-ink" />
          <rect
            x="280"
            y="55"
            width="80"
            height="10"
            rx="3"
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
          <circle cx={tx} cy="95" r="12" strokeWidth={THIN} className="fill-surface stroke-art-ink" />
          <path d={`M${tx} 95l6-7`} strokeWidth={THIN} className="stroke-art-ink" />
          <ellipse
            cx={vx}
            cy={vy}
            rx="20"
            ry="6"
            strokeWidth={THIN}
            transform={`rotate(${rot} ${vx} ${vy})`}
            className="fill-art-fill-strong stroke-art-ink"
          />
        </g>
      )}
    </g>
  );
}
