import type { JSX } from 'react';
import type { RibsDiagramSpec } from '@/lib/guide/ribsdiagram';
import { line, Panel, Tag, thin } from './DiagramParts';

/*
 * The short ribs' hands-on steps, drawn like the ham's: big panels to follow
 * from across the bench. Foil goes only on the end of a rib that sits over
 * the snake (Weber's shield); a wireless probe goes in from the bare end,
 * past its engraved line, with its handle pointing away from the beads.
 */

/** One briquette: grey unlit, ember once burning. */
function Bead({ x, y, r = 8, hot = false }: { x: number; y: number; r?: number; hot?: boolean }): JSX.Element {
  return (
    <circle
      cx={x.toFixed(1)}
      cy={y.toFixed(1)}
      r={r}
      {...thin}
      className={hot ? 'fill-art-hot stroke-art-ink' : 'fill-art-fill-strong stroke-art-ink'}
    />
  );
}

/** A foil sleeve over a box, with a doubled edge and a few creases. */
function Sleeve({ x, y, w, h }: { x: number; y: number; w: number; h: number }): JSX.Element {
  const creases = [0.28, 0.55, 0.8].map(f => x + w * f);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} {...line} className="fill-art-foil stroke-art-ink" />
      <path d={`M${x + 4} ${y}V${y + h}`} {...thin} className="stroke-art-cut" opacity={0.5} />
      {creases.map(cx => (
        <path
          key={cx}
          d={`M${cx} ${y + 3}l3 ${h * 0.3}-3 ${h * 0.35}3 ${h * 0.3}`}
          {...thin}
          opacity={0.45}
          className="fill-none stroke-art-cut"
        />
      ))}
    </g>
  );
}

/** A single rib side on, lying on the grate at `y`: the bone under it, sticking out its left end. */
function RibSide({ x, y, len, paper = false }: { x: number; y: number; len: number; paper?: boolean }): JSX.Element {
  return (
    <g>
      <rect
        x={x - 22}
        y={y - 11}
        width={len + 18}
        height={11}
        rx={5.5}
        {...thin}
        className="fill-art-bone stroke-art-cut"
      />
      {paper ? (
        <g>
          <rect
            x={x - 4}
            y={y - 44}
            width={len + 8}
            height={44}
            rx={4}
            {...line}
            className="fill-surface stroke-art-ink"
          />
          <path
            d={`M${x - 4} ${y - 22}L${x + 18} ${y - 44}M${x + len - 18} ${y - 44}L${x + len + 4} ${y - 22}`}
            {...thin}
            className="stroke-art-ink-soft"
          />
        </g>
      ) : (
        <g>
          <rect
            x={x}
            y={y - 40}
            width={len}
            height={32}
            rx={9}
            {...line}
            className="fill-doneness-medium-rare stroke-art-ink"
          />
          <path
            d={`M${x + 8} ${y - 37}H${x + len - 8}`}
            strokeWidth={4}
            strokeDasharray="2 4"
            strokeLinecap="round"
            className="stroke-art-cut"
            opacity={0.6}
          />
        </g>
      )}
    </g>
  );
}

/** The grate side on: its bars as a line with a dot at each bar. */
function Grate({ y }: { y: number }): JSX.Element {
  return (
    <g>
      <path d={`M8 ${y}H352`} {...line} className="stroke-art-ink" />
      {Array.from({ length: 18 }, (_, i) => (
        <circle key={i} cx={16 + i * 19.5} cy={y} r={1.8} className="fill-art-ink" />
      ))}
    </g>
  );
}

/**
 * A wireless probe lying along +x, tip at (x, y): `len` of metal, the engraved
 * line `mark` in from the handle, then the dark handle behind it.
 */
function Wireless({ x, y, len, mark = 14 }: { x: number; y: number; len: number; mark?: number }): JSX.Element {
  const back = x - len;
  return (
    <g>
      <path
        d={`M${back} ${y - 2.6}H${x - 7}L${x} ${y}L${x - 7} ${y + 2.6}H${back}z`}
        {...thin}
        className="fill-art-foil stroke-art-cut"
      />
      <path d={`M${back + mark} ${y - 3.6}v7.2`} strokeWidth={2} strokeLinecap="round" className="stroke-art-cut" />
      <rect x={back - 28} y={y - 5.5} width={30} height={11} rx={5} {...line} className="fill-art-ink stroke-art-ink" />
    </g>
  );
}

/* ---------- Foil ---------- */

