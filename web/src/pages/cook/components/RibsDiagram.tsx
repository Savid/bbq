import type { JSX, ReactNode } from 'react';
import type { RibsDiagramSpec } from '@/lib/guide/ribsdiagram';
import { BAND_MARKS, bandHandleX, NUDGED } from '@/components/Graphics/KettleStage/geometry';
import { OneTouchBand } from '@/components/Graphics/KettleStage/band';
import { Panel, Tag } from './DiagramParts';
import type { Point } from './hamSolid';
import { line, thin } from './diagramStyle';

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

/** A foil tray side on: the doubled strip under an end, its edges turned up the sides, the top left bare. */
function Tray({ x, y, w, h }: { x: number; y: number; w: number; h: number }): JSX.Element {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} {...line} className="fill-art-foil stroke-art-ink" />
      <path d={`M${x + 3} ${y + 3}H${x + w - 3}`} {...thin} className="stroke-art-cut" opacity={0.5} />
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
    <Panel title="From above: a foil tray under the end by the beads" height={262}>
      <rect x={40} y={30} width={280} height={110} rx={8} {...line} className="fill-art-water stroke-art-ink" />
      <SnakeArc cy={-300} r0={478} rows={3} x0={14} x1={348} />
      {RIB_X.map(x => (
        <g key={x}>
          <rect x={x + 16} y={36} width={14} height={18} rx={7} {...thin} className="fill-art-bone stroke-art-cut" />
          <rect x={x - 5} y={140} width={56} height={60} rx={4} {...line} className="fill-art-foil stroke-art-ink" />
          <rect
            x={x}
            y={48}
            width={46}
            height={146}
            rx={9}
            {...line}
            className="fill-doneness-medium-rare stroke-art-ink"
          />
        </g>
      ))}
      <Tag x={8} y={22} to={[150, 92]} tone="dont">
        No foil over the water
      </Tag>
      <Tag x={60} y={254} to={[296, 176]} tone="do">
        Foil under the end, rim showing
      </Tag>
    </Panel>
  );
}

function FoilSide(): JSX.Element {
  return (
    <Panel title="Side on: a doubled strip under, edges up" height={226}>
      <Grate y={150} />
      {[236, 255, 274, 293, 312, 331, 350].map(x => (
        <Bead key={x} x={x} y={176} />
      ))}
      {[245, 264, 283, 302, 321, 340].map(x => (
        <Bead key={x} x={x} y={161} />
      ))}
      <path d="M226 58V204" {...thin} strokeDasharray="4 4" className="stroke-art-ink" />
      <RibSide x={56} y={150} len={246} />
      <Tray x={206} y={124} w={104} h={30} />
      <Tag x={8} y={26} to={[226, 64]}>
        The beads stop here
      </Tag>
      <Tag x={352} y={60} to={[270, 112]} align="end">
        Top left bare
      </Tag>
      <Tag x={8} y={216} to={[262, 152]} tone="do">
        Under the end, edges turned up
      </Tag>
    </Panel>
  );
}

