import type { JSX } from 'react';
import clsx from 'clsx';
import type { QuestionArt as Art } from '@/lib/guide/cooks';
import { FUEL_KEYS, FUELS } from '@/lib/guide/fuel';
import { WHOLE_LEG_KG } from '@/lib/guide/ham';
import { useSpring } from '@/pages/cook/hooks/useSpring';

/*
 * The small drawings beside a docket question, each 64 × 24 and drawn like the
 * kettle: ink outlines over art fills. Each is a function of `t`, which runs
 * from the question's first answer (0) to its second (1) and springs between
 * them when the answer changes, so the parts move rather than swap.
 */

const ink = { strokeWidth: 1.1, vectorEffect: 'non-scaling-stroke' } as const;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** How far through the stretch of the move from `a` to `b` it is, 0 to 1: for a part that fades on its own cue. */
const cue = (t: number, a: number, b: number): number => Math.min(1, Math.max(0, (t - a) / (b - a)));
const n = (v: number): string => v.toFixed(2);
/** Scale about a point, as an SVG transform. */
const scaleAbout = (x: number, y: number, sx: number, sy = sx): string =>
  `translate(${n(x)} ${n(y)}) scale(${n(sx)} ${n(sy)}) translate(${n(-x)} ${n(-y)})`;

/** Meat seen from above, as raw as it goes on. */
function Meat({ x, y, w, h }: { x: number; y: number; w: number; h: number }): JSX.Element {
  return <rect x={x} y={y} width={w} height={h} rx={2.6} {...ink} className="fill-doneness-rare stroke-art-ink" />;
}

/**
 * One rib bone from above, at the meat's bottom edge: dashed where it runs
 * under the meat (a hidden line), solid where it sticks out.
 */
function Bone({ under }: { under: number }): JSX.Element {
  return (
    <>
      <path d={`M0 ${-under + 1.5}V0`} strokeDasharray="1.6 1.4" {...ink} className="stroke-art-fill" />
      <path d="M-2.2 -.6V5.4a2.2 2.2 0 0 0 4.4 0V-.6" {...ink} className="fill-art-fill stroke-art-ink" />
    </>
  );
}

const PLATE_BONES = [14, 32, 50, 50];
const CHUCK_BONES = [11, 25, 39, 53];

/** Plate ribs: three long bones in a deep rack. Chuck: four shorter ones, closer together. */
function Rack({ t }: { t: number }): JSX.Element {
  const depth = lerp(1, 0.72, t);
  return (
    <>
      <g transform={scaleAbout(32, 2, 1, depth)}>
        <Meat x={4} y={2} w={56} h={14} />
      </g>
      {CHUCK_BONES.map((chuck, i) => (
        <g
          key={chuck}
          opacity={i === 3 ? n(cue(t, 0.2, 0.8)) : undefined}
          transform={`translate(${n(lerp(PLATE_BONES[i] ?? chuck, chuck, t))} ${n(2 + 14 * depth)}) scale(${n(lerp(1, 0.85, t))} ${n(depth)})`}
        >
          <Bone under={14} />
        </g>
      ))}
    </>
  );
}

/** The rack in one piece, or cut between the bones into single ribs, pulled apart. */
function Cut({ t }: { t: number }): JSX.Element {
  const apart = cue(t, 0, 0.5);
  return (
    <>
      <g opacity={n(1 - apart)}>
        <Meat x={4} y={2} w={56} h={14} />
      </g>
      {[14, 32, 50].map((x, i) => (
        <g key={x} transform={`translate(${n((i - 1) * 4 * t)} 0)`}>
          <g opacity={n(apart)}>
            <Meat x={x - 8.5} y={2} w={17} h={14} />
          </g>
          <g transform={`translate(${x} 16)`}>
            <Bone under={14} />
          </g>
        </g>
      ))}
      <path
        d="M21 0v18M43 0v18"
        strokeDasharray="1.5 1.5"
        opacity={n(cue(t, 0.5, 1))}
        {...ink}
        className="stroke-art-ink-soft"
      />
    </>
  );
}

const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4)
  .map(a => `M${n(Math.cos(a) * 5.4)} ${n(Math.sin(a) * 5.4)}L${n(Math.cos(a) * 7.4)} ${n(Math.sin(a) * 7.4)}`)
  .join('');
const STARS = [
  { x: 40, y: 5 },
  { x: 49, y: 9 },
  { x: 57, y: 4 },
];

/** The night before: the moon on the left, stars out. On the day: the sun swings over to the right. */
function Season({ t }: { t: number }): JSX.Element {
  const day = cue(t, 0.3, 0.7);
  return (
    <>
      {STARS.map(({ x, y }, i) => {
        const out = 1 - cue(t, i * 0.1, 0.4 + i * 0.1);
        return (
          <path
            key={x}
            d={`M${x} ${y - 1.4}v2.8M${x - 1.4} ${y}h2.8`}
            opacity={n(out)}
            transform={scaleAbout(x, y, out)}
            {...ink}
            className="stroke-art-ink-soft"
          />
        );
      })}
      <g transform={`rotate(${n(lerp(-40, 40, t))} 32 34) translate(32 6)`}>
        <path
          d="M2-5.4A5.6 5.6 0 1 0 2 5.4 4.4 4.4 0 0 1 2-5.4z"
          opacity={n(1 - day)}
          {...ink}
          className="fill-art-fill-strong stroke-art-ink"
        />
        <g opacity={n(day)} transform={`rotate(${n(lerp(-90, 0, t))})`}>
          <circle r={3.8} {...ink} className="fill-art-hot stroke-art-ink" />
          <path d={RAYS} {...ink} className="stroke-art-hot" />
        </g>
      </g>
      <path d="M4 20.5h56" {...ink} className="stroke-art-ink" />
    </>
  );
}

const SPECKS = [9.5, 14, 19, 23.5, 28.5, 33, 38, 42.5, 47.5, 52.5];

/** Salt (square, light) or pepper (round, dark), alternating along a top. */
function Speck({ pepper }: { pepper: boolean }): JSX.Element {
  return pepper ? (
    <circle r={0.8} className="fill-art-ink" />
  ) : (
    <rect x={-0.8} y={-0.8} width={1.6} height={1.6} strokeWidth={0.5} className="fill-art-fill stroke-art-ink-soft" />
  );
}

/** The rub on a rib's top; with mustard, a yellow coat draws on under it first and the rub rides up on it. */
function Mustard({ t }: { t: number }): JSX.Element {
  return (
    <>
      <rect x={6} y={12} width={52} height={9} rx={2.5} {...ink} className="fill-doneness-rare stroke-art-ink" />
      <path d="M8.5 14.4h47" {...ink} className="stroke-art-fill" />
      <path
        d="M7 11h50"
        pathLength={1}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeDasharray="1 2"
        strokeDashoffset={n(1 - cue(t, 0, 0.7))}
        className="stroke-art-mustard"
      />
      {SPECKS.map((x, i) => (
        <g key={x} transform={`translate(${x} ${n(lerp(10.2, 8.4, cue(t, 0.3 + i * 0.03, 0.75 + i * 0.03)))})`}>
          <Speck pepper={i % 2 === 1} />
        </g>
      ))}
    </>
  );
}

/** 80 °C to 180 °C across the dial's half turn, in degrees from straight up. */
const dial = (celsius: number): number => -90 + (celsius - 80) * 1.8;
const arcPoint = (deg: number, r: number): string => {
  const a = (deg * Math.PI) / 180;
  return `${n(32 + r * Math.sin(a))} ${n(22 - r * Math.cos(a))}`;
};
const arc = (from: number, to: number, r: number): string =>
  `M${arcPoint(dial(from), r)}A${r} ${r} 0 0 1 ${arcPoint(dial(to), r)}`;
