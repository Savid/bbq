import { useId, type JSX, type ReactNode } from 'react';
import clsx from 'clsx';
import { SteakSection } from '@/components/Graphics/SteakSection';
import { fireStep, pick, type Answers, type Cook, type Option, type Question } from '@/lib/guide/cooks';
import { parseTime, type Schedule, type When } from '@/lib/guide/planner';
import { STEAK_DONENESS } from '@/lib/guide/steak';
import {
  ChopArt,
  ClockArt,
  CoalPlan,
  CoatArt,
  HamArt,
  HamGlazeArt,
  PieceArt,
  PorkCutArt,
  QuestionArt,
  RoastArt,
} from './QuestionArt';
import { Ticker } from './Ticker';

interface DocketProps {
  cook: Cook;
  questions: readonly Question[];
  answers: Answers;
  onAnswer: (key: string, value: string) => void;
  when: When;
  onWhen: (when: When) => void;
  plan: Schedule;
}

/** What a segment shows: its answer, and what that answer gives. Laid out the same under the thumb and over it. */
const faceClasses =
  'flex min-h-11 flex-col items-center justify-center gap-px border-l px-1.5 py-1 text-center first:border-l-0';

/** One answer in a segmented control: the radio is hidden and the whole segment is the target. */
const segmentClasses = clsx(faceClasses, 'cursor-pointer border-border font-medium hover:bg-sunken');

/** The button version, for the start-now or set-a-time switch. */
const switchFaceClasses =
  'flex h-11 items-center justify-center border-l px-1 text-caption whitespace-nowrap first:border-l-0';
const switchClasses = clsx(switchFaceClasses, 'border-border font-medium hover:bg-sunken');

/*
 * The thumb is a window onto a filled copy of the answers, as wide as one
 * answer and set at the picked one's place; the copy inside is set back by as
 * many answers, so it lines up with the row under it. Picking another answer
 * slides both, and the text turns over exactly where the thumb is.
 */
const windowClasses: Readonly<Record<number, readonly string[]>> = {
  2: ['left-0', 'left-1/2'],
  3: ['left-0', 'left-1/3', 'left-2/3'],
  4: ['left-0', 'left-1/4', 'left-1/2', 'left-3/4'],
  5: ['left-0', 'left-1/5', 'left-2/5', 'left-3/5', 'left-4/5'],
};
const windowWidthClasses: Readonly<Record<number, string>> = { 2: 'w-1/2', 3: 'w-1/3', 4: 'w-1/4', 5: 'w-1/5' };
const copyLeftClasses = ['left-0', '-left-full', '-left-2/1', '-left-3/1', '-left-4/1'];
const copyWidthClasses: Readonly<Record<number, string>> = { 2: 'w-2/1', 3: 'w-3/1', 4: 'w-4/1', 5: 'w-5/1' };
const slideClasses = 'motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-spring';

/*
 * Answers laid out in rows of three: the thumb moves down as well as across.
 * Its window is exactly one cell, so the copy inside is set back by whole
 * cells, and a border in the track's colour over it draws the thumb's inset.
 */
const GRID_COLUMNS = 3;
const gridClasses = 'grid-cols-3 auto-rows-fr';
const gridCellClasses = 'nth-[3n+1]:border-l-0 nth-[n+4]:border-t';
const windowTopClasses: Readonly<Record<number, readonly string[]>> = {
  2: ['top-0', 'top-1/2'],
  3: ['top-0', 'top-1/3', 'top-2/3'],
};
const windowHeightClasses: Readonly<Record<number, string>> = { 2: 'h-1/2', 3: 'h-1/3' };
const copyTopClasses = ['top-0', '-top-full', '-top-2/1'];
const copyHeightClasses: Readonly<Record<number, string>> = { 2: 'h-2/1', 3: 'h-3/1' };

/** A segmented control: its answers in a row, and the thumb over the picked one. */
function Track({
  label,
  index,
  count,
  rows = 1,
  grid,
  className,
  faces,
  children,
}: {
  /** Names the control as a group, when nothing round it does. */
  label?: string;
  index: number;
  count: number;
  /** More than one row: the answers sit in rows of three. */
  rows?: number;
  /** How the answers sit in the row. */
  grid: string;
  className: string;
  /** The answers again, as they look picked. */
  faces: ReactNode;
  children: ReactNode;
}): JSX.Element {
  const at = Math.max(index, 0);
  const inRows = rows > 1;
  const column = inRows ? at % GRID_COLUMNS : at;
  const row = inRows ? Math.floor(at / GRID_COLUMNS) : 0;
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className={clsx(
        'relative grid overflow-hidden rounded-md border border-border-strong bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
        grid,
        className
      )}
    >
      {children}
      <div
        aria-hidden="true"
        className={clsx(
          'pointer-events-none absolute overflow-hidden rounded-md',
          inRows
            ? [
                windowClasses[GRID_COLUMNS]?.[column],
                windowWidthClasses[GRID_COLUMNS],
                windowTopClasses[rows]?.[row],
                windowHeightClasses[rows],
              ]
            : ['inset-y-0 border-2 border-transparent', windowClasses[count]?.[at], windowWidthClasses[count]],
          slideClasses
        )}
      >
        <div
          className={clsx(
            'absolute grid bg-foreground text-background',
            inRows
              ? [copyLeftClasses[column], copyTopClasses[row], copyWidthClasses[GRID_COLUMNS], copyHeightClasses[rows]]
              : ['-inset-y-0.5', copyLeftClasses[at], copyWidthClasses[count]],
            slideClasses,
            grid
          )}
        >
          {faces}
        </div>
        {inRows && <div className="absolute inset-0 rounded-md border-2 border-surface" />}
      </div>
    </div>
  );
}

