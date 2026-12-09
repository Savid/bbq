import type { JSX } from 'react';
import type { CoalLook } from '@/lib/guide/kettle';
import type { GradientName, NoteSpec, Paint } from './geometry';

/** Stops written once, each painted by a token class through currentColor. */
function Stop({ offset, className, opacity }: { offset: number; className: string; opacity?: number }): JSX.Element {
  return <stop offset={offset} stopColor="currentColor" stopOpacity={opacity} className={className} />;
}

/** The gradients and the arrowhead both drawings use, ids prefixed so two drawings never clash. */
export function Defs({ prefix }: { prefix: string }): JSX.Element {
  const id = (name: GradientName): string => `${prefix}-${name}`;
  const cavity = (name: GradientName, cx: string, cy: string, r: string): JSX.Element => (
    <radialGradient id={id(name)} cx={cx} cy={cy} r={r}>
      <Stop offset={0} className="text-art-ember-deep" />
      <Stop offset={0.5} className="text-art-cavity" />
      <Stop offset={1} className="text-art-cavity" />
    </radialGradient>
  );

  return (
    <defs>
      {cavity('cavityL', '25%', '80%', '80%')}
      {cavity('cavityC', '50%', '84%', '75%')}
      <radialGradient id={id('cavityDark')} cx="50%" cy="60%" r="70%">
        <Stop offset={0} className="text-art-iron" />
        <Stop offset={1} className="text-art-cavity" />
      </radialGradient>
      <radialGradient id={id('hot')}>
        <Stop offset={0} className="text-art-ember-core" />
        <Stop offset={0.55} className="text-art-ember" />
        <Stop offset={1} className="text-art-ember-deep" />
      </radialGradient>
      <radialGradient id={id('glow')}>
        <Stop offset={0} opacity={0.6} className="text-art-glow" />
        <Stop offset={1} opacity={0} className="text-art-ember" />
      </radialGradient>
      <radialGradient id={id('bowl')}>
        <Stop offset={0} className="text-art-iron" />
        <Stop offset={1} className="text-art-cavity" />
      </radialGradient>
      <linearGradient id={id('enamel')} x1="0" x2="1">
        <Stop offset={0} className="text-art-enamel-hi" />
        <Stop offset={0.45} className="text-art-enamel-lo" />
        <Stop offset={1} className="text-art-enamel-lo" />
      </linearGradient>
      <linearGradient id={id('steel')} x1="0" x2="1">
        <Stop offset={0} className="text-art-steel-hi" />
        <Stop offset={1} className="text-art-steel-lo" />
      </linearGradient>
      <linearGradient id={id('flame')} x1="0" y1="1" x2="0" y2="0">
        <Stop offset={0} className="text-art-ember" />
        <Stop offset={1} className="text-art-flame-tip" />
      </linearGradient>
      <marker id={id('arrow')} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
        <path d="M0 0L10 5L0 10z" className="fill-art-air" />
      </marker>
    </defs>
  );
}

const COAL_CLASSES: Record<Exclude<CoalLook, 'hot'>, string> = {
  unlit: 'fill-art-coal stroke-art-coal-line',
  ash: 'fill-art-ash stroke-art-ash-line',
};

/** One briquette. */
export function Coal({
  x,
  y,
  look,
  r = 10,
  paint,
}: {
  x: number;
  y: number;
  look: CoalLook;
  r?: number;
  paint: Paint;
}): JSX.Element {
  const cx = Number(x.toFixed(1));
  const cy = Number(y.toFixed(1));
  if (look === 'hot') {
    return <circle cx={cx} cy={cy} r={r} fill={paint('hot')} strokeWidth={2} className="stroke-art-ash-line" />;
  }
  return <circle cx={cx} cy={cy} r={r} strokeWidth={2} className={COAL_CLASSES[look]} />;
}

/** A wood chunk; charred once the fire has passed it. */
export function Chunk({ x, y, burnt }: { x: number; y: number; burnt: boolean }): JSX.Element {
  return (
    <path
      d={`M${(x - 11).toFixed(1)} ${(y - 6).toFixed(1)}l9-6 12 4 2 11-8 8-13-2z`}
      strokeWidth={1.5}
      className={burnt ? 'fill-art-char stroke-art-coal-line' : 'fill-art-wood stroke-art-wood-line'}
    />
  );
}

/** Three flickering flame tongues, drawn around the origin. */
export function Flames({ paint, scale = 1 }: { paint: Paint; scale?: number }): JSX.Element {
  return (
    <g transform={scale === 1 ? undefined : `scale(${scale})`}>
      <path
        d="M-18-12c-10-18 3-28-3-44 13 13 18 29 8 44z"
        fill={paint('flame')}
        className="origin-bottom transform-fill motion-safe:animate-flicker"
      />
      <path
        d="M2-15c-11-23 5-36 0-56 17 18 20 38 9 56z"
        fill={paint('flame')}
        className="origin-bottom transform-fill motion-safe:animate-flicker-slow"
      />
      <path
        d="M20-12c-9-15 3-24-1-37 11 11 15 24 6 37z"
        fill={paint('flame')}
        className="origin-bottom transform-fill motion-safe:animate-flicker-fast"
      />
    </g>
  );
}

/** The chimney starter side-on, its base at the origin's top-left (70 wide, 116 tall). */
export function Chimney({ hot, flames, paint }: { hot: boolean; flames: boolean; paint: Paint }): JSX.Element {
  const coals: [number, number][] = [
    [-22, 4],
    [-7, 5],
    [8, 5],
    [23, 4],
    [-15, -8],
    [0, -9],
    [15, -8],
  ];
  return (
    <g>
      <rect
        x="-35"
        y="0"
        width="70"
        height="116"
        rx="5"
        fill={paint('steel')}
        strokeWidth={2}
        className="stroke-art-steel-line"
      />
      <rect x="35" y="26" width="8" height="10" className="fill-art-steel-lo" />
      <rect x="43" y="14" width="14" height="58" rx="7" className="fill-art-iron" />
      {[-21, -7, 7, 21].map(x => (
        <circle key={x} cx={x} cy="100" r="4.5" className={flames ? 'fill-art-ember' : 'fill-art-iron'} />
      ))}
      {coals.map(([x, y]) => (
        <Coal key={`${x},${y}`} x={x} y={y} r={8} look={hot ? 'hot' : 'unlit'} paint={paint} />
      ))}
      {flames && <Flames paint={paint} />}
    </g>
  );
}

/** A handwritten note on the drawing, haloed in the panel's colour so it reads over anything. */
export function Note({ text, x, y, align = 'middle' }: NoteSpec): JSX.Element {
  return (
    <text
      x={x}
      y={y}
      textAnchor={align}
      dominantBaseline="middle"
      paintOrder="stroke"
      strokeWidth={6}
      strokeLinejoin="round"
      className="fill-art-flame-tip stroke-stage font-hand text-title font-bold motion-safe:animate-rise-in"
    >
      {text}
    </text>
  );
}