const DIAL_TICKS = Array.from({ length: 11 }, (_, i) => 80 + i * 10)
  .map(c => `M${arcPoint(dial(c), c % 50 === 0 ? 14.6 : 16.2)}L${arcPoint(dial(c), 18)}`)
  .join('');

/** The lid thermometer: the band to hold lit up, the needle swinging into it, and a bigger flame when hot. */
function Heat({ t }: { t: number }): JSX.Element {
  const hot = cue(t, 0.2, 0.8);
  return (
    <>
      <path d={arc(80, 180, 18)} {...ink} className="fill-none stroke-art-ink" />
      <path d={DIAL_TICKS} {...ink} className="stroke-art-ink-soft" />
      <path d={arc(110, 150, 15.4)} strokeWidth={2.6} className="fill-none stroke-art-fill-strong" />
      <path d={arc(110, 135, 15.4)} strokeWidth={2.6} opacity={n(1 - hot)} className="fill-none stroke-art-hot" />
      <path d={arc(135, 150, 15.4)} strokeWidth={2.6} opacity={n(hot)} className="fill-none stroke-art-hot" />
      <path
        d="M32 22V8.5"
        transform={`rotate(${n(dial(lerp(122.5, 142.5, t)))} 32 22)`}
        strokeWidth={1.4}
        strokeLinecap="round"
        className="stroke-art-ink"
      />
      <circle cx={32} cy={22} r={1.9} className="fill-art-ink" />
      <path
        d="M56 10c2.6 2.6 4 5 4 7.5a4 4 0 0 1-8 0c0-1.4.7-2.6 2-3.4 0 1.3.6 2 1.4 2 0-2.1 0-3.6.6-6.1z"
        transform={scaleAbout(56, 22, lerp(0.6, 1, t))}
        {...ink}
        className="fill-art-fill stroke-art-hot"
      />
    </>
  );
}

/** The rack in butcher paper, its two ends folded in over the bark; unwrapped, the bark steams. */
function Wrap({ t }: { t: number }): JSX.Element {
  const steam = cue(t, 0.5, 1);
  return (
    <>
      <rect x={12} y={10} width={40} height={10} rx={3} {...ink} className="fill-doneness-crust stroke-art-ink" />
      <path
        d="M22 8c-1.4-1.2 1.4-2.3 0-3.5s1.4-2.3 0-3.5M32 8c-1.4-1.2 1.4-2.3 0-3.5s1.4-2.3 0-3.5M42 8c-1.4-1.2 1.4-2.3 0-3.5s1.4-2.3 0-3.5"
        opacity={n(steam)}
        transform={`translate(0 ${n(3 * (1 - steam))})`}
        {...ink}
        className="fill-none stroke-art-ink-soft"
      />
      <g opacity={n(1 - cue(t, 0.6, 1))} transform={scaleAbout(8, 14, Math.max(1 - cue(t, 0, 0.8), 0), 1)}>
        <path d="M8 6h25v16H8z" {...ink} className="fill-art-food stroke-art-ink-soft" />
        <path d="M8 6l9 8-9 8" {...ink} className="fill-none stroke-art-ink-soft" />
      </g>
      <g opacity={n(1 - cue(t, 0.4, 0.8))} transform={scaleAbout(56, 14, Math.max(1 - cue(t, 0, 0.6), 0), 1)}>
        <path d="M31 6h25v16H31z" {...ink} className="fill-art-food stroke-art-ink-soft" />
        <path d="M56 6l-9 8 9 8M31 14h16" {...ink} className="fill-none stroke-art-ink-soft" />
      </g>
    </>
  );
}

/** 60 °C to 85 °C along the probe's scale. */
const probeX = (celsius: number): number => 11 + (celsius - 60) * 1.84;

/**
 * A thermometer filling to the take-off temperature, with the target marked
 * over it: tender, `from`–`to` °C (wings 77–80, the rest of the dark meat
 * 80–85), or just done at 75 °C.
 */
function Probe({ t, from = 77, to = 80 }: { t: number; from?: number; to?: number }): JSX.Element {
  const lo = lerp(from, 75, t);
  const hi = lerp(to, 75, t);
  return (
    <>
      <rect x={10} y={11} width={50} height={4} rx={2} {...ink} className="fill-art-fill stroke-art-ink" />
      <rect x={8} y={12} width={n(probeX((lo + hi) / 2) - 8)} height={2} className="fill-art-hot" />
      <circle cx={8} cy={13} r={3.6} {...ink} className="fill-art-hot stroke-art-ink" />
      <path
        d={[60, 65, 70, 75, 80, 85].map(c => `M${n(probeX(c))} 17v${c % 10 === 0 ? 3 : 2}`).join('')}
        {...ink}
        className="stroke-art-ink-soft"
      />
      <path
        d={`M${n(probeX(lo) - 0.4)} 9.5V6.5H${n(probeX(hi) + 0.4)}v3`}
        {...ink}
        className="fill-none stroke-target"
      />
    </>
  );
}

/** A roast chicken on the kitchen scale, sized to the bird; the scale's needle reads its weight. */
function Bird({ t }: { t: number }): JSX.Element {
  return (
    <>
      <g transform={scaleAbout(30, 19, lerp(0.8, 1, t))}>
        <path
          d="M17 18.5c-1-6 4-11 12-11s15 3.6 15 8.4c0 1.8-1 2.6-3 2.6H19.5c-1.4 0-2.4-.1-2.5 0z"
          {...ink}
          className="fill-art-food stroke-art-ink"
        />
        <path d="M37 11c2-2.6 6-3.6 7.6-1.8s-1.4 4.2-4.6 4.2" {...ink} className="fill-art-food stroke-art-ink" />
        <path d="M44 8.6l2.4-2.2" strokeWidth={1.4} strokeLinecap="round" className="stroke-art-ink" />
        <path d="M22 12.5c3-1.6 7-2 10-1.2" {...ink} className="fill-none stroke-art-ink-soft" />
      </g>
      <path d="M12 19h40" strokeWidth={1.4} strokeLinecap="round" className="stroke-art-ink" />
      <path d="M16 19.5l-2 4h36l-2-4" {...ink} className="fill-art-fill-strong stroke-art-ink" />
      <path
        d="M32 23.5v-2.8"
        transform={`rotate(${n(lerp(-20, 40, t))} 32 23.5)`}
        strokeWidth={1}
        strokeLinecap="round"
        className="stroke-art-ink"
      />
    </>
  );
}

/**
 * A drumstick and what's in its marinade: no sugar, a lemon wedge beside it;
 * sweet, honey drips off a dipper and the glaze darkens it.
 */