/** A question's label, with the drawing of its answer under it. */
function Label({ id, children, art }: { id?: string; children: ReactNode; art?: ReactNode }): JSX.Element {
  return (
    <span className="flex w-24 shrink-0 flex-col gap-1">
      <span id={id} className="text-caption font-medium text-muted">
        {children}
      </span>
      {art}
    </span>
  );
}

/** A slab of steak drawn to scale, side on and seared, measured off on the right: 1 cm is 4.4 units. */
function Slab({ cm }: { cm: number }): JSX.Element {
  const h = cm * 4.4;
  const top = 23 - h;
  return (
    <svg viewBox="0 0 48 24" aria-hidden="true" className="h-6 w-12">
      <rect x="1" y={top} width="38" height={h} rx={h * 0.25} className="fill-doneness-crust" />
      <rect x="3" y={top + 2} width="34" height={h - 4} rx={h * 0.2} className="fill-doneness-medium-rare" />
      <rect x="1" y={top} width="38" height={h} rx={h * 0.25} strokeWidth={1.25} className="fill-none stroke-art-ink" />
      <path d={`M44 ${top}v${h}M42 ${top}h4M42 23h4`} strokeWidth={1} className="fill-none stroke-art-ink-soft" />
    </svg>
  );
}

function Picture({
  question,
  option,
  picked,
}: {
  question: Question;
  option: Option;
  picked: boolean;
}): JSX.Element | null {
  if (question.look === 'thickness') return <Slab cm={Number(option.value)} />;
  if (question.look === 'doneness') {
    // A steak's doneness by name; pork's by the temperature it comes off at.
    const celsius = STEAK_DONENESS.find(s => s.value === option.value)?.final ?? Number(option.value);
    return Number.isFinite(celsius) ? <SteakSection celsius={celsius} className="w-full max-w-16" /> : null;
  }
  if (question.look === 'fire') return <CoalPlan layout={option.value} lit={picked} />;
  if (question.look === 'chop') return <ChopArt chop={option.value} />;
  if (question.look === 'piece') return <PieceArt cut={option.value} />;
  if (question.look === 'coat') return <CoatArt coat={option.value} />;
  if (question.look === 'porkCut') return <PorkCutArt cut={option.value} />;
  if (question.look === 'roast') return <RoastArt value={option.value} />;
  if (question.look === 'ham') return <HamArt kg={Number(option.value)} />;
  if (question.look === 'hamGlaze') return <HamGlazeArt glaze={option.value} />;
  return null;
}

/** An answer's picture, label and note. */
function Face({ question, option, picked }: { question: Question; option: Option; picked: boolean }): JSX.Element {
  return (
    <>
      <Picture question={question} option={option} picked={picked} />
      <span className="text-caption">{option.label}</span>
      {option.note && (
        <span className={clsx('font-mono text-micro', picked ? 'text-background' : 'text-muted')}>{option.note}</span>
      )}
    </>
  );
}

/** A question that needs the whole width under its label: more than two answers, or answers drawn as pictures. */
const isWide = (question: Question): boolean => question.options.length > 2 || question.look !== undefined;

/**
 * One question as a segmented control, one segment per answer with what it
 * gives under it: a radio group, so arrows move between them.
 */
function Ask({
  question,
  value,
  onAnswer,
}: {
  question: Question;
  value: string;
  onAnswer: (v: string) => void;
}): JSX.Element {
  const nameId = useId();
  const wide = isWide(question);
  // Too many answers for one row go in rows of three.
  const rows = question.columns ? Math.ceil(question.options.length / GRID_COLUMNS) : 1;
  const cell = rows > 1 ? gridCellClasses : undefined;
  return (
    <div
      role="group"
      aria-labelledby={`${nameId}-label`}
      className={clsx('flex gap-x-3 gap-y-1 motion-safe:animate-settle', wide ? 'flex-col' : 'items-center')}
    >
      <Label
        id={`${nameId}-label`}
        art={
          question.art && <QuestionArt art={question.art} picked={question.options.findIndex(o => o.value === value)} />
        }
      >
        {question.label}
      </Label>
      <Track
        index={question.options.findIndex(o => o.value === value)}
        count={question.options.length}
        rows={rows}
        grid={rows > 1 ? gridClasses : 'auto-cols-fr grid-flow-col'}
        className="min-w-0 flex-1"
        faces={question.options.map(option => (
          <span key={option.value} className={clsx(faceClasses, cell, 'border-transparent font-semibold')}>
            <Face question={question} option={option} picked />
          </span>
        ))}
      >
        {question.options.map(option => (
          <label key={option.value} className={clsx(segmentClasses, cell)}>
            <input
              type="radio"
              name={nameId}
              value={option.value}
              checked={value === option.value}
              onChange={() => onAnswer(option.value)}
              className="sr-only"
            />
            <Face question={question} option={option} picked={false} />
          </label>
        ))}
      </Track>
    </div>
  );
}

