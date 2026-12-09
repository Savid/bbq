import type { JSX, ReactNode } from 'react';
import { isHot, snakeLook, type Food, type KettleState } from '@/lib/guide/kettle';
import {
  BOWL_PATH,
  BOWL_RX,
  BOWL_RY,
  CX,
  GROUND,
  LID_PATH,
  lidY,
  RIM,
  SIDE_FOOD_X,
  VENT_DX,
  type Paint,
} from './geometry';
import { BowlFittings, HangingLid, Lid, Undercarriage } from './Kettle';
import { CHAIN, Chimney, Chunk, Coal, THICK, THIN } from './paint';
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

/** The side cutaway of the kettle in `state`; `prev` is the step before, for motion. */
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
  const vx = s.vent === 'l' ? CX - VENT_DX : s.vent === 'c' ? CX : CX + VENT_DX;
  const ventY = s.vent === 'c' ? lidY(0) : lidY(VENT_DX) - 14;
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
      <path d={`M${CX} 40V${GROUND + 15}`} strokeWidth={THIN} strokeDasharray={CHAIN} className="stroke-art-ink-soft" />

      {(s.chim === 'ground' || s.chim === 'groundLit') && (
        <Layer key={`ground-${s.chim}`} changed={changed(k => k.chim)}>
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
        </Layer>
      )}

      <Undercarriage vents={s.vents} part="stand" />

      {/* The inside, filled so the axis stops at the shell. */}
      <path
        d={lidOn ? `${LID_PATH}A${BOWL_RX} ${BOWL_RY} 0 0 1 ${CX - BOWL_RX} ${RIM}Z` : `${BOWL_PATH}Z`}
        className="fill-surface"
      />

      {/* The charcoal grate. */}
      <path d="M163 336H477" strokeWidth={THICK} className="stroke-art-ink" />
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
          <path d="M138 280H502" strokeWidth={THICK} className="stroke-art-ink" />
          <path d="M222 275v10M418 275v10" strokeWidth={THIN} className="stroke-art-ink" />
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

      {/* The bowl, its fittings and the rim. */}
      <path d={BOWL_PATH} fill="none" strokeWidth={THICK} className="stroke-art-ink" />
      <Undercarriage vents={s.vents} part="catcher" />
      <BowlFittings />
      <path d={`M${CX - BOWL_RX - 2} ${RIM}H${CX + BOWL_RX + 2}`} strokeWidth={2.5} className="stroke-art-ink" />

      {lidOn ? (
        <g key="lid" className={changed(k => k.lid + k.vent) ? FADE : undefined}>
          <Lid state={s} />
        </g>
      ) : (
        <g key="hanging" className={changed(k => k.lid) ? FADE : undefined}>
          <HangingLid />
        </g>
      )}

      {/* Air in through the band, up through the coals, over the food and out the lid vent. */}
      {flow && (
        <path
          d={`M300 452C300 420 ${fireX} 400 ${fireX} 346C${fireX} 250 ${foodX} 200 ${vx} ${ventY + 8}`}
          fill="none"
          strokeWidth={s.lv === 'half' ? THIN : 1.4}
          strokeDasharray="6 4"
          markerEnd={paint('arrow')}
          className="stroke-art-ink"
        />
      )}
    </g>
  );
}