function Sugar({ t }: { t: number }): JSX.Element {
  const sweet = cue(t, 0.2, 0.8);
  return (
    <>
      <g transform="translate(26 15)">
        <path d={DRUMSTICK} {...ink} className="fill-art-food stroke-art-ink" />
        <path d={DRUMSTICK} opacity={n(0.3 + 0.45 * sweet)} className="fill-art-wood" />
        <path d={DRUMSTICK} {...ink} className="fill-none stroke-art-ink" />
      </g>
      <g opacity={n(1 - sweet)} transform={`translate(${n(lerp(52, 60, sweet))} 15)`}>
        <path d="M-6 0a6 6 0 0 0 12 0z" {...ink} className="fill-art-corn stroke-art-ink" />
        <path d="M0 0v4.6M0 0l-3.4 3.2M0 0l3.4 3.2" {...ink} className="stroke-art-ink-soft" />
      </g>
      <g opacity={n(sweet)} transform={`translate(0 ${n(lerp(-4, 0, sweet))})`}>
        <path d="M46 2.5l8-2" strokeWidth={1.2} strokeLinecap="round" className="stroke-art-ink" />
        <rect x={52} y={-1.5} width={6} height={5} rx={1.6} {...ink} className="fill-art-mustard stroke-art-ink" />
        <path
          d="M55 3.5v4.4"
          strokeWidth={1.4}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={n(1 - sweet)}
          className="stroke-art-mustard"
        />
        <circle cx={55} cy={n(lerp(4, 9.6, sweet))} r={1.2} className="fill-art-mustard" />
      </g>
    </>
  );
}

/** A steak in its dish: plain, salted on top; marinated, the marinade rises round it. */
function Marinade({ t }: { t: number }): JSX.Element {
  const salt = 1 - cue(t, 0, 0.4);
  return (
    <>
      <rect x={14} y={12} width={36} height={7} rx={2.2} {...ink} className="fill-doneness-rare stroke-art-ink" />
      {SPECKS.slice(2, 8).map((x, i) => (
        <g key={x} opacity={n(salt)} transform={`translate(${x} ${n(lerp(10.6, 8, 1 - salt))})`}>
          <Speck pepper={i % 2 === 1} />
        </g>
      ))}
      <rect
        x={8}
        y={11.5}
        width={48}
        height={10}
        opacity={0.6}
        transform={scaleAbout(32, 21.5, 1, Math.max(t, 0))}
        className="fill-art-wood"
      />
      <path d="M5 10l3.5 12h47L59 10" {...ink} className="fill-none stroke-art-ink" />
    </>
  );
}

/** The hot side and the cool side: the steak starts on one and the arrow says where it goes next. */
function Sear({ t }: { t: number }): JSX.Element {
  return (
    <>
      <path d="M4 18.5h56" {...ink} className="stroke-art-ink" />
      <path d="M32 15v8" strokeDasharray="1.5 1.5" {...ink} className="stroke-art-ink-soft" />
      {[8, 12.5, 17, 21.5, 26].map(x => (
        <circle key={x} cx={x} cy={21.4} r={1.7} {...ink} className="fill-art-hot stroke-art-ink" />
      ))}
      <rect
        x={n(lerp(11, 39, t))}
        y={13.5}
        width={14}
        height={4.5}
        rx={1.6}
        {...ink}
        className="fill-doneness-crust stroke-art-ink"
      />
      <g transform={scaleAbout(32, 0, lerp(1, -1, t), 1)}>
        <path d="M18 10C23 3 41 3 46 10" {...ink} className="fill-none stroke-art-ink" />
        <path d="M42.8 9.6 46 10l.4-3.2" {...ink} className="fill-none stroke-art-ink" />
      </g>
    </>
  );
}

const DIAL_12 = (cx: number, cy: number): string =>
  Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)
    .map(
      a =>
        `M${n(cx + Math.sin(a) * 7.4)} ${n(cy - Math.cos(a) * 7.4)}L${n(cx + Math.sin(a) * 9)} ${n(cy - Math.cos(a) * 9)}`
    )
    .join('');
const STOPWATCH_TICKS = DIAL_12(32, 13.5);
const CLOCK_TICKS = DIAL_12(12, 12);

/** Each fuel's minutes in the chimney, in the order the docket offers them. */
const WAITS = FUEL_KEYS.map(key => FUELS[key].wait);

/** A stopwatch swept round to how long the picked fuel takes to light: `t` is its place among the fuels. */
function Beads({ t }: { t: number }): JSX.Element {
  const i = Math.min(Math.max(Math.floor(t), 0), WAITS.length - 2);
  const share = lerp(WAITS[i] ?? 30, WAITS[i + 1] ?? 30, t - i) / 60;
  return (
    <>
      <circle
        cx={32}
        cy={13.5}
        r={3.6}
        pathLength={1}
        strokeWidth={7.2}
        strokeDasharray="1 1"
        strokeDashoffset={n(1 - share)}
        transform="rotate(-90 32 13.5)"
        className="fill-none stroke-art-hot"
      />
      <circle cx={32} cy={13.5} r={9} {...ink} className="fill-none stroke-art-ink" />
      <path d={STOPWATCH_TICKS} {...ink} className="stroke-art-ink-soft" />
      <path d="M30 2h4M32 2v2.5M39.5 5.5l1.4-1.4" strokeWidth={1.2} strokeLinecap="round" className="stroke-art-ink" />
      <path
        d="M32 13.5V6.4"
        transform={`rotate(${n(share * 360)} 32 13.5)`}
        strokeWidth={1.3}
        strokeLinecap="round"
        className="stroke-art-ink"
      />
      <circle cx={32} cy={13.5} r={1.3} className="fill-art-ink" />
    </>
  );
}

/** A cob from the side, stalk on the left, `x0` to `x1`, with two rows of kernels. */
function Cob({ x0, x1, y }: { x0: number; x1: number; y: number }): JSX.Element {
  return (
    <>
      <path
        d={`M${x0} ${y - 3.5}Q${x0} ${y - 5} ${x0 + 2} ${y - 5}H${x1 - 10}C${x1 - 4} ${y - 5} ${x1} ${y - 2.5} ${x1} ${y}S${x1 - 4} ${y + 5} ${x1 - 10} ${y + 5}H${x0 + 2}Q${x0} ${y + 5} ${x0} ${y + 3.5}Z`}
        {...ink}
        className="fill-art-corn stroke-art-ink"
      />
      <path
        d={`M${x0 + 3} ${y - 2}H${x1 - 5}M${x0 + 3} ${y + 2}H${x1 - 5}`}
        strokeDasharray="2 1.2"
        {...ink}
        className="stroke-art-ink-soft"
      />
    </>
  );
}

/** Half a husk, as a lens from its stalk end (0, 0) to the tip: the top half, or flipped for the bottom. */
const HUSK_LEAF = 'M0 0C8 -8.5 32 -9 47 0Z';

/** Husk off: the leaves fold back past the stalk. In the husk: they close over the cob to its tip. */
function Husk({ t }: { t: number }): JSX.Element {
  const fold = lerp(-0.32, 1, t);
  return (
    <>
      <rect x={8} y={10} width={7} height={4} rx={1} {...ink} className="fill-art-husk stroke-art-ink" />
      <Cob x0={15} x1={58} y={12} />
      {[1, -1].map(side => (
        <path
          key={side}
          d={HUSK_LEAF}
          transform={`translate(14 12) rotate(${n(side * lerp(28, 0, t))}) scale(${n(fold)} ${side})`}
          {...ink}
          className="fill-art-husk stroke-art-ink"
        />
      ))}
    </>
  );
}

/** A cob in its husk, `len` long, centred on (x, y), charred as far as `char`. */
function HuskedCob({ x, y, len, char }: { x: number; y: number; len: number; char: number }): JSX.Element {
  const h = len / 2;
  const d = `M${n(x - h)} ${y}C${n(x - h / 2)} ${y - 4.6} ${n(x + h / 2)} ${y - 4.6} ${n(x + h)} ${y}C${n(x + h / 2)} ${y + 4.6} ${n(x - h / 2)} ${y + 4.6} ${n(x - h)} ${y}Z`;
  return (
    <>
      <path d={`M${n(x - h - 3)} ${y}h3`} strokeWidth={2} strokeLinecap="round" className="stroke-art-ink" />
      <path d={d} {...ink} className="fill-art-husk stroke-art-ink" />
      <path d={d} opacity={n(char)} className="fill-doneness-crust" />
    </>
  );
}