/** Start now, or eat at a time: the run sheet's clock follows. */
function WhenRow({
  when,
  onWhen,
  finish,
  minute,
}: {
  when: When;
  onWhen: (w: When) => void;
  finish: string;
  /** When the food's ready, minutes after midnight, for the clock. */
  minute: number;
}): JSX.Element {
  const id = useId();
  const time = when.mode === 'at' ? when.time : '18:30';
  return (
    <div className="flex items-center gap-x-3 motion-safe:animate-settle">
      <Label art={<ClockArt minute={minute} />}>When?</Label>
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        <Track
          label="When"
          index={when.mode === 'now' ? 0 : 1}
          count={2}
          grid="grid-cols-2"
          className="min-w-36 flex-1"
          faces={['Start now', 'Set a time'].map(face => (
            <span key={face} className={clsx(switchFaceClasses, 'border-transparent font-semibold')}>
              {face}
            </span>
          ))}
        >
          <button
            type="button"
            aria-pressed={when.mode === 'now'}
            onClick={() => onWhen({ mode: 'now' })}
            className={switchClasses}
          >
            Start now
          </button>
          <button
            type="button"
            aria-pressed={when.mode === 'at'}
            onClick={() => onWhen({ mode: 'at', time })}
            className={switchClasses}
          >
            Set a time
          </button>
        </Track>
        {when.mode === 'at' && (
          <div className="flex w-28 shrink-0 items-center motion-safe:animate-settle max-sm:flex-1">
            <label htmlFor={id} className="sr-only">
              {finish} at
            </label>
            <input
              id={id}
              type="time"
              value={when.time}
              onChange={e => {
                if (parseTime(e.target.value) !== undefined) onWhen({ mode: 'at', time: e.target.value });
              }}
              className="h-11 w-full min-w-0 rounded-md border border-border-strong bg-surface px-1.5 font-mono text-secondary"
            />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The cook's docket: only the questions that change the cook, each a row of
 * tiles, then when it's for. Every answer re-prints the numbers under it.
 */
export function Docket({ cook, questions, answers, onAnswer, when, onWhen, plan }: DocketProps): JSX.Element {
  const fire = fireStep(cook);
  const first = plan.steps[fire];
  const prep = fire > 0 ? plan.steps[0] : undefined;
  const timeReadout =
    when.mode === 'at'
      ? { label: 'Light up at', value: first?.label ?? '', day: first?.day ?? 0 }
      : { label: `${cook.finish} about`, value: plan.finish.label, day: plan.finish.day };

  return (
    <section aria-label="Your cook" className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex flex-col gap-2 p-3">
        {questions.map(q => (
          <Ask key={q.key} question={q} value={pick(q, answers)} onAnswer={v => onAnswer(q.key, v)} />
        ))}
        <WhenRow when={when} onWhen={onWhen} finish={cook.finish} minute={plan.finish.minute} />
      </div>
      <dl
        aria-label="The numbers"
        aria-live="polite"
        className={clsx(
          'grid grid-cols-2 gap-px border-t border-border bg-border lg:grid-cols-2',
          cook.readouts.length === 3 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'
        )}
      >
        {cook.readouts.map(r => (
          <div key={r.label} className="bg-sunken px-3 py-2">
            <dt className="text-caption text-muted">{r.label}</dt>
            <dd
              className={clsx(
                'font-mono font-medium whitespace-nowrap',
                r.target ? 'text-display text-target' : 'text-heading'
              )}
            >
              <Ticker text={r.value} />
            </dd>
            {r.note && <dd className="text-caption text-muted">{r.note}</dd>}
          </div>
        ))}
        <div
          className={clsx(
            'bg-sunken px-3 py-2',
            cook.readouts.length % 2 === 0 && 'col-span-2 sm:col-span-1 lg:col-span-2'
          )}
        >
          <dt className="text-caption text-muted">{timeReadout.label}</dt>
          <dd className="font-mono text-heading font-medium">
            <Ticker text={timeReadout.value} />
            {timeReadout.day !== 0 && (
              <span className="block font-sans text-caption font-normal text-warn">
                {timeReadout.day < 0 ? 'the day before' : 'tomorrow'}
              </span>
            )}
          </dd>
          {prep && when.mode === 'at' && (
            <dd className="text-caption text-muted">
              Prep from{' '}
              <span className="font-mono text-foreground">
                <Ticker text={prep.label} />
              </span>
              {prep.day < 0 && <span className="text-warn"> the day before</span>}
              {prep.day > 0 && <span className="text-warn"> tomorrow</span>}
            </dd>
          )}
        </div>
      </dl>
    </section>
  );
}
