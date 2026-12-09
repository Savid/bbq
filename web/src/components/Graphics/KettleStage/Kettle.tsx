import type { JSX } from 'react';
import type { KettleState } from '@/lib/guide/kettle';
import {
  BACK_LEG,
  BAND,
  bowlX,
  BUCKET_BOTTOM,
  CX,
  FRONT_LEG,
  GROUND,
  LID_PATH,
  legX,
  lidY,
  onLid,
  RACK_Y,
  RIM,
  THERMO_DX,
  tube,
  VENT_DX,
  WHEEL_R,
} from './geometry';
import { HIDDEN, THICK, THIN } from './paint';

const INK = 'stroke-art-ink';
const PART = 'fill-art-fill-strong stroke-art-ink';

/** The lid thermometer side-on: a stainless bezel on the dome, its stem through the lid. */
function Thermometer({ dx }: { dx: number }): JSX.Element {
  const p = onLid(dx);
  return (
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)})`}>
      <path d="M0 0V18" strokeWidth={THIN} strokeDasharray="3 2" className="stroke-art-ink-soft" />
      <path d="M-11 0L-9-6H9L11 0Z" strokeWidth={THIN} className={PART} />
      <path d="M-7-6V-8H7V-6" fill="none" strokeWidth={THIN} className={INK} />
    </g>
  );
}

/** The lid damper side-on: an aluminium plate on the dome with a tab that slides it open. */
function LidVent({ dx, setting }: { dx: number; setting: KettleState['lv'] }): JSX.Element {
  const p = onLid(dx);
  const tab = { open: -10, half: 0, closed: 10 }[setting];
  return (
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)})`}>
      <path d="M-14 1V7M0 1V7M14 1V7" strokeWidth={THIN} strokeDasharray="2 2" className="stroke-art-ink-soft" />
      <rect x="-19" y="-3" width="38" height="3" rx="1.5" strokeWidth={THIN} className={PART} />
      <rect x={tab - 3} y="-15" width="6" height="12" rx="1.5" strokeWidth={THIN} className={PART} />
    </g>
  );
}

/**
 * The lid: enamelled dome on a lip, the handle with its stainless bail and
 * heat shield, the thermometer beside the handle and the damper opposite.
 * Turned so the vent is left or right, the handle shows end-on; turned so
 * the vent is at the back, it shows broadside, the thermometer facing you.
 */
export function Lid({ state: s }: { state: KettleState }): JSX.Element {
  const top = lidY(0);
  const broadside = s.vent === 'c';
  const side = s.vent === 'l' ? -1 : 1;

  return (
    <g>
      <path d={LID_PATH} fill="none" strokeWidth={THICK} className={INK} />
      {broadside ? (
        <>
          <path
            d={`M276 78C268 96 268 112 ${CX - 48} ${lidY(48).toFixed(1)}M364 78C372 96 372 112 ${CX + 48} ${lidY(48).toFixed(1)}`}
            fill="none"
            strokeWidth={2}
            className={INK}
          />
          <rect
            x="282"
            y="104"
            width="76"
            height="6"
            rx="2"
            strokeWidth={THIN}
            className="fill-surface stroke-art-ink"
          />
          <rect x="272" y="62" width="96" height="17" rx="7" strokeWidth={THIN} className={PART} />
          <ellipse
            cx={CX}
            cy={lidY(VENT_DX)}
            rx="18"
            ry="4"
            fill="none"
            strokeWidth={THIN}
            strokeDasharray={HIDDEN}
            className="stroke-art-ink-soft"
          />
          <ellipse cx={CX} cy={lidY(THERMO_DX) + 2} rx="11" ry="6" strokeWidth={THIN} className={PART} />
          <ellipse
            cx={CX}
            cy={lidY(THERMO_DX) + 1}
            rx="7"
            ry="3.5"
            strokeWidth={THIN}
            className="fill-surface stroke-art-ink"
          />
        </>
      ) : (
        <>
          <path d={`M${CX - 3} 79V${top}M${CX + 3} 79V${top}`} strokeWidth={THIN} className={INK} />
          <rect
            x={CX - 20}
            y="104"
            width="40"
            height="6"
            rx="2"
            strokeWidth={THIN}
            className="fill-surface stroke-art-ink"
          />
          <rect x={CX - 13} y="62" width="26" height="17" rx="7" strokeWidth={THIN} className={PART} />
          <Thermometer dx={-side * THERMO_DX} />
          <LidVent dx={side * VENT_DX} setting={s.lv} />
        </>
      )}
    </g>
  );
}

/** The lid hung on the Tuck-Away hook at the back of the bowl, dome out. */
export function HangingLid(): JSX.Element {
  return (
    <g transform={`translate(556 262) rotate(95) translate(${190 - CX} ${-RIM})`}>
      <path d={`${LID_PATH}Z`} strokeWidth={THICK} className="fill-surface stroke-art-ink" />
      <path d={`M${CX - 3} 79V${lidY(0)}M${CX + 3} 79V${lidY(0)}`} strokeWidth={THIN} className={INK} />
      <rect
        x={CX - 20}
        y="104"
        width="40"
        height="6"
        rx="2"
        strokeWidth={THIN}
        className="fill-surface stroke-art-ink"
      />
      <rect x={CX - 13} y="62" width="26" height="17" rx="7" strokeWidth={THIN} className={PART} />
    </g>
  );
}