/** The coals on the left half: over them the husk chars; beside them it stays green. */
function Zone({ t }: { t: number }): JSX.Element {
  return (
    <>
      <path d="M4 17h56" {...ink} className="stroke-art-ink" />
      <path d="M32 14v8" strokeDasharray="1.5 1.5" {...ink} className="stroke-art-ink-soft" />
      {[8, 12.5, 17, 21.5, 26].map(x => (
        <circle key={x} cx={x} cy={20} r={1.7} {...ink} className="fill-art-hot stroke-art-ink" />
      ))}
      <HuskedCob x={lerp(18, 46, t)} y={12.2} len={22} char={lerp(0.55, 0, t)} />
    </>
  );
}

/** Straight on, the cob sits in a dry tub; soaked, the water rises over it and bubbles. */
function Soak({ t }: { t: number }): JSX.Element {
  return (
    <>
      <HuskedCob x={33} y={16} len={38} char={0} />
      <rect
        x={7.6}
        y={8.5}
        width={48.8}
        height={13.5}
        opacity={0.75}
        transform={scaleAbout(32, 22, 1, Math.max(t, 0))}
        className="fill-art-water"
      />
      {[
        [22, 6],
        [40, 4.5],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={n((y ?? 0) + 3 * (1 - t))}
          r={1.2}
          opacity={n(cue(t, 0.6, 1))}
          {...ink}
          className="fill-none stroke-art-ink-soft"
        />
      ))}
      <path d="M5 8l3.5 14h47L59 8" {...ink} className="fill-none stroke-art-ink" />
    </>
  );
}

const CHILLI = [
  [25, 9],
  [30, 7.8],
  [16, 12],
  [38, 12.6],
  [46, 11.6],
] as const;

/** A pat of butter on the cob, salt beside it; chilli-lime, red flecks through it and a lime wedge alongside. */
function Butter({ t }: { t: number }): JSX.Element {
  const flecks = cue(t, 0.3, 0.8);
  const lime = cue(t, 0.2, 0.7);
  return (
    <>
      <Cob x0={6} x1={48} y={15} />
      <path
        d="M20 10.5h12l-1 1.6c-.4 1.6-1.4 1.6-1.8 0-.4 1.6-1.4 1.6-1.8 0H20z"
        {...ink}
        className="fill-art-fill stroke-art-ink"
      />
      <rect x={21} y={6.5} width={10} height={4} rx={1} {...ink} className="fill-art-fill stroke-art-ink" />
      {SPECKS.slice(1, 6).map(x => (
        <g
          key={x}
          opacity={n(1 - cue(t, 0, 0.5))}
          transform={`translate(${x + 12} ${n(lerp(7.5, 4, cue(t, 0, 0.5)))})`}
        >
          <Speck pepper={false} />
        </g>
      ))}
      {CHILLI.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={0.9} opacity={n(flecks)} className="fill-art-hot" />
      ))}
      <g opacity={n(lime)} transform={`translate(${n(lerp(64, 54, lime))} 10)`}>
        <path d="M-5 0a5 5 0 0 0 10 0z" {...ink} className="fill-art-husk stroke-art-ink" />
        <path d="M0 0v4.2M0 0l-3 3M0 0l3 3" {...ink} className="stroke-art-ink-soft" />
      </g>
    </>
  );
}

/**
 * The snake end on: two beads with one in the dip on top, widening to three
 * with two on top. The third bead and the second on top fade in as they slide over.
 */
function Snake({ t }: { t: number }): JSX.Element {
  const r = 3.4;
  const bead = (x: number, y: number, opacity?: number): JSX.Element => (
    <circle
      key={`${n(x)}-${y}`}
      cx={n(x)}
      cy={y}
      r={r}
      opacity={opacity === undefined ? undefined : n(opacity)}
      {...ink}
      className="fill-art-fill-strong stroke-art-ink"
    />
  );
  const third = cue(t, 0.2, 0.8);
  return (
    <>
      <path d="M14 22.6H50" {...ink} className="stroke-art-ink-soft" />
      {bead(lerp(28.6, 25.2, t), 19)}
      {bead(lerp(35.4, 32, t), 19)}
      {bead(38.8, 19, third)}
      {bead(lerp(32, 28.6, t), 13.2)}
      {bead(35.4, 13.2, third)}
    </>
  );
}

/**
 * A pork chop as it goes on: plain, salt and pepper on top; glazed, a brush
 * paints the glaze along it and it darkens.
 */
function Glaze({ t }: { t: number }): JSX.Element {
  const sweet = cue(t, 0.15, 0.85);
  return (
    <>
      <rect x={10} y={11} width={40} height={9} rx={3} {...ink} className="fill-art-food stroke-art-ink" />
      <rect x={10} y={11} width={40} height={9} rx={3} opacity={n(0.65 * sweet)} className="fill-art-wood" />
      <path d="M13 15.5h3M24 14.5v4M33 15.5h4" {...ink} className="stroke-art-ink-soft" />
      <path
        d="M12 10.4h36"
        pathLength={1}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray="1 1"
        strokeDashoffset={n(1 - sweet)}
        className="stroke-art-wood"
      />
      {SPECKS.slice(1, 8).map((x, i) => (
        <g key={x} opacity={n(1 - sweet)} transform={`translate(${x + 1} ${n(lerp(9.2, 6.6, sweet))})`}>
          <Speck pepper={i % 2 === 1} />
        </g>
      ))}
      <g
        opacity={n(Math.min(1, sweet * 3) * (1 - cue(t, 0.9, 1) * 0.4))}
        transform={`translate(${n(lerp(12, 48, sweet))} 0)`}
      >
        <path d="M1 7 7 .5" strokeWidth={1.4} strokeLinecap="round" className="stroke-art-ink" />
        <rect x={-3} y={6.4} width={6} height={3.2} rx={1} {...ink} className="fill-art-wood stroke-art-ink" />
      </g>
    </>
  );
}

/** Half a ham from the side, hock left and cut face right, about 34 × 17 with its top left at (0, 0). */
const HAM = 'M7 6.4C12 1.6 19 .4 27 1c4 .4 6 2 6 7.6s-2 7.4-6 7.8C18 17.2 12 15.4 7 11.4z';
const HOCK = 'M1.4 6.2q2.6-1.2 6.2-.2v5.8q-3.6 1.2-6.2-.2-1.4-2.6 0-5.4z';
const HAM_SCORE = 'M13 3.4l5 11.8M19 1.8l5 14.4M25.4 1.6l4 12.6M12.4 13.4 20 1.6M18 15.8 27 1.6M24.4 16l7-11.6';

function HalfHam(): JSX.Element {
  return (
    <>
      <path d={HOCK} {...ink} className="fill-art-fill-strong stroke-art-ink" />
      <path d={HAM} {...ink} className="fill-art-food stroke-art-ink" />
      <path d={HAM} opacity={0.45} className="fill-art-wood" />
      <path d={HAM_SCORE} {...ink} className="stroke-art-ink-soft" />
      <path d={HAM} {...ink} className="fill-none stroke-art-ink" />
    </>
  );
}