/** Beads along an arc round a centre above the panel, `rows` deep, from x0 to x1: the snake as seen from over the grate. */
function SnakeArc({
  cy,
  r0,
  rows,
  x0,
  x1,
}: {
  cy: number;
  r0: number;
  rows: number;
  x0: number;
  x1: number;
}): JSX.Element {
  const beads: JSX.Element[] = [];
  for (let row = 0; row < rows; row++) {
    const r = r0 + row * 17;
    for (let x = x0 + (row % 2) * 8.5; x <= x1; x += 17) {
      beads.push(<Bead key={`${row}-${x}`} x={x} y={cy + Math.sqrt(r * r - (x - 180) ** 2)} r={8} />);
    }
  }
  return <g>{beads}</g>;
}

const RIB_X = [67, 127, 187, 247];

function FoilAbove(): JSX.Element {
  return (
    <Panel title="From above: foil only the end over the beads" height={262}>
      <rect x={40} y={30} width={280} height={110} rx={8} {...line} className="fill-art-water stroke-art-ink" />
      <SnakeArc cy={-300} r0={478} rows={3} x0={14} x1={348} />
      {RIB_X.map(x => (
        <g key={x}>
          <rect x={x + 16} y={36} width={14} height={18} rx={7} {...thin} className="fill-art-bone stroke-art-cut" />
          <rect
            x={x}
            y={48}
            width={46}
            height={146}
            rx={9}
            {...line}
            className="fill-doneness-medium-rare stroke-art-ink"
          />
          <Sleeve x={x - 3} y={146} w={52} h={52} />
        </g>
      ))}
      <Tag x={8} y={22} to={[150, 92]} tone="dont">
        No foil over the water
      </Tag>
      <Tag x={60} y={254} to={[220, 176]} tone="do">
        Foil the end over the beads
      </Tag>
    </Panel>
  );
}

function FoilSide(): JSX.Element {
  return (
    <Panel title="Side on: a doubled strip, under and over" height={226}>
      <Grate y={150} />
      {[236, 255, 274, 293, 312, 331, 350].map(x => (
        <Bead key={x} x={x} y={176} />
      ))}
      {[245, 264, 283, 302, 321, 340].map(x => (
        <Bead key={x} x={x} y={161} />
      ))}
      <path d="M226 58V204" {...thin} strokeDasharray="4 4" className="stroke-art-ink" />
      <RibSide x={56} y={150} len={246} />
      <Sleeve x={212} y={102} w={96} h={54} />
      <path d="M212 84H308M212 78v12M308 78v12" {...thin} className="stroke-foreground" />
      <text x={260} y={72} textAnchor="middle" fontSize={13} className="fill-muted font-mono">
        a hand wide
      </text>
      <Tag x={8} y={26} to={[226, 64]}>
        The beads stop here
      </Tag>
      <Tag x={8} y={216} to={[262, 156]} tone="do">
        Under the end too, on the grate
      </Tag>
    </Panel>
  );
}

function FoilPaper(): JSX.Element {
  return (
    <Panel title="At the wrap: paper first, then the foil back on" height={132}>
      <Grate y={78} />
      <RibSide x={56} y={78} len={246} paper />
      <Sleeve x={212} y={28} w={98} h={54} />
      <Tag x={8} y={122} to={[262, 82]} tone="do">
        Same end, over the paper
      </Tag>
    </Panel>
  );
}

/* ---------- Probes ---------- */

/** Beads under the grate from x to the panel's edge, two deep: the snake, side on. */
function SnakeSide({ x, y }: { x: number; y: number }): JSX.Element {
  const front = Array.from({ length: Math.floor((352 - x) / 19) + 1 }, (_, i) => x + i * 19);
  return (
    <g>
      {front.map(bx => (
        <Bead key={bx} x={bx} y={y + 26} />
      ))}
      {front.slice(0, -1).map(bx => (
        <Bead key={bx} x={bx + 9.5} y={y + 11} />
      ))}
    </g>
  );
}

function ProbeSide({ foil }: { foil: boolean }): JSX.Element {
  return (
    <Panel title="In from the bare end, past the line" height={222}>
      <Grate y={150} />
      <SnakeSide x={foil ? 236 : 316} y={150} />
      <RibSide x={56} y={150} len={246} />
      {foil && <Sleeve x={212} y={102} w={96} h={54} />}
      <Wireless x={178} y={124} len={128} />
      <Tag x={8} y={26} to={[64, 121]}>
        Engraved line inside the meat
      </Tag>
      {foil && (
        <Tag x={352} y={54} to={[300, 104]} align="end">
          Not through the foil
        </Tag>
      )}
      <Tag x={176} y={84} to={[176, 124]} align="middle">
        Tip in the middle, off the bone
      </Tag>
      <Tag x={8} y={212} to={[30, 129]} tone="do">
        Handle away from the beads
      </Tag>
    </Panel>
  );
}

