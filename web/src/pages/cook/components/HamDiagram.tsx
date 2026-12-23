import type { JSX, ReactNode } from 'react';
import clsx from 'clsx';
import type { HamDiagramSpec } from '@/lib/guide/hamdiagram';
import {
  above,
  band,
  CHUMP_HALF,
  diamonds,
  foilSheet,
  HOCK_HALF,
  jitter,
  lengthways,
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

/* ---------- Peeling ---------- */

/** The ham in its rind, peeled back from the cut face as far as slice `to`, the loose rind folded over towards the hock. */
function RindHam({ s, to }: { s: Solid; to?: number }): JSX.Element {
  if (to === undefined) return <path d={path(band(s, 0, s.end))} {...line} className="fill-art-rind stroke-art-ink" />;
  const fold = ring(s, to);
  const [cx, cy] = s.slice(to - 2.4);
  const lip = ring(s, to - 2.4).map(([x, y]): Point => [cx + (x - cx) * 1.1 - 4, cy + (y - cy) * 1.1]);
  const flap = path([...fold, ...lip.reverse()]);
  return (
    <g>
      <path d={path(band(s, 0, s.end))} {...line} className="fill-art-fat stroke-art-ink" />
      <path d={path(band(s, 0, to))} {...line} className="fill-art-rind stroke-art-ink" />
      <path d={flap} className="fill-art-fat" />
      <path d={flap} opacity={0.35} className="fill-art-rind" />
      <path d={flap} {...line} className="fill-none stroke-art-ink" />
    </g>
  );
}

/** A bold arrow along a path. */
function Arrow({ d, tip, turn }: { d: string; tip: Point; turn: number }): JSX.Element {
  return (
    <g strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-accent">
      <path d={d} />
      <path d="M-9-7 0 0-9 7" transform={`translate(${tip[0]} ${tip[1]}) rotate(${turn})`} />
    </g>
  );
}

function PeelPanel({ s, title }: { s: Solid; title: string }): JSX.Element {
  const to = s.end * 0.7;
  const [x, , r] = s.slice(s.end);
  const flap = rim(s, to - 1.6, Math.PI * 1.02);
  return (
    <Panel title={title} height={232}>
      <Bench />
      <RindHam s={s} to={to} />
      <CutFace s={s} rind />
      <Arrow d={`M${x - 10} 24Q${x - 56} 6 ${x - 104} 22`} tip={[x - 104, 22]} turn={160} />
      <Tag x={8} y={24} to={[flap[0] + 2, 84]}>
        Rind: peel off
      </Tag>
      <Tag x={352} y={222} to={[x - 60, 146]} align="end">
        Fat: leave it all on
      </Tag>
      <Tag x={352} y={24} to={[x + 14, 113 - r * 0.5]} align="end">
        Cut face
      </Tag>
      {hasHock(s) && (
        <Tag x={8} y={222} to={[40, 108]}>
          Hock
        </Tag>
      )}
    </Panel>
  );
}

function Peel({ whole }: { whole: boolean }): JSX.Element {
  const s = whole ? WHOLE_LEG : HOCK_HALF;
  const at = HOCK_FOIL + 0.4;
  const [x, y, r] = s.slice(at);
  return (
    <>
      <Panel title={whole ? '1. Cut a ring round the hock' : 'Got the hock? Cut a ring round it first'} height={214}>
        <Bench />
        <RindHam s={s} />
        <CutFace s={s} rind />
        <Knuckle s={s} />
        <path
          d={path(ring(s, at), false)}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="5 6"
          className="fill-none stroke-surface"
        />
        <Knife x={x - 6} y={y - r + 2} turn={-58} />
        <path d={`M16 150H${x - 8}M16 145v10M${x - 8} 145v10`} {...thin} className="stroke-foreground" />
        <text
          x={(x + 8) / 2}
          y={174}
          textAnchor="middle"
          fontSize={13}
          className="fill-foreground font-mono font-medium"
        >
          10 cm
        </text>
        <Tag x={150} y={24} to={rim(s, at, Math.PI * 1.2)}>
          Through the rind only
        </Tag>
      </Panel>
      <PeelPanel s={s} title={whole ? '2. Fingers under, peel to the hock' : 'Fingers under the edge, peel it back'} />
      {!whole && <PeelPanel s={CHUMP_HALF} title="No hock? No ring, just peel" />}
    </>
  );
}

/* ---------- On the grate ---------- */

/** Coals in a basket seen from the front, level with its rim. */
function FrontBasket({ x }: { x: number }): JSX.Element {
  return (
    <g>
      <path d={`M${x} 154h74l-6 32h-62z`} {...line} className="fill-art-fill stroke-art-ink" />
      {[
        [12, 163],
        [25, 163],
        [38, 163],
        [51, 163],
        [63, 163],
        [17, 177],
        [30, 177],
        [44, 177],
        [57, 177],
      ].map(([dx = 0, y]) => (
        <circle key={`${dx},${y}`} cx={x + dx} cy={y} r={6.6} className="fill-art-hot stroke-surface" />
      ))}
    </g>
  );
}

/** The ham cut across the middle: the fat on top, the meat, and the bone low to one side. */
function Slice({ x, y, r }: { x: number; y: number; r: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} {...line} className="fill-art-fat stroke-art-ink" />
      <ellipse cy={r * 0.08} rx={r * 0.86} ry={r * 0.82} {...thin} className="fill-doneness-medium stroke-art-cut" />
      <path
        d={`M${-r * 0.62} ${-r * 0.24}q${r * 0.3} ${r * 0.16} ${r * 0.5} 0M${-r * 0.4} ${r * 0.5}q${r * 0.2} ${-r * 0.22} ${r * 0.44} ${-r * 0.16}`}
        {...thin}
        strokeWidth={2}
        className="fill-none stroke-art-fat"
      />
      <circle cx={r * 0.36} cy={r * 0.36} r={r * 0.17} {...thin} className="fill-art-bone stroke-art-cut" />
      <circle cx={r * 0.36} cy={r * 0.36} r={r * 0.07} {...thin} className="fill-doneness-medium-rare stroke-art-cut" />
    </g>
  );
}