/** A glazed ham on its board: hot, steam comes off it; cold, a snowflake settles beside it. */
function HamServe({ t }: { t: number }): JSX.Element {
  const steam = 1 - cue(t, 0, 0.5);
  const cold = cue(t, 0.4, 1);
  return (
    <>
      <g transform="translate(6 5)">
        <HalfHam />
      </g>
      <path d="M3 22.4h42" strokeWidth={1.4} strokeLinecap="round" className="stroke-art-ink" />
      <path
        d="M47 15c-1.6-1.5 1.6-2.9 0-4.4s1.6-2.9 0-4.4M52.5 17c-1.6-1.5 1.6-2.9 0-4.4s1.6-2.9 0-4.4M58 15c-1.6-1.5 1.6-2.9 0-4.4s1.6-2.9 0-4.4"
        opacity={n(steam)}
        transform={`translate(0 ${n(-3 * (1 - steam))})`}
        {...ink}
        className="fill-none stroke-art-hot"
      />
      <path
        d="M0-6V6M-5.2-3 5.2 3M-5.2 3 5.2-3M-1.6-4.6 0-3l1.6-1.6M-1.6 4.6 0 3l1.6 1.6"
        opacity={n(cold)}
        transform={`translate(54 ${n(lerp(6, 11, cold))}) rotate(${n(60 * cold)})`}
        {...ink}
        className="fill-none stroke-art-ink-soft"
      />
    </>
  );
}

const STRIPS = [12, 32, 52];

/** The rind cut in pieces, golden and curled with blisters; skipped, they flatten and fade to a pale outline. */
function HamSkin({ t }: { t: number }): JSX.Element {
  const crisp = 1 - cue(t, 0, 0.8);
  const curl = 2 * crisp;
  return (
    <>
      {STRIPS.map(x => {
        const d = `M${x - 8} ${n(16 - curl)}Q${x} ${n(16 + curl * 0.6)} ${x + 8} ${n(16 - curl)}l.6-4.6Q${x} ${n(11.4 + curl * 0.6)} ${x - 8.6} ${n(11.4 - curl)}z`;
        return (
          <g key={x}>
            <path d={d} opacity={n(crisp)} className="fill-art-corn" />
            <path
              d={d}
              {...ink}
              strokeDasharray={crisp < 0.5 ? '2 1.6' : undefined}
              className="fill-none stroke-art-ink"
            />
            {[-4, 1, 5].map(dx => (
              <circle
                key={dx}
                cx={x + dx}
                cy={n(13.4 + (dx === 1 ? 1.6 : 0) - 0.6 * curl)}
                r={1.1}
                opacity={n(crisp)}
                {...ink}
                className="fill-art-corn stroke-art-ink-soft"
              />
            ))}
          </g>
        );
      })}
      <path d="M2 21.6h60" {...ink} className="stroke-art-ink" />
    </>
  );
}

/** One wood chunk smoking on the coals; with none, it lifts away and the coals burn clean. */
function HamSmoke({ t }: { t: number }): JSX.Element {
  const wood = 1 - cue(t, 0, 0.7);
  return (
    <>
      <g opacity={n(wood)} transform={`translate(0 ${n(-6 * (1 - wood))})`}>
        <path d="M25 15.4l1.6-5.4 8-1.6 5 3-1.4 5.2-9 .8z" {...ink} className="fill-art-wood stroke-art-ink" />
        <path
          d="M30 7c-1.4-1.2 1.4-2.3 0-3.5s1.4-2.3 0-3.5M36 6.4c-1.4-1.2 1.4-2.3 0-3.5"
          {...ink}
          className="fill-none stroke-art-ink-soft"
        />
      </g>
      {[14, 20, 26, 32, 38, 44, 50].map(x => (
        <circle key={x} cx={x} cy={19} r={2.9} {...ink} className="fill-art-hot stroke-art-ink" />
      ))}
    </>
  );
}

const DRAWINGS: Record<Art, (props: { t: number }) => JSX.Element> = {
  rack: Rack,
  cut: Cut,
  season: Season,
  mustard: Mustard,
  heat: Heat,
  snake: Snake,
  wrap: Wrap,
  probe: Probe,
  probeLeg: ({ t }) => <Probe t={t} from={80} to={85} />,
  bird: Bird,
  sugar: Sugar,
  marinade: Marinade,
  sear: Sear,
  beads: Beads,
  husk: Husk,
  zone: Zone,
  soak: Soak,
  butter: Butter,
  glaze: Glaze,
  hamServe: HamServe,
  hamSkin: HamSkin,
  hamSmoke: HamSmoke,
};

/** The drawing for a question: `picked` is the answer's place, 0 or 1 (the fuel's, 0 to 3). */
export function QuestionArt({ art, picked }: { art: Art; picked: number }): JSX.Element {
  const Drawing = DRAWINGS[art];
  const t = useSpring(picked);
  return (
    <svg viewBox="0 0 64 24" aria-hidden="true" className="h-6 w-16 overflow-visible">
      <Drawing t={t} />
    </svg>
  );
}

/** A clock face at a time of day, minutes after midnight; its hands sweep round the short way when it changes. */
export function ClockArt({ minute }: { minute: number }): JSX.Element {
  const m = useSpring(minute, 24 * 60);
  return (
    <svg viewBox="0 0 64 24" aria-hidden="true" className="h-6 w-16 overflow-visible">
      <circle cx={12} cy={12} r={10.5} {...ink} className="fill-art-fill stroke-art-ink" />
      <path d={CLOCK_TICKS} {...ink} className="stroke-art-ink-soft" />
      <path
        d="M12 12V6.8"
        transform={`rotate(${n(m / 2)} 12 12)`}
        strokeWidth={1.6}
        strokeLinecap="round"
        className="stroke-art-ink"
      />
      <path
        d="M12 12V3.8"
        transform={`rotate(${n(m * 6)} 12 12)`}
        strokeWidth={1.1}
        strokeLinecap="round"
        className="stroke-art-hot"
      />
      <circle cx={12} cy={12} r={1.2} className="fill-art-ink" />
    </svg>
  );
}

/** Where the coals go, on the charcoal grate seen from above (24 × 24, the grate's centre at 12, 12). */
const COAL_PLANS: Record<string, readonly (readonly [number, number])[]> = (() => {
  const inside = ([x, y]: readonly [number, number]): boolean => Math.hypot(x - 12, y - 12) <= 8.6;
  const bank: [number, number][] = [];
  for (let x = 4.4; x < 12; x += 2.5) for (let y = 4.4; y <= 20; y += 2.5) bank.push([x, y]);
  // A Char-Basket against the wall: two columns of beads down its length.
  const basket = (left: boolean): [number, number][] =>
    [8.4, 10.6, 12.8, 15].flatMap(y => [left ? 4.6 : 19.4, left ? 6.9 : 17.1].map(x => [x, y] as [number, number]));
  const snake: [number, number][] = [];
  for (let deg = 200; deg <= 390; deg += 15)
    for (const r of [8.2, 6.2]) {
      const a = (deg * Math.PI) / 180;
      snake.push([12 + r * Math.cos(a), 12 + r * Math.sin(a)]);
    }
  return {
    direct: bank.filter(inside),
    one: basket(true),
    two: [...basket(true), ...basket(false)],
    snake,
  };
})();