/** The kettle from above: bowl, snake round all but a gap at the top, the water pan, and the ribs over it with their probes. */
function KettleTop({
  cx,
  cy,
  r,
  single,
  foil,
}: {
  cx: number;
  cy: number;
  r: number;
  single: boolean;
  foil: boolean;
}): JSX.Element {
  const beads: JSX.Element[] = [];
  [r - 12, r - 27, r - 42].forEach((rr, row) => {
    const n = Math.round((((270 * Math.PI) / 180) * rr) / 15);
    for (let i = 0; i <= n; i++) {
      const a = ((-45 + (270 * i) / n) * Math.PI) / 180;
      beads.push(<Bead key={`${row}-${i}`} x={cx + rr * Math.cos(a)} y={cy + rr * Math.sin(a)} r={7} hot={i < 3} />);
    }
  });
  // Single ribs side by side, or one rack across the same space; a probe in each rib, or in the rack's middle.
  const pieces: [number, number][] = single ? [-30, -10, 10, 30].map(dx => [dx, 16]) : [[0, 78]];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} {...line} className="fill-surface stroke-art-ink" />
      {beads}
      <rect x={cx - 48} y={cy - 40} width={96} height={80} rx={6} {...thin} className="fill-art-water stroke-art-ink" />
      {pieces.map(([dx, w]) => (
        <g key={dx}>
          <rect
            x={cx + dx - w / 2}
            y={cy - 36}
            width={w}
            height={foil ? 98 : 84}
            rx={6}
            {...thin}
            className="fill-doneness-medium-rare stroke-art-ink"
          />
          {foil && (
            <rect
              x={cx + dx - w / 2 - 2}
              y={cy + 40}
              width={w + 4}
              height={24}
              rx={3}
              {...thin}
              className="fill-art-foil stroke-art-ink"
            />
          )}
          <g transform={`translate(${cx + dx} ${cy + 8}) rotate(90) scale(.8)`}>
            <Wireless x={0} y={0} len={64} />
          </g>
        </g>
      ))}
    </g>
  );
}

function ProbeAbove({ single, foil }: { single: boolean; foil: boolean }): JSX.Element {
  const [cx, cy] = [140, 150];
  return (
    <Panel title="From above: handles to the gap" height={300}>
      <KettleTop cx={cx} cy={cy} r={106} single={single} foil={foil} />
      <rect x={292} y={128} width={56} height={42} rx={6} {...line} className="fill-art-ink stroke-art-ink" />
      <rect x={318} y={134} width={24} height={30} rx={3} className="fill-surface" />
      <Tag x={8} y={22} to={[cx - (single ? 30 : 0), cy - 50]} tone="do">
        Handles point away from the beads
      </Tag>
      <Tag x={352} y={112} align="end">
        Base beside,
      </Tag>
      <Tag x={352} y={192} align="end">
        not on it
      </Tag>
      <Tag x={8} y={292} to={[cx + 62, cy + 70]} tone="dont">
        Never over the beads
      </Tag>
    </Panel>
  );
}

const LABEL_FOIL =
  'Wrap a doubled strip of foil, about a hand wide, round the end of each rib that sits over the snake: over the top, round the end and underneath, stopping where the beads stop. The rest of the rib stays bare.';
const LABEL_PROBE =
  'Push a wireless probe in from the rib’s bare end until its engraved line is inside the meat, tip in the middle, off the bone, with its handle pointing away from the beads. The base sits beside the kettle, not on it.';

/** The picture for one of the short ribs' hands-on steps. */
export function RibsDiagram({ spec }: { spec: RibsDiagramSpec }): JSX.Element {
  return (
    <div
      role="img"
      aria-label={spec.kind === 'ribFoil' ? LABEL_FOIL : LABEL_PROBE}
      className="overflow-hidden rounded-lg border border-border bg-surface pb-2"
    >
      {spec.kind === 'ribFoil' ? (
        <>
          <FoilAbove />
          <FoilSide />
          {spec.paper && <FoilPaper />}
        </>
      ) : (
        <>
          <ProbeSide foil={spec.foil} />
          <ProbeAbove single={spec.single} foil={spec.foil} />
        </>
      )}
    </div>
  );
}