/** The bowl's fittings: the handle and tool hooks at the front, the Tuck-Away hook at the back. */
export function BowlFittings(): JSX.Element {
  const front = bowlX(268, -1);
  const back = bowlX(258, 1);
  return (
    <g>
      <path d={`M${front} 262H112M${front} 274H112`} strokeWidth={THIN} className={INK} />
      <rect x="86" y="258" width="26" height="21" rx="7" strokeWidth={THIN} className={PART} />
      <path d="M95 279V292a4 4 0 0 0 8 0" fill="none" strokeWidth={THIN} className={INK} />
      <path
        d={`M${back.toFixed(1)} 258H550C562 258 564 292 550 318S502 352 ${bowlX(350, 1).toFixed(1)} 350`}
        fill="none"
        strokeWidth={2}
        className={INK}
      />
      <circle cx={back} cy="258" r="4" strokeWidth={THIN} className={PART} />
    </g>
  );
}

const HOLES = [252, 272, 292, 312, 332, 352, 372, 392];

/**
 * Everything under the bowl, in two layers: the stand behind the bowl, and
 * the catcher drawn over the bowl's bottom, which the band wraps: the One-Touch vents in the bowl (hidden by the
 * band), the stainless vented band with the damper handle in its slot, the
 * enclosed ash bucket, three push-pin legs (the front one on the left, the
 * two wheeled ones overlapping on the right), the wire rack between them,
 * and the 20 cm wheels.
 */
export function Undercarriage({
  vents,
  part,
}: {
  vents: KettleState['vents'];
  part: 'stand' | 'catcher';
}): JSX.Element {
  const handle = { open: 270, smoke: 320, closed: 370 }[vents];
  const [fx0, fy0] = FRONT_LEG.top;
  const [fx1, fy1] = FRONT_LEG.foot;
  const [bx0, by0] = BACK_LEG.top;
  const [ax, ay] = BACK_LEG.axle;
  const rackFront = legX(FRONT_LEG, FRONT_LEG.foot, RACK_Y);
  const rackBack = legX(BACK_LEG, BACK_LEG.axle, RACK_Y);
  const { top, bottom, half } = BAND;

  if (part === 'catcher') {
    return (
      <g>
        <path
          d={`M${CX - half + 4} ${bottom}L${CX - half + 8} ${bottom + 30}Q${CX - half + 14} ${BUCKET_BOTTOM} ${CX} ${BUCKET_BOTTOM}Q${CX + half - 14} ${BUCKET_BOTTOM} ${CX + half - 8} ${bottom + 30}L${CX + half - 4} ${bottom}`}
          strokeWidth={THICK}
          className="fill-art-fill stroke-art-ink"
        />
        <path d={`M${CX - half + 10} ${bottom + 16}c-10 6-10 22 2 26`} fill="none" strokeWidth={THIN} className={INK} />
        <path
          d={`M${CX - half} ${top}H${CX + half}L${CX + half - 4} ${bottom}H${CX - half + 4}Z`}
          strokeWidth={THICK}
          className="fill-surface stroke-art-ink"
        />
        {HOLES.map(x => (
          <circle
            key={x}
            cx={x}
            cy={top + 11}
            r="4.5"
            strokeWidth={THIN}
            className="fill-art-fill-strong stroke-art-ink"
          />
        ))}
        <path d={`M${CX - 62} ${top + 36}H${CX + 62}`} strokeWidth={4} className="stroke-art-ink" />
        <path
          d={`M${handle - 6} ${top + 34}V${top + 54}a6 6 0 0 0 12 0V${top + 34}`}
          fill="none"
          strokeWidth={2}
          className={INK}
        />
        <path
          d={`M${CX - 24} ${RIM + 178}h48`}
          strokeWidth={3}
          strokeDasharray="8 4"
          strokeLinecap="butt"
          className="stroke-art-ink-soft"
        />
      </g>
    );
  }

  return (
    <g>
      <path d={tube(bx0, by0, ax, ay, 13)} strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
      <path d={tube(fx0, fy0, fx1, fy1 - 8, 13)} strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
      <rect x={fx1 - 10} y={fy1 - 9} width="20" height="9" rx="2" strokeWidth={THIN} className={PART} />

      <path d={`M${rackFront.toFixed(1)} ${RACK_Y}H${rackBack.toFixed(1)}`} strokeWidth={1.5} className={INK} />
      {[0.25, 0.5, 0.75].map(f => (
        <circle key={f} cx={rackFront + f * (rackBack - rackFront)} cy={RACK_Y} r="2" className="fill-art-ink" />
      ))}

      <rect x={fx0 - 7} y={fy0 - 4} width="14" height="14" rx="2" strokeWidth={THIN} className={PART} />

      <g transform={`translate(${ax} ${ay})`}>
        <circle r={WHEEL_R} strokeWidth={THICK} className="fill-art-fill-strong stroke-art-ink" />
        <circle r={WHEEL_R - 17} strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
        {[0, 60, 120, 180, 240, 300].map(a => (
          <path key={a} d={`M0 -16V${-(WHEEL_R - 19)}`} transform={`rotate(${a})`} strokeWidth={THIN} className={INK} />
        ))}
        <circle r="14" strokeWidth={THIN} className={PART} />
        <circle r="3" className="fill-art-ink" />
      </g>
      <path d={`M-40 ${GROUND}H740`} strokeWidth={THIN} className="stroke-art-ink-soft" />
    </g>
  );
}