/** One answer to what the fire is for: the grate from above with the coals where they go, lit when picked. */
export function CoalPlan({ layout, lit }: { layout: string; lit: boolean }): JSX.Element {
  const coals = COAL_PLANS[layout] ?? [];
  const baskets = layout === 'one' ? [3.2] : layout === 'two' ? [3.2, 15.7] : [];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7">
      <circle cx={12} cy={12} r={10.6} strokeWidth={1.2} className="fill-none stroke-current" />
      <path d="M3.5 12h17M12 3.5v17" strokeWidth={0.5} strokeDasharray="1 1" className="stroke-current" />
      {baskets.map(x => (
        <rect
          key={x}
          x={x}
          y={6.8}
          width={5.1}
          height={10.4}
          rx={1.6}
          strokeWidth={0.8}
          className="fill-none stroke-current"
        />
      ))}
      {coals.map(([x, y]) => (
        <circle
          key={`${x.toFixed(1)},${y.toFixed(1)}`}
          cx={x}
          cy={y}
          r={1.05}
          strokeWidth={0.45}
          className={clsx('stroke-current', lit ? 'fill-art-hot' : 'fill-art-fill-strong')}
        />
      ))}
    </svg>
  );
}

/** One lamb chop from above, raw (48 × 24): its meat, fat and bone, as the butcher cuts it. */
export function ChopArt({ chop }: { chop: string }): JSX.Element {
  const meat = 'fill-doneness-rare stroke-art-ink';
  const fat = 'fill-art-food stroke-art-ink';
  const bone = 'fill-art-fill stroke-art-ink';
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      {chop === 'cutlet' ? (
        // The eye of the rack in its fat, and the Frenched bone.
        <>
          <rect x={22} y={10} width={23} height={4.4} rx={2.2} {...ink} className={bone} />
          <ellipse cx={14} cy={12} rx={11} ry={9} {...ink} className={fat} />
          <ellipse cx={13.4} cy={12.4} rx={7.6} ry={6} {...ink} className={meat} />
        </>
      ) : chop === 'forequarter' ? (
        // Shoulder cut across: one big chop, a round bone and seams of fat.
        <>
          <path d="M4 13C4 5 13 2 23 2.6s19 4 19 10.4-7 9.6-19 9.6S4 20 4 13z" {...ink} className={fat} />
          <path d="M7.4 13c0-6 7.6-8 15.6-7.6s15.6 3 15.6 7.6-6 7-15.6 7S7.4 18 7.4 13z" {...ink} className={meat} />
          <path d="M11 15c5-3 9-3 13 0M26 8.4c3 2 6 2.4 9 1.6" {...ink} className="fill-none stroke-art-food" />
          <circle cx={27} cy={13} r={3.4} {...ink} className={bone} />
        </>
      ) : (
        // A loin chop: the T-bone between the eye and the fillet, and the fat tail.
        <>
          <path d="M30 14c5 0 11 2 14 7.4-6 1-11-1-15-4z" {...ink} className={fat} />
          <rect x={3} y={3} width={30} height={17} rx={6.4} {...ink} className={fat} />
          <rect x={5.6} y={5.6} width={14} height={12} rx={4.6} {...ink} className={meat} />
          <rect x={23.4} y={5.6} width={7} height={12} rx={3} {...ink} className={meat} />
          <path d="M20.4 5.6h2.4V19h-2.4zM16 3.4h11.2v2.4H16z" {...ink} className={bone} />
        </>
      )}
    </svg>
  );
}

/** A drumstick about (0, 0), meaty end left, 30 across: the bone's knuckle is drawn separately. */
const DRUMSTICK = 'M-12 0c0-4.6 3.4-6.6 7.6-6.6 3.6 0 5.6 2.6 8.6 4l5 1v3.2l-5 1c-3 1.4-5 4-8.6 4-4.2 0-7.6-2-7.6-6.6z';

/** Each cut of chicken from above, raw, about 48 × 24: skin pale, meat without it pink, bone white. */
const PIECES: Record<string, readonly { d: string; skin?: boolean; bone?: boolean }[]> = {
  whole: [
    { d: 'M8 9.5a4.5 2.6 0 1 0 9 0 4.5 2.6 0 1 0-9 0z', skin: true },
    { d: 'M8 14.5a4.5 2.6 0 1 0 9 0 4.5 2.6 0 1 0-9 0z', skin: true },
    { d: 'M13 12c0-6 6-9 14-9s14 3 14 9-6 9-14 9-14-3-14-9z', skin: true },
  ],
  spatchcock: [
    { d: 'M4 6.6c0-2 2-3 4-2.6l9 2.2v4L8 9.6c-2 .4-4-.6-4-3z', skin: true },
    { d: 'M4 17.4c0 2.6 2 3.4 4 3l9-2v-4L8 14.6c-2-.4-4 .6-4 2.8z', skin: true },
    { d: 'M14 4c8-2.4 20-2 25 2 4 3.4 4 8.6 0 12-5 4-17 4.4-25 2-3-2-3-14 0-16z', skin: true },
    { d: 'M36 4.6l7-2.4c1.6-.4 2.4 1.4 1 2.4l-5 3.4zM36 19.4l7 2.4c1.6.4 2.4-1.4 1-2.4l-5-3.4z', skin: true },
  ],
  wings: [
    { d: 'M5 13c2-5 9-6 13-3l6 1c4 1 4 4 1 5l-6 1c-3 3-10 4-13 1-1.6-1.6-1.6-3.4-1-5z', skin: true },
    { d: 'M24 12l8-6c3-2 9-1 11 2s1 6-2 7l-10 2c-3 .4-6-1.6-7-5z', skin: true },
  ],
  drumsticks: [
    { d: 'M6 12c0-5 4-8 10-8 5 0 8 3 12 5l9 1.4v3.2l-9 1.4c-4 2-7 5-12 5-6 0-10-3-10-8z', skin: true },
    { d: 'M36 9.4a3 3 0 1 1 0 5.2 3 3 0 1 1 0-5.2z', bone: true },
  ],
  marylands: [
    { d: 'M4 9c2-5 12-6 16-1 2 1.4 4 2 7 2.4l9 .8v3.6l-9 .8c-3 .4-5 1-7 2.4-4 5-14 4-16-1-1-2-1-5 0-8z', skin: true },
    { d: 'M35 9.4a3 3 0 1 1 0 5.2 3 3 0 1 1 0-5.2z', bone: true },
  ],
  thighs: [{ d: 'M12 6c4-4 18-4 22 0 3 4 2 10-1 13-6 3-16 3-20-1-3-3-4-8-1-12z', skin: true }],
  fillets: [{ d: 'M10 7c5-4 15-5 23-2s11 7 8 12-11 6-19 5-14-4-14-8 0-5 2-7z' }],
  breast: [{ d: 'M5 12c0-6 7-9 15-9 10 0 20 4 24 9-4 5-14 9-24 9-8 0-15-3-15-9z' }],
  tenders: [
    { d: 'M6 8c0-2.4 3-3.4 8-3.4h12c5 0 9 1.4 9 3.4s-4 3.4-9 3.4H14c-5 0-8-1-8-3.4z' },
    { d: 'M13 16c0-2.4 3-3.4 8-3.4h12c5 0 9 1.4 9 3.4s-4 3.4-9 3.4H21c-5 0-8-1-8-3.4z' },
  ],
};

/** One cut of chicken, raw, for the docket's cut question. */
export function PieceArt({ cut }: { cut: string }): JSX.Element {
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      {(PIECES[cut] ?? []).map(p => (
        <path
          key={p.d}
          d={p.d}
          {...ink}
          className={clsx(
            'stroke-art-ink',
            p.bone ? 'fill-art-fill' : p.skin ? 'fill-art-food' : 'fill-doneness-medium'
          )}
        />
      ))}
    </svg>
  );
}