function FoilPaper(): JSX.Element {
  return (
    <Panel title="At the wrap: paper first, then back on its tray" height={132}>
      <Grate y={78} />
      <RibSide x={56} y={78} len={246} paper />
      <Tray x={206} y={54} w={110} h={28} />
      <Tag x={8} y={122} to={[262, 82]} tone="do">
        Same end, back on its tray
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
    <Panel title="In from the end away from the beads" height={222}>
      <Grate y={150} />
      <SnakeSide x={foil ? 236 : 316} y={150} />
      <RibSide x={56} y={150} len={246} />
      {foil && <Tray x={206} y={124} w={104} h={30} />}
      <Wireless x={178} y={124} len={128} />
      <Tag x={8} y={26} to={[64, 121]}>
        Engraved line inside the meat
      </Tag>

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
  for (const rr of [r - 12, r - 27, r - 42]) {
    const n = Math.round((((270 * Math.PI) / 180) * rr) / 15);
    for (let i = 0; i <= n; i++) {
      const a = ((-45 + (270 * i) / n) * Math.PI) / 180;
      beads.push(<Bead key={`${rr}-${i}`} x={cx + rr * Math.cos(a)} y={cy + rr * Math.sin(a)} r={7} hot={i < 3} />);
    }
  }
  // Single ribs side by side, or one rack across the same space; a probe in each rib, or in the rack's middle.
  const pieces: [number, number][] = single ? [-30, -10, 10, 30].map(dx => [dx, 16]) : [[0, 78]];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} {...line} className="fill-surface stroke-art-ink" />
      {beads}
      <rect x={cx - 48} y={cy - 40} width={96} height={80} rx={6} {...thin} className="fill-art-water stroke-art-ink" />
      {pieces.map(([dx, w]) => (
        <g key={dx}>
          {foil && (
            <rect
              x={cx + dx - w / 2 - 3}
              y={cy + 38}
              width={w + 6}
              height={27}
              rx={3}
              {...thin}
              className="fill-art-foil stroke-art-ink"
            />
          )}
          <rect
            x={cx + dx - w / 2}
            y={cy - 36}
            width={w}
            height={foil ? 98 : 84}
            rx={6}
            {...thin}
            className="fill-doneness-medium-rare stroke-art-ink"
          />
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

/* ---------- Vents ---------- */

/** Scale of the band in the vents panel, and where its top left sits. */
const BAND_K = 1.95;
const BAND_AT: Point = [16, 64];
const onBand = (x: number): number => BAND_AT[0] + BAND_K * x;

function BandPanel(): JSX.Element {
  const [from, to] = [onBand(bandHandleX(0)), onBand(bandHandleX(NUDGED))];
  const below = BAND_AT[1] + 96 * BAND_K;
  return (
    <Panel title="The bottom vents: open, then a nudge towards smoke" height={320}>
      <Tag x={8} y={24} tone="do">
        Start at open, then half way to smoke
      </Tag>
      {(
        [
          ['shut', BAND_MARKS.shut],
          ['smoke', BAND_MARKS.smoke],
          ['open', BAND_MARKS.open],
          ['sweep ash', BAND_MARKS.clean],
        ] as const
      ).map(([word, x]) => (
        <Tag key={word} x={onBand(x)} y={56} align="middle">
          {word}
        </Tag>
      ))}
      <g transform={`translate(${BAND_AT[0]} ${BAND_AT[1]}) scale(${BAND_K})`}>
        <OneTouchBand vents={NUDGED} from={0} />
      </g>
      <path d={`M${from} ${below}H${to + 6}`} {...line} className="stroke-foreground" />
      <path d={`M${to} ${below}l7-4.5v9z`} className="fill-foreground" />
      <text x={180} y={below + 26} textAnchor="middle" fontSize={13} className="fill-muted font-mono">
        faint: at open · solid: nudged
      </text>
      <Tag x={8} y={310} tone="dont">
        Past smoke is shut: the fire goes out
      </Tag>
    </Panel>
  );
}

/** A ring sector round (cx, cy), from angle a0 to a1 in degrees, between radii r0 and r1. */
function sector(cx: number, cy: number, a0: number, a1: number, r0: number, r1: number): string {
  const p = (a: number, r: number): string =>
    `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `M${p(a0, r0)}L${p(a0, r1)}A${r1} ${r1} 0 0 1 ${p(a1, r1)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z`;
}

/** The bowl's bottom from above: its three vents, and the One-Touch blades `turn` degrees round from clear of them. */
function Blades({ cx, cy, turn }: { cx: number; cy: number; turn: number }): JSX.Element {
  return (
    <g>
      <circle cx={cx} cy={cy} r={46} {...line} className="fill-surface stroke-art-ink" />
      {[-90, 30, 150].map(a => (
        <path key={a} d={sector(cx, cy, a - 22, a + 22, 12, 36)} className="fill-art-ink" />
      ))}
      {[-90, 30, 150].map(a => (
        <path
          key={a}
          d={sector(cx, cy, a + 38 - turn, a + 82 - turn, 11, 38)}
          {...thin}
          className="fill-art-fill-strong stroke-art-ink"
        />
      ))}
      <circle cx={cx} cy={cy} r={7} {...thin} className="fill-art-fill-strong stroke-art-ink" />
    </g>
  );
}

/** The lid vent from above: four holes, half covered by the damper when it's at half. */
function LidVent({ cx, cy, half }: { cx: number; cy: number; half: boolean }): JSX.Element {
  return (
    <g>
      <circle cx={cx} cy={cy} r={46} {...line} className="fill-art-fill stroke-art-ink" />
      <circle cx={cx} cy={cy} r={32} {...thin} className="fill-surface stroke-art-ink" />
      {[0, 90, 180, 270].map(a => {
        const [hx, hy] = [cx + 19 * Math.cos((a * Math.PI) / 180), cy + 19 * Math.sin((a * Math.PI) / 180)];
        return (
          <g key={a}>
            <circle cx={hx.toFixed(1)} cy={hy.toFixed(1)} r={8} className="fill-art-ink" />
            {half && (
              <path
                d={`M${(hx - 8.5).toFixed(1)} ${hy.toFixed(1)}a8.5 8.5 0 0 1 17 0z`}
                transform={`rotate(${a} ${hx.toFixed(1)} ${hy.toFixed(1)})`}
                {...thin}
                className="fill-art-fill-strong stroke-art-ink"
              />
            )}
          </g>
        );
      })}
      <rect x={cx + 32} y={cy - 6} width={18} height={12} rx={4} {...thin} className="fill-art-ink stroke-art-ink" />
    </g>
  );
}

function InsidePanel({ lid }: { lid: 'open' | 'half' }): JSX.Element {
  return (
    <Panel title="What that does inside, and the lid vent" height={176}>
      <Blades cx={62} cy={70} turn={0} />
      <Blades cx={180} cy={70} turn={NUDGED * 40} />
      <LidVent cx={298} cy={70} half={lid === 'half'} />
      <Tag x={62} y={142} align="middle">
        Open
      </Tag>
      <Tag x={180} y={142} align="middle">
        Nudged
      </Tag>
      <Tag x={298} y={142} align="middle">
        {lid === 'half' ? 'Lid vent half' : 'Lid vent open'}
      </Tag>
      <text x={180} y={166} textAnchor="middle" fontSize={13} className="fill-muted font-mono">
        dark: open vent · grey: blade
      </text>
    </Panel>
  );
}

const LABEL_VENTS =
  'The One-Touch band from the front, marked left to right: a solid oval for shut, wavy lines for smoke, a grate with air through it for open, and an arrow to the bucket for sweeping ash. Start with the handle at open, then nudge it a little left towards smoke, so the blades partly cover the vents in the bowl. Past smoke is shut, which puts the fire out.';

const LABEL_FOIL =
  'Sit the end of each rib that lies over or beside the snake on a doubled strip of foil, about a hand wide, with its edges turned up the sides like a small tray, running in past where the beads stop. The top stays bare for the smoke, and so do ends over the water or the gap.';
const LABEL_PROBE =
  'Push a wireless probe in from the rib’s end away from the beads until its engraved line is inside the meat, tip in the middle, off the bone, with its handle over the water or the gap, never over the beads. The base sits beside the kettle, not on it.';

/* ---------- Wrap ---------- */

/** The paper in a wrap sketch, and the rib or rack on it near the edge closest to you. */
const SHEET = { x: 14, y: 22, w: 112, h: 100 } as const;
const piece = (single: boolean): { x: number; y: number; w: number; h: number } =>
  single ? { x: 40, y: 94, w: 56, h: 22 } : { x: 34, y: 74, w: 68, h: 42 };

/** A probe's end out of the meat along +x from (x, y): bare metal, then the dark handle. */
function ProbeOut({ x, y }: { x: number; y: number }): JSX.Element {
  return (
    <g>
      <rect x={x} y={y - 2} width={18} height={4} {...thin} className="fill-art-foil stroke-art-cut" />
      <rect x={x + 18} y={y - 5.5} width={26} height={11} rx={5} {...line} className="fill-art-ink stroke-art-ink" />
    </g>
  );
}

/** The meat from above: one rib, or a rack with its bones showing as seams. */
function MeatTop({ single }: { single: boolean }): JSX.Element {
  const m = piece(single);
  return (
    <g>
      <rect
        x={m.x}
        y={m.y}
        width={m.w}
        height={m.h}
        rx={6}
        {...line}
        className="fill-doneness-medium-rare stroke-art-ink"
      />
      {!single &&
        [1, 2, 3].map(i => (
          <path
            key={i}
            d={`M${m.x + 4} ${m.y + (m.h * i) / 4}H${m.x + m.w - 4}`}
            {...thin}
            strokeDasharray="3 3"
            className="stroke-art-cut"
          />
        ))}
    </g>
  );
}

const Sheet = (): JSX.Element => (
  <rect x={SHEET.x} y={SHEET.y} width={SHEET.w} height={SHEET.h} {...thin} className="fill-art-food stroke-art-ink" />
);

/** One numbered sketch in the wrap grid, with its caption in two lines under it. */
function WrapCell({
  n,
  x,
  y,
  lines,
  children,
}: {
  n: number;
  x: number;
  y: number;
  lines: [string, string];
  children: ReactNode;
}): JSX.Element {
  return (
    <g transform={`translate(${x} ${y})`}>
      {children}
      <circle cx={10} cy={10} r={10} className="fill-foreground" />
      <text x={10} y={14.5} textAnchor="middle" fontSize={13} className="fill-surface font-sans font-semibold">
        {n}
      </text>
      {lines.map((t, i) => (
        <text key={t} x={4} y={148 + i * 17} fontSize={14} className="fill-foreground font-sans font-semibold">
          {t}
        </text>
      ))}
    </g>
  );
}

function WrapSteps({ single }: { single: boolean }): JSX.Element {
  const m = piece(single);
  const py = m.y + m.h / 2;
  const flapY = m.y - 14;
  return (
    <Panel title={single ? 'Wrapping a rib with its probe in' : 'Wrapping the rack with its probe in'} height={366}>
      <WrapCell n={1} x={4} y={4} lines={['Bone side down, near', 'edge; handle off the side']}>
        <Sheet />
        <MeatTop single={single} />
        <ProbeOut x={m.x + m.w} y={py} />
      </WrapCell>
      <WrapCell n={2} x={182} y={4} lines={['Near edge over the top,', 'pulled snug']}>
        <Sheet />
        <MeatTop single={single} />
        <rect
          x={SHEET.x}
          y={flapY}
          width={SHEET.w}
          height={SHEET.y + SHEET.h - flapY}
          {...line}
          className="fill-art-food stroke-art-ink"
        />
        <rect
          x={m.x}
          y={m.y}
          width={m.w}
          height={m.h}
          rx={6}
          {...thin}
          strokeDasharray="4 3"
          className="fill-none stroke-art-ink-soft"
        />
        <path d={`M${SHEET.x + 4} ${flapY + 3}H${SHEET.x + SHEET.w - 4}`} {...thin} className="stroke-art-ink-soft" />
        <path
          d={`M8 ${SHEET.y + SHEET.h}c-8-10-8-30 0-${SHEET.y + SHEET.h - flapY - 6}`}
          {...line}
          className="fill-none stroke-foreground"
        />
        <path d={`M8 ${flapY + 6}l-5 6h10z`} className="fill-foreground" />
        <ProbeOut x={m.x + m.w} y={py} />
      </WrapCell>
      <WrapCell n={3} x={4} y={186} lines={['Fold in the other side,', 'roll it away from you']}>
        <Sheet />
        <rect
          x={SHEET.x}
          y={flapY}
          width={SHEET.w}
          height={SHEET.y + SHEET.h - flapY}
          {...line}
          className="fill-art-food stroke-art-ink"
        />
        <path
          d={`M${SHEET.x} ${SHEET.y}H${m.x - 4}V${SHEET.y + SHEET.h}H${SHEET.x}z`}
          {...line}
          className="fill-art-fill-strong stroke-art-ink"
        />
        <path d={`M${SHEET.x + 4} ${flapY + 3}H${SHEET.x + SHEET.w - 4}`} {...thin} className="stroke-art-ink-soft" />
        <path d={`M${m.x + m.w / 2} ${flapY - 8}V${SHEET.y + 6}`} {...line} className="stroke-foreground" />
        <path d={`M${m.x + m.w / 2} ${SHEET.y}l-6 8h12z`} className="fill-foreground" />
        <ProbeOut x={m.x + m.w} y={py} />
      </WrapCell>
      <WrapCell n={4} x={182} y={186} lines={['Pinch round the probe,', 'handle outside']}>
        <rect
          x={m.x - 6}
          y={m.y - 30}
          width={m.w + 12}
          height={m.h + 16}
          rx={6}
          {...line}
          className="fill-art-food stroke-art-ink"
        />
        {[0.33, 0.66].map(f => (
          <path
            key={f}
            d={`M${m.x} ${m.y - 30 + (m.h + 16) * f}H${m.x + m.w}`}
            {...thin}
            className="stroke-art-ink-soft"
          />
        ))}
        <path
          d={`M${m.x + m.w + 6} ${m.y - 26}L${m.x + m.w + 18} ${py - 30 + 8 - 4}V${py - 30 + 8 + 4}L${m.x + m.w + 6} ${m.y - 30 + m.h + 12}`}
          {...line}
          className="fill-art-food stroke-art-ink"
        />
        <ProbeOut x={m.x + m.w + 18} y={py - 22} />
      </WrapCell>
    </Panel>
  );
}

function WrapBack({ single }: { single: boolean }): JSX.Element {
  const h = single ? 40 : 52;
  return (
    <Panel title="5. Back on the grate, seam underneath" height={176}>
      <Grate y={120} />
      <SnakeSide x={262} y={120} />
      <rect x={110} y={120 - h} width={140} height={h} rx={8} {...line} className="fill-art-food stroke-art-ink" />
      <path d={`M120 ${120 - h * 0.4}H240`} {...thin} className="stroke-art-ink-soft" />
      <path d="M150 117H210" strokeWidth={2.4} strokeDasharray="5 3" className="stroke-art-ink" />
      <g transform={`translate(110 ${120 - h / 2}) scale(-1 1)`}>
        <ProbeOut x={0} y={0} />
      </g>
      <Tag x={8} y={26} to={[79, 120 - h / 2]} tone="do">
        Handle away from the beads
      </Tag>
      <Tag x={8} y={166} to={[180, 119]}>
        Seam underneath, bone down
      </Tag>
    </Panel>
  );
}

const LABEL_WRAP =
  'Wrapping in butcher paper with the probe left in: 1, the meat bone side down near the edge of the paper closest to you, the probe handle pointing off the side; 2, the near edge folded over the top and pulled snug; 3, the side without the probe folded in, then rolled away from you; 4, the paper pinched round the probe so the handle stays outside; 5, back on the grate seam side down, the handle away from the beads.';

/** The picture for one of the short ribs' hands-on steps. */
export function RibsDiagram({ spec }: { spec: RibsDiagramSpec }): JSX.Element {
  return (
    <div
      role="img"
      aria-label={
        spec.kind === 'ribFoil'
          ? LABEL_FOIL
          : spec.kind === 'ribProbe'
            ? LABEL_PROBE
            : spec.kind === 'ribVents'
              ? LABEL_VENTS
              : LABEL_WRAP
      }
      className="overflow-hidden rounded-lg border border-border bg-surface pb-2"
    >
      {spec.kind === 'ribFoil' && (
        <>
          <FoilAbove />
          <FoilSide />
          {spec.paper && <FoilPaper />}
        </>
      )}
      {spec.kind === 'ribProbe' && (
        <>
          <ProbeSide foil={spec.foil} />
          <ProbeAbove single={spec.single} foil={spec.foil} />
        </>
      )}
      {spec.kind === 'ribVents' && (
        <>
          <BandPanel />
          <InsidePanel lid={spec.lid} />
        </>
      )}
      {spec.kind === 'ribWrap' && (
        <>
          <WrapSteps single={spec.single} />
          <WrapBack single={spec.single} />
        </>
      )}
    </div>
  );
}