const GRATE = { x: 180, y: 148, r: 112 } as const;
/** A basket from above against the wall on one side, and the coals in it. */
const BASKET_AT = [-32, -16, 0, 16, 32].flatMap(dy => [82, 97].map(dx => [dx, dy] as const));

function Sit({ whole }: { whole: boolean }): JSX.Element {
  const s = whole ? WHOLE_LEG : HOCK_HALF;
  const { outline, cuts, half, width } = above(s, whole ? 0.72 : 0.54);
  const bars = Array.from({ length: 13 }, (_, i) => -96 + i * 16);
  return (
    <>
      <Panel title="From above: in the gap, off the coals" height={288}>
        <g transform={`translate(${GRATE.x} ${GRATE.y})`}>
          <circle r={GRATE.r + 12} {...line} className="fill-art-fill stroke-art-ink" />
          <circle r={GRATE.r} {...line} className="fill-surface stroke-art-ink" />
          {[-1, 1].map(side => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M72-42H98A108 108 0 0 1 98 42H72z" {...thin} className="fill-art-fill-strong stroke-art-ink" />
              {BASKET_AT.map(([dx, dy]) => (
                <circle key={`${dx},${dy}`} cx={dx} cy={dy} r={7} className="fill-art-hot stroke-surface" />
              ))}
            </g>
          ))}
          <rect x={-56} y={-46} width={112} height={92} rx={5} {...thin} className="fill-art-water stroke-art-ink" />
          <path
            d={bars
              .map(x => {
                const h = Math.sqrt(GRATE.r ** 2 - x ** 2);
                return `M${x} ${-h.toFixed(1)}V${h.toFixed(1)}`;
              })
              .join('')}
            {...thin}
            className="stroke-art-ink-soft"
          />
          <path d={path(outline)} {...line} className="fill-art-fat stroke-art-ink" />
          <path d={cuts} {...thin} className="stroke-art-cut" />
          <path
            d={path([
              ...outline.filter(([x, y]) => x <= 0 && y < -half * 0.5),
              ...outline.filter(([x, y]) => x > 0 && y < -half * 0.5),
            ])}
            {...line}
            className="fill-art-foil stroke-art-ink"
          />
          <rect
            x={-width(half - 4) - 3}
            y={half - 7}
            width={2 * width(half - 4) + 6}
            height={11}
            rx={3}
            {...line}
            className="fill-art-foil stroke-art-ink"
          />
        </g>
        <Tag x={8} y={20} to={[GRATE.x, GRATE.y - half + 8]}>
          {whole ? 'Hock' : 'Hock, or round end'}
        </Tag>
        <Tag x={352} y={20} to={[GRATE.x + 16, GRATE.y + 8]} align="end">
          Fat side up
        </Tag>
        <Tag x={8} y={280} to={[GRATE.x - 90, GRATE.y + 30]}>
          Coals
        </Tag>
        <Tag x={352} y={280} to={[GRATE.x + 90, GRATE.y + 30]} align="end">
          Coals
        </Tag>
      </Panel>
      <Panel title="Through the middle: water below" height={222}>
        <path d="M34 128C40 212 320 212 326 128" {...line} className="fill-none stroke-art-ink" />
        <path d="M66 188H294" {...line} className="stroke-art-ink" />
        <FrontBasket x={62} />
        <FrontBasket x={224} />
        <path d="M144 162h72l-5 24h-62z" {...line} className="fill-art-water stroke-art-ink" />
        <Slice x={180} y={78} r={50} />
        <path d="M34 130H326" strokeWidth={3.5} strokeLinecap="round" className="stroke-art-ink" />
        <Tag x={8} y={24} to={[144, 45]}>
          Fat on top
        </Tag>
        <Tag x={352} y={24} to={[288, 129]} align="end">
          Grate
        </Tag>
        <Tag x={180} y={218} to={[180, 176]} align="middle">
          Tray of water
        </Tag>
      </Panel>
    </>
  );
}

