import type { JSX, ReactNode } from 'react';
import clsx from 'clsx';
import type { HamDiagramSpec } from '@/lib/guide/hamdiagram';
import {
  band,
  CHUMP_HALF,
  diamonds,
  foilSheet,
  HOCK_HALF,
  jitter,
  path,
  rim,
  ring,
  WHOLE_LEG,
  type Point,
  type Solid,
} from './hamSolid';

/*
 * The ham's hands-on steps, each drawn big enough to follow from across the
 * bench without reading the step. Every panel is 360 units wide, close to a
 * phone's own pixels, so 15-unit type stays readable there.
 */

const TYPE = 15;
const line = { strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const thin = { ...line, strokeWidth: 1.1 } as const;

/** Where the hock's foil stops, and where scoring starts and stops, in slices. */
const HOCK_FOIL = 3.6;
const SCORED = { from: HOCK_FOIL + 0.5, inset: 0.35 } as const;
const hasHock = (s: Solid): boolean => s !== CHUMP_HALF;
const scoredFrom = (s: Solid): number => (hasHock(s) ? SCORED.from : 1.2);

/** A label, with a line to the thing it names: `do` and `dont` (start-aligned) carry a tick or a cross as well as a colour. */
function Tag({
  x,
  y,
  to,
  align = 'start',
  tone,
  children,
}: {
  x: number;
  y: number;
  to?: Point;
  align?: 'start' | 'middle' | 'end';
  tone?: 'do' | 'dont';
  children: string;
}): JSX.Element {
  const lead = tone ? 22 : 0;
  const textX = align === 'start' ? x + lead : x;
  const above = to ? to[1] > y : false;
  return (
    <g>
      {to && (
        <>
          <path
            d={`M${align === 'start' ? textX + 14 : align === 'end' ? x - 14 : x} ${y + (above ? 7 : -13)}L${to[0]} ${to[1]}`}
            {...thin}
            className="stroke-foreground"
          />
          <circle cx={to[0]} cy={to[1]} r={3} strokeWidth={1.5} className="fill-foreground stroke-surface" />
        </>
      )}
      {tone && (
        <g transform={`translate(${x + 8} ${y - 5})`}>
          <circle r={8} className={tone === 'do' ? 'fill-ok' : 'fill-danger'} />
          <path
            d={tone === 'do' ? 'M-3.6 .2-1 2.8 3.8-2.6' : 'M-3-3 3 3M3-3-3 3'}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="fill-none stroke-surface"
          />
        </g>
      )}
      <text x={textX} y={y} textAnchor={align} fontSize={TYPE} className="fill-foreground font-sans font-semibold">
        {children}
      </text>
    </g>
  );
}

/** The sawn end: a rim of fat, thickest on top, round pink meat with its seams and the round leg bone. */
function CutFace({ s, rind = false }: { s: Solid; rind?: boolean }): JSX.Element {
  const [x, y, r] = s.slice(s.end);
  const ellipse = (k: number, dy: number): JSX.Element => <ellipse cx={0} cy={dy} rx={0.6 * r * k} ry={r * k} />;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g {...line} className={clsx('stroke-art-ink', rind ? 'fill-art-rind' : 'fill-art-fat')}>
        {ellipse(1, 0)}
      </g>
      {rind && <g className="fill-art-fat">{ellipse(0.95, 0)}</g>}
      <g {...thin} className="fill-doneness-medium stroke-art-cut">
        {ellipse(0.84, r * 0.07)}
      </g>
      <g transform={`scale(${0.6 * r} ${r})`}>
        <path
          d="M-.62-.3C-.4-.14-.2-.12.02-.2M.02-.2C.12-.4.14-.52.1-.68M.02-.2C-.04.06-.1.3-.34.62M.5.34C.42.5.3.66.16.78M.62-.22C.5-.12.42-.04.4.06"
          strokeWidth={2.4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="fill-none stroke-art-fat"
        />
      </g>
      <g transform={`translate(${0.6 * r * 0.24} ${r * 0.24})`}>
        <ellipse rx={0.6 * r * 0.2} ry={r * 0.17} {...thin} className="fill-art-bone stroke-art-cut" />
        <ellipse rx={0.6 * r * 0.09} ry={r * 0.08} {...thin} className="fill-doneness-medium-rare stroke-art-cut" />
      </g>
    </g>
  );
}

/** The end of the hock: a knob of bone and skin. */
function Knuckle({ s }: { s: Solid }): JSX.Element {
  const [x, y] = s.slice(1);
  return <path d={`M${x - 6} ${y - 5}q-5 5 0 11`} {...thin} className="fill-none stroke-art-cut" />;
}

/** The ham with its rind off: fat all over, scored or not. */
function BareHam({ s, scored = true }: { s: Solid; scored?: boolean }): JSX.Element {
  return (
    <g>
      <path d={path(band(s, 0, s.end))} {...line} className="fill-art-fat stroke-art-ink" />
      {scored && (
        <path
          d={diamonds(s, scoredFrom(s), s.end - SCORED.inset, hasHock(s) ? 0.7 : 0.85)}
          {...thin}
          className="fill-none stroke-art-cut"
        />
      )}
    </g>
  );
}

/** Foil wrapped round the hock like a sleeve, crimped where it ends. */
function HockFoil({ s }: { s: Solid }): JSX.Element {
  const crimp = jitter(11);
  const end = ring(s, HOCK_FOIL, 12).map(([x, y], i): Point => [x + (i % 2 ? 4 : -2) + crimp() * 3, y]);
  const skin = band(s, 0, HOCK_FOIL);
  const [cx, cy] = s.slice(HOCK_FOIL / 2);
  // A sleeve sits a little proud of the hock.
  const proud = skin.map(([x, y]): Point => [cx + (x - cx) * (x < cx ? 1.05 : 1), cy + (y - cy) * 1.18]);
  const folds = [0.9, 1.7, 2.5, 3.1].map((u, i) => {
    const a = rim(s, u, Math.PI * (1.36 - 0.06 * i));
    const b = rim(s, u + 0.55, Math.PI * (0.98 - 0.09 * i));
    const c = rim(s, u + 0.05, Math.PI * 0.68);
    return path([a, b, c], false);
  });
  return (
    <g>
      <path d={path(proud)} {...line} className="fill-art-foil stroke-art-ink" />
      <path d={`${path(end, false)}`} {...line} className="fill-none stroke-art-cut" />
      <path d={folds.join('')} {...thin} className="fill-none stroke-art-cut" />
    </g>
  );
}

/** Foil pressed flat over the cut face, one corner turned back so you can see the meat it covers. */
function FaceFoil({ s }: { s: Solid }): JSX.Element {
  const { sheet, corner, creases } = foilSheet(s);
  return (
    <g>
      <path d={sheet} {...line} className="fill-art-foil stroke-art-ink" />
      <path d={creases} {...thin} opacity={0.55} className="fill-none stroke-art-cut" />
      <path d={corner} {...line} className="fill-art-foil-back stroke-art-cut" />
    </g>
  );
}

/** The bench under the ham. */
const Bench = (): JSX.Element => (
  <path d="M12 191H348" {...thin} strokeDasharray="1 5" className="stroke-art-ink-soft" />
);

function Panel({ title, height, children }: { title: string; height: number; children: ReactNode }): JSX.Element {
  return (
    <div className="border-t border-border px-2 pt-2 first:border-t-0">
      <p className="px-1 text-title font-semibold">{title}</p>
      <svg viewBox={`0 0 360 ${height}`} aria-hidden="true" className="block w-full">
        {children}
      </svg>
    </div>
  );
}

/* ---------- Foil ---------- */

function FoilPanel({ s, title }: { s: Solid; title: string }): JSX.Element {
  const [x, , r] = s.slice(s.end);
  const top = rim(s, s.end * 0.66, Math.PI * 1.22);
  return (
    <Panel title={title} height={232}>
      <Bench />
      <BareHam s={s} />
      <CutFace s={s} />
      <FaceFoil s={s} />
      {hasHock(s) && <HockFoil s={s} />}
      <Tag x={8} y={24} to={top} tone="dont">
        No foil on the fat
      </Tag>
      <Tag x={352} y={24} to={[x + 0.6 * r * 0.62, 113 - r * 0.55]} align="end">
        Pink meat underneath
      </Tag>
      <Tag x={184} y={222} to={[x + 2, 113 + r * 0.62]} tone="do">
        Foil on the cut face
      </Tag>
      {hasHock(s) && (
        <Tag x={8} y={222} to={[44, 108]} tone="do">
          Foil round the hock
        </Tag>
      )}
    </Panel>
  );
}

function Foil({ whole }: { whole: boolean }): JSX.Element {
  if (whole) return <FoilPanel s={WHOLE_LEG} title="Whole leg: foil in 2 spots" />;
  return (
    <>
      <FoilPanel s={HOCK_HALF} title="Half with the hock: foil in 2 spots" />
      <FoilPanel s={CHUMP_HALF} title="Half with no hock: foil in 1 spot" />
    </>
  );
}

/* ---------- Scoring ---------- */

/** A small knife, its tip at (0, 0), blade up and to the right. */
function Knife({ x, y, turn = 0 }: { x: number; y: number; turn?: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M0 0C3-14 9-30 18-46L27-41C20-26 11-10 0 0z" {...line} className="fill-art-foil stroke-art-ink" />
      <path d="M18-46 27-41 41-68Q43-74 38-77T30-73z" {...line} className="fill-art-wood stroke-art-ink" />
    </g>
  );
}

/** The fat and the meat cut through, three knife cuts 1 cm apart: stopping in the fat, or going on into the meat. */
function Section({ x, ok }: { x: number; ok: boolean }): JSX.Element {
  const depth = ok ? 27 : 74;
  const cuts = [36, 81, 126];
  const surface = cuts.map(c => `H${c - 5}L${c} ${depth}L${c + 5} 0`).join('');
  return (
    <g transform={`translate(${x} 66)`}>
      <path d="M0 48H162V104H0z" className="fill-doneness-medium" />
      <path d="M14 66q30-8 58 2M88 88q28-10 60-2" {...thin} strokeWidth={2} className="fill-none stroke-art-fat" />
      <path d={`M0 0${surface}H162V48H0z`} className="fill-art-fat" />
      {!ok && cuts.map(c => <path key={c} d={`M${c - 1.8} 48h3.6L${c} ${depth}z`} className="fill-surface" />)}
      <path d={`M0 104V0${surface}H162V104`} {...line} className="fill-none stroke-art-ink" />
      <path d="M0 48H162" {...thin} className="stroke-art-cut" />
      <text x={8} y={42} fontSize={13} className="fill-art-cut font-sans font-medium">
        Fat
      </text>
      <text x={8} y={97} fontSize={13} className="fill-art-cut font-sans font-medium">
        Meat
      </text>
      <Knife x={81} y={depth - 1} turn={-14} />
    </g>
  );
}

function Score({ whole }: { whole: boolean }): JSX.Element {
  const s = whole ? WHOLE_LEG : HOCK_HALF;
  const from = rim(s, s.end * 0.55, Math.PI * 1.3);
  return (
    <>
      <Panel title="Diamonds, all over the fat" height={222}>
        <Bench />
        <BareHam s={s} />
        <CutFace s={s} />
        <Knuckle s={s} />
        <Tag x={8} y={24} to={from}>
          Cuts 1 cm apart
        </Tag>
        <Tag x={352} y={214} to={[s.slice(s.end)[0], 150]} align="end">
          Don’t cut this end
        </Tag>
      </Panel>
      <Panel title="How deep: halfway through the fat" height={208}>
        <Section x={6} ok />
        <Section x={192} ok={false} />
        <path d="M42 50V58M87 50V58M42 54H87" {...thin} className="stroke-foreground" />
        <text x={64} y={45} textAnchor="middle" fontSize={13} className="fill-foreground font-mono font-medium">
          1 cm
        </text>
        <Tag x={14} y={196} tone="do">
          Stops in the fat
        </Tag>
        <Tag x={200} y={196} tone="dont">
          Into the meat
        </Tag>
      </Panel>
    </>
  );
}

const LABELS: Record<HamDiagramSpec['kind'], string> = {
  score:
    'Score the fat in diamonds with cuts 1 cm apart, all over the fat. Each cut stops halfway through the fat and never reaches the pink meat.',
  foil: 'Press foil flat over the cut face, the sawn end where you see pink meat and bone. If your ham has the hock, wrap foil round that too. Leave the scored fat bare.',
};

/** The picture for one of the ham's hands-on steps. */
export function HamDiagram({ spec }: { spec: HamDiagramSpec }): JSX.Element {
  return (
    <div
      role="img"
      aria-label={LABELS[spec.kind]}
      className="overflow-hidden rounded-lg border border-border bg-surface pb-2"
    >
      {spec.kind === 'foil' && <Foil whole={spec.whole} />}
      {spec.kind === 'score' && <Score whole={spec.whole} />}
    </div>
  );
}