const CRUMB_SPECKS = [
  [-6, -2.6],
  [-2, 2.4],
  [2, -3],
  [-9, 1.4],
  [5, 1],
  [-4, -0.4],
] as const;

/** A drumstick as it goes on: plain with salt and pepper on it, in a pool of marinade, or golden in crumb. */
export function CoatArt({ coat }: { coat: string }): JSX.Element {
  const crumbed = coat === 'crumbed';
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      {coat === 'marinated' && (
        <path d="M6 19.5h36" strokeWidth={4} strokeLinecap="round" className="stroke-art-wood" />
      )}
      <g transform="translate(22 12) scale(1.15)">
        <path d={DRUMSTICK} {...ink} className={crumbed ? 'fill-art-corn' : 'fill-art-food'} />
        {coat === 'marinated' && <path d={DRUMSTICK} opacity={0.45} className="fill-art-wood" />}
        {crumbed &&
          CRUMB_SPECKS.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={0.75} className="fill-art-wood" />)}
        <path d={DRUMSTICK} {...ink} className="fill-none stroke-art-ink" />
        <path d="M8.4-2.4a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8z" {...ink} className="fill-art-fill stroke-art-ink" />
      </g>
      {coat === 'plain' &&
        SPECKS.slice(3, 8).map((x, i) => (
          <g key={x} transform={`translate(${x - 9} ${i % 2 ? 4 : 5.4})`}>
            <Speck pepper={i % 2 === 1} />
          </g>
        ))}
    </svg>
  );
}

/** Raw pork, for the cut and roast drawings: meat pink, fat and rind pale, bone white. */
const PORK = {
  meat: 'fill-doneness-medium stroke-art-ink',
  fat: 'fill-art-food stroke-art-ink',
  bone: 'fill-art-fill stroke-art-ink',
  /** Score marks in the rind. */
  score: 'fill-none stroke-art-ink-soft',
  /** Seams of fat through the meat. */
  seam: 'fill-none stroke-art-food',
  string: 'fill-none stroke-art-ink',
} as const;

/** Each cut of pork, raw, about 48 × 24: what it looks like on the butcher's tray. */
const PORK_CUTS: Record<string, readonly { d: string; part: keyof typeof PORK }[]> = {
  // A loin chop: the eye, the T of bone, the fillet beside it, the rind along the fat edge.
  chops: [
    { d: 'M4 6.6c6-3.4 26-4.4 36-1.4 4 2 5 11 2 14-8 3-30 3-37 1-3-3-3-10.6-1-13.6z', part: 'fat' },
    { d: 'M7 9.6c4-2 12-2 15 0 2 2 2 7.4 0 9.4-4 2-11 2-15 0-2-2-2-7.4 0-9.4z', part: 'meat' },
    { d: 'M27.4 9.4c3-1 7.6-1 9.6 0 1 2 1 7 0 9-2 1-7 1-9.6 0-1-2-1-7 0-9z', part: 'meat' },
    { d: 'M23.4 7.2h2.4v12.4h-2.4zM18.4 5.4h12.4v2.2H18.4z', part: 'bone' },
  ],
  // A boneless loin steak: the eye under its cap of fat.
  steaks: [
    { d: 'M8 12c0-6 7-9.4 16-9.4S40 6 40 12s-7 9-16 9-16-3-16-9z', part: 'fat' },
    { d: 'M10.4 13.6c0-4.4 6-7 13.6-7s13.6 2.6 13.6 7-6 6.2-13.6 6.2-13.6-1.8-13.6-6.2z', part: 'meat' },
  ],
  // A scotch steak: rounder, marbled with seams of fat.
  scotch: [
    { d: 'M7 12.4c0-6 8-9.4 17-9.4s17 4 17 9.4-8 8.6-17 8.6-17-2.6-17-8.6z', part: 'meat' },
    { d: 'M13 15.4c4-2.6 8-2.6 12 .4M21 6.4c2 3 6 4 10 3.2M29 16.4c2-1 4-1 6 0', part: 'seam' },
  ],
  // A whole fillet: thick at one end, tapering to the tail.
  fillet: [{ d: 'M3 12c0-3.4 4-5.4 9-5.4h24c5 0 9 2.6 9 5.4s-4 4.4-9 4.8L12 17.6c-5 0-9-2-9-5.6z', part: 'meat' }],
  // Two belly strips: rind, then fat and meat in layers.
  strips: [
    { d: 'M4 4.4h40v6.4H4z', part: 'fat' },
    { d: 'M4 6.8h40v2.2H4z', part: 'meat' },
    { d: 'M4 13.4h40v6.4H4z', part: 'fat' },
    { d: 'M4 15.8h40v2.2H4z', part: 'meat' },
  ],
  // Cubes of skinless belly, fat on top.
  bites: [10, 19.6, 29.2].flatMap(x => [
    { d: `M${x} 3.4h7.4v7.4H${x}z`, part: 'meat' as const },
    { d: `M${x} 3.4h7.4v2.6H${x}z`, part: 'fat' as const },
    { d: `M${x + 2} 13h7.4v7.4H${x + 2}z`, part: 'meat' as const },
    { d: `M${x + 2} 13h7.4v2.6H${x + 2}z`, part: 'fat' as const },
  ]),
  // A slab of belly side on: the meat, the rind on top, scored.
  belly: [
    { d: 'M4 8.6h40v11.4H4z', part: 'meat' },
    { d: 'M4 5h40v4.6H4z', part: 'fat' },
    { d: 'M4 13.4h40v2.2H4z', part: 'fat' },
    { d: 'M10 5v2.6M16 5v2.6M22 5v2.6M28 5v2.6M34 5v2.6M40 5v2.6', part: 'score' },
  ],
  // A rolled loin tied with string.
  loin: [
    { d: 'M11 4.4h26a7.6 7.6 0 0 1 0 15.2H11a7.6 7.6 0 0 1 0-15.2z', part: 'fat' },
    { d: 'M12 3.6v16.8M20 3.6v16.8M28 3.6v16.8M36 3.6v16.8', part: 'string' },
  ],
  // A rack: the eye with its rind, the bones under it.
  rack: [
    {
      d: 'M9.6 12.6h3.4v8.2c0 1-.8 1.6-1.7 1.6s-1.7-.6-1.7-1.6zM17 12.6h3.4v8.2c0 1-.8 1.6-1.7 1.6s-1.7-.6-1.7-1.6zM24.4 12.6h3.4v8.2c0 1-.8 1.6-1.7 1.6s-1.7-.6-1.7-1.6zM31.8 12.6h3.4v8.2c0 1-.8 1.6-1.7 1.6s-1.7-.6-1.7-1.6z',
      part: 'bone',
    },
    {
      d: 'M8 3.6h32a3.6 3.6 0 0 1 3.6 3.6v3.2a3.6 3.6 0 0 1-3.6 3.6H8a3.6 3.6 0 0 1-3.6-3.6V7.2A3.6 3.6 0 0 1 8 3.6z',
      part: 'fat',
    },
    { d: 'M9 6.6h29v4.4H9z', part: 'meat' },
  ],
};

/** One cut of pork, raw, for the docket's cut question. */
export function PorkCutArt({ cut }: { cut: string }): JSX.Element {
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      {(PORK_CUTS[cut] ?? []).map(p => (
        <path key={p.d} d={p.d} {...ink} className={PORK[p.part]} />
      ))}
    </svg>
  );
}

/**
 * A pork roast to scale, for the size question: a rolled loin by its height in
 * cm, measured off on the right like the steak slab, or a small or large rack.
 */