/* ---------- The probe ---------- */

/** A meat probe with its tip at (0, 0), coming in from above. */
function Probe({ x, y, turn, length }: { x: number; y: number; turn: number; length: number }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d={`M-2.6 ${-length}V-7L0 0 2.6-7V${-length}z`} {...thin} className="fill-art-foil stroke-art-cut" />
      <rect x={-6} y={-length - 22} width={12} height={24} rx={4} {...line} className="fill-target stroke-art-ink" />
      <circle r={5.5} strokeWidth={3} className="fill-none stroke-target" />
    </g>
  );
}

function ProbeIn({ whole }: { whole: boolean }): JSX.Element {
  const s = whole ? WHOLE_LEG : HOCK_HALF;
  const [x1] = s.slice(s.end);
  const thick = s.slice(s.end * (whole ? 0.74 : 0.8));
  return (
    <>
      <Panel title="Tip in the middle of the thickest part" height={222}>
        <Bench />
        <path d={path(lengthways(s))} {...line} className="fill-art-fat stroke-art-ink" />
        <path d={path(lengthways(s, 0.83, 0.07))} {...thin} className="fill-doneness-medium stroke-art-cut" />
        <path
          d={`M32 96C70 98 96 100 122 104 126 96 138 98 139 107L${x1} 130V146L137 122C134 130 122 128 118 118 92 112 66 108 32 107 26 104 26 98 32 96z`}
          {...thin}
          className="fill-art-bone stroke-art-cut"
        />
        <Probe x={thick[0]} y={100} turn={10} length={72} />
        <Tag x={8} y={24} to={[thick[0] - 7, 100]}>
          Tip here
        </Tag>
        <Tag x={8} y={216} to={[92, 105]}>
          Bone
        </Tag>
        <Tag x={352} y={216} to={[x1 - 10, 104]} align="end">
          Meat
        </Tag>
      </Panel>
      <Panel title={whole ? 'Keep off the bone' : 'Either half: keep off the bone'} height={204}>
        <Slice x={88} y={110} r={60} />
        <Probe x={82} y={106} turn={-10} length={74} />
        <Slice x={268} y={110} r={60} />
        <Probe x={287} y={123} turn={10} length={90} />
        <Tag x={22} y={194} tone="do">
          In the meat
        </Tag>
        <Tag x={190} y={194} tone="dont">
          Touching the bone
        </Tag>
      </Panel>
    </>
  );
}

/* ---------- Glaze ---------- */