export function RoastArt({ value }: { value: string }): JSX.Element {
  if (value === 'small' || value === 'large') {
    const k = value === 'small' ? 0.78 : 1;
    return (
      <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
        <g transform={`translate(24 23) scale(${k}) translate(-24 -23)`}>
          {(PORK_CUTS.rack ?? []).map(p => (
            <path key={p.d} d={p.d} {...ink} className={PORK[p.part]} transform="translate(0 1)" />
          ))}
        </g>
      </svg>
    );
  }
  // 1 cm is 1.7 units: 12 cm fills the height.
  const h = Number(value) * 1.7;
  const top = 23 - h;
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      <rect x={2} y={top} width={36} height={h} rx={h / 2} {...ink} className={PORK.fat} />
      <path
        d={[9, 16, 23, 30].map(x => `M${x} ${top - 0.6}v${h + 1.2}`).join('')}
        {...ink}
        className="stroke-art-ink"
      />
      <path d={`M44 ${top}v${h}M42 ${top}h4M42 23h4`} strokeWidth={1} className="fill-none stroke-art-ink-soft" />
    </svg>
  );
}

/** A leg ham to scale, for the size question: a half leg with its cut face, or a whole one with the hip end on. */
export function HamArt({ kg }: { kg: number }): JSX.Element {
  const whole = kg >= WHOLE_LEG_KG;
  const k = Math.cbrt(kg / 10);
  const body = whole
    ? 'M11 9.4C17 4 26 1.4 34 1.8c8 .4 12.6 4.4 12.6 10S42 21.4 34 21.8C26 22.2 17 19 11 14.4z'
    : 'M11 9.4C16 3.6 22 1.6 30 1.8q3 0 3 3V19q0 2.8-3 2.8C22 22 16 20 11 14.4z';
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      <g transform={`translate(24 23) scale(${n(k)}) translate(${whole ? -24 : -18} -23)`}>
        <path d="M2.4 9.2q4-1.6 9.4-.4v6.4q-5.4 1.2-9.4-.4-1.8-2.8 0-5.6z" {...ink} className={PORK.bone} />
        <path d={body} {...ink} className={PORK.fat} />
        {!whole && <path d="M30 1.8q5 .6 5 10t-5 10q-4-1-4-10t4-10z" {...ink} className={PORK.meat} />}
        {!whole && <circle cx={30.6} cy={11.4} r={1.8} {...ink} className={PORK.bone} />}
      </g>
    </svg>
  );
}

/** A stubby, its neck at the top, about (0, 0) at its middle: beer, or ginger beer. */
const STUBBY = 'M-2.4-10.4h4.8v5c0 1.6 3 2.4 3 5.4v8.4q0 1.8-1.8 1.8h-7.2q-1.8 0-1.8-1.8V0c0-3 3-3.8 3-5.4z';

/** What goes in each of the ham's glazes, standing on the bench (48 × 24). */
const HAM_GLAZE_ART: Record<string, JSX.Element> = {
  // A jar with peel in it.
  marmalade: (
    <>
      <rect x={15} y={6} width={18} height={16} rx={3} {...ink} className="fill-art-corn stroke-art-ink" />
      <rect x={16} y={2} width={16} height={4} rx={1} {...ink} className="fill-art-fill-strong stroke-art-ink" />
      <path d="M19 11q2-2 4 0M25 15q2 2 4 0M20 18q2-1.6 4 0M26 10l3 1" {...ink} className="fill-none stroke-art-hot" />
    </>
  ),
  beer: (
    <g transform="translate(24 12)">
      <path d={STUBBY} {...ink} className="fill-art-wood stroke-art-ink" />
      <rect x={-5.4} y={1} width={10.8} height={5} {...ink} className="fill-art-mustard stroke-art-ink" />
    </g>
  ),
  // A tall bottle of vinegar and a squat jar of mustard.
  vinegar: (
    <>
      <path
        d="M15 1.6h3.6v6c0 1.4 2.4 2 2.4 4.6V21q0 1.4-1.4 1.4h-5.6Q12.6 22.4 12.6 21v-8.8c0-2.6 2.4-3.2 2.4-4.6z"
        {...ink}
        className="fill-doneness-medium-rare stroke-art-ink"
      />
      <rect x={25} y={12} width={11} height={10.4} rx={2} {...ink} className="fill-art-mustard stroke-art-ink" />
      <rect x={25.6} y={8.6} width={9.8} height={3.4} rx={1} {...ink} className="fill-art-fill-strong stroke-art-ink" />
    </>
  ),
  // The stubby again, and a knob of ginger.
  ginger: (
    <>
      <g transform="translate(17 12)">
        <path d={STUBBY} {...ink} className="fill-art-corn stroke-art-ink" />
        <rect x={-5.4} y={1} width={10.8} height={5} {...ink} className="fill-art-fill stroke-art-ink" />
      </g>
      <path
        d="M26.6 19c0-2.4 2-3.4 4-3.2-.8-2.2.2-4.4 2-4.4s2.6 2 2 4.2c2.4-.8 5 .4 5 2.8s-2 3.8-4.6 3.4c-3 .8-8.4.8-8.4-2.8z"
        {...ink}
        className="fill-art-food stroke-art-ink"
      />
      <path d="M30 18.4q1 1 .4 2.2M35 17.6q1 1 .4 2.4" {...ink} className="fill-none stroke-art-ink-soft" />
    </>
  ),
  // A pineapple, and a chilli leaning on it.
  pineapple: (
    <>
      <path
        d="M20 8c-3-1-4-3.4-4-5 2 .2 3 1 3.6 2C19.4 3 20 1.4 21 .4c1 1 1.6 2.6 1.4 4.6.6-1 1.6-1.8 3.6-2 0 1.6-1 4-4 5z"
        {...ink}
        className="fill-art-husk stroke-art-ink"
      />
      <rect x={15.4} y={7.6} width={11.2} height={14.8} rx={5.2} {...ink} className="fill-art-corn stroke-art-ink" />
      <path d="M16 12l9 9M18 8.6l8.4 8.6M26 12l-9 9M24 8.6l-8.4 8.6" {...ink} className="stroke-art-ink-soft" />
      <path
        d="M31 9.4c4 1 5 7 1.4 12.6 0-4.6-1.6-7-3.4-10.4-.2-1.4.6-2.4 2-2.2z"
        {...ink}
        className="fill-art-hot stroke-art-ink"
      />
      <path d="M30.6 9.4q0-1.8 1.6-2.6" {...ink} className="fill-none stroke-art-ink" />
    </>
  ),
  // A bowl of dark sauce with a star anise beside it.
  hoisin: (
    <>
      <path d="M9 11h20c0 6.4-4 11-10 11S9 17.4 9 11z" {...ink} className="fill-art-fill stroke-art-ink" />
      <ellipse cx={19} cy={11} rx={10} ry={2.8} {...ink} className="fill-doneness-crust stroke-art-ink" />
      <g transform="translate(37 16)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
          <path
            key={a}
            d="M0 0q1.6-2.6 0-6-1.6 3.4 0 6z"
            transform={`rotate(${a})`}
            {...ink}
            className="fill-art-wood stroke-art-ink"
          />
        ))}
      </g>
    </>
  ),
};

/** One of the ham's glazes, for the docket's glaze question. */
export function HamGlazeArt({ glaze }: { glaze: string }): JSX.Element {
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12 overflow-visible">
      {HAM_GLAZE_ART[glaze]}
    </svg>
  );
}