/** Glaze on the fat between two slices, darker with each coat. */
function Glazed({ s, coats, from = scoredFrom(s) - 0.4 }: { s: Solid; coats: number; from?: number }): JSX.Element {
  const d = path(band(s, from, s.end));
  return (
    <g>
      <path d={d} opacity={[0, 0.5, 0.8, 1][coats]} className="fill-art-rind" />
      <path d={d} opacity={[0, 0, 0.12, 0.3][coats]} className="fill-doneness-crust" />
      <path d={diamonds(s, scoredFrom(s), s.end - SCORED.inset, 0.7)} {...thin} className="fill-none stroke-art-cut" />
      <path d={path(band(s, 0, s.end))} {...line} className="fill-none stroke-art-ink" />
    </g>
  );
}

function Glaze({ whole, every }: { whole: boolean; every: number }): JSX.Element {
  const s = whole ? WHOLE_LEG : HOCK_HALF;
  const from = s.end * 0.56;
  const [bx, by] = rim(s, from, Math.PI * 1.22);
  return (
    <>
      <Panel title="Thin coat, all over the fat" height={232}>
        <Bench />
        <BareHam s={s} />
        <Glazed s={s} coats={2} from={from} />
        <CutFace s={s} />
        <FaceFoil s={s} />
        {hasHock(s) && <HockFoil s={s} />}
        <g transform={`translate(${bx} ${by + 4}) rotate(-38)`}>
          <path
            d="M-10 0C-12-10-9-18-8-24H8C9-18 12-10 10 0 4 4-4 4-10 0z"
            {...line}
            className="fill-art-rind stroke-art-ink"
          />
          <path d="M-5-3v-14M0-2v-15M5-3v-14" {...thin} className="stroke-art-cut" />
          <rect x={-9} y={-33} width={18} height={10} rx={2} {...line} className="fill-art-foil stroke-art-ink" />
          <path d="M-5-33-3.5-84Q0-90 3.5-84L5-33z" {...line} className="fill-art-wood stroke-art-ink" />
        </g>
        <Tag x={196} y={24} to={rim(s, s.end * 0.8, Math.PI * 1.2)}>
          Into the cuts
        </Tag>
        <Tag x={150} y={222} to={[s.slice(s.end)[0], 160]} tone="dont">
          Not on the foil
        </Tag>
      </Panel>
      <Panel title={`3 coats, ${every} minutes apart, lid on between`} height={112}>
        {[0, 1, 2, 3].map(i => (
          <g key={i} transform={`translate(${2 + i * 89} 0)`}>
            <g transform={`translate(0 2) scale(${whole ? 0.27 : 0.285})`}>
              <BareHam s={s} scored={false} />
              <Glazed s={s} coats={Math.min(i + 1, 3)} />
              <CutFace s={s} />
              <path d={foilSheet(s).sheet} {...line} className="fill-art-foil stroke-art-ink" />
              <HockFoil s={s} />
            </g>
            <text x={42} y={82} textAnchor="middle" fontSize={TYPE} className="fill-foreground font-sans font-semibold">
              {i < 3 ? `Coat ${i + 1}` : 'Off'}
            </text>
            <text x={42} y={102} textAnchor="middle" fontSize={13} className="fill-muted font-mono">
              {i === 0 ? 'now' : `${i * every} min`}
            </text>
          </g>
        ))}
      </Panel>
    </>
  );
}

const LABELS: Record<HamDiagramSpec['kind'], string> = {
  peel: 'If your ham has the hock, cut a ring through the rind 10 cm from its end. Then slide your fingers under the rind at the cut face and peel it back, leaving all the fat on the ham.',
  sit: 'The ham sits in the gap between the two baskets of coals, fat side up, with the hock or round end pointing along the gap and a tray of water underneath.',
  probe:
    'Push the probe in from the top so its tip is in the middle of the thickest part of the meat, not touching the bone.',
  glaze:
    'Brush a thin coat of glaze over all the fat and into the cuts, not on the foil. Three coats, with the lid on between.',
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
      {spec.kind === 'peel' && <Peel whole={spec.whole} />}
      {spec.kind === 'sit' && <Sit whole={spec.whole} />}
      {spec.kind === 'probe' && <ProbeIn whole={spec.whole} />}
      {spec.kind === 'glaze' && <Glaze whole={spec.whole} every={spec.every ?? 15} />}
      {spec.kind === 'foil' && <Foil whole={spec.whole} />}
      {spec.kind === 'score' && <Score whole={spec.whole} />}
    </div>
  );
}
