import { useId, type JSX } from 'react';
import clsx from 'clsx';
import { SteakSection } from '@/components/Graphics/SteakSection';
import { fireStep, pick, type Answers, type Cook, type Option, type Question } from '@/lib/guide/cooks';
import { parseTime, type Schedule, type When } from '@/lib/guide/planner';
import { STEAK_DONENESS } from '@/lib/guide/steak';

interface DocketProps {
  cook: Cook;
  questions: readonly Question[];
  answers: Answers;
  onAnswer: (key: string, value: string) => void;
  when: When;
  onWhen: (when: When) => void;
  plan: Schedule;
}

/** One answer in a segmented control: the radio is hidden, the whole segment is the target, and the picked one is filled. */
const segmentClasses =
  'group flex min-h-11 cursor-pointer flex-col items-center justify-center gap-px border-l border-border px-1.5 py-1 text-center first:border-l-0 hover:bg-sunken has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus';

/** The button version, for the start-now or set-a-time switch. */
const switchClasses =
  'flex h-11 items-center justify-center border-l border-border px-1 text-caption whitespace-nowrap first:border-l-0 aria-pressed:bg-foreground aria-pressed:font-semibold aria-pressed:text-background not-aria-pressed:font-medium not-aria-pressed:hover:bg-sunken';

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

function Picture({ question, option }: { question: Question; option: Option }): JSX.Element | null {
  if (question.look === 'thickness') return <Slab cm={Number(option.value)} />;
  if (question.look === 'doneness') {
    const d = STEAK_DONENESS.find(s => s.value === option.value);
    return d ? <SteakSection celsius={d.final} className="w-full max-w-16" /> : null;
  }
  return null;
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
  return (
    <div
      role="group"
      aria-labelledby={`${nameId}-label`}
      className={clsx('flex gap-x-3 gap-y-1', wide ? 'flex-col' : 'items-center')}
    >
      <span id={`${nameId}-label`} className="w-24 shrink-0 text-caption font-medium text-muted">
        {question.label}
      </span>
      <div className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col overflow-hidden rounded-md border border-border-strong bg-surface">
        {question.options.map(option => (
          <label key={option.value} className={segmentClasses}>
            <input
              type="radio"
              name={nameId}
              value={option.value}
              checked={value === option.value}
              onChange={() => onAnswer(option.value)}
              className="sr-only"
            />
            <Picture question={question} option={option} />
            <span className={clsx('text-caption', value === option.value ? 'font-semibold' : 'font-medium')}>
              {option.label}
            </span>
            {option.note && (
              <span className="font-mono text-micro text-muted group-has-checked:text-background">{option.note}</span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

/** Start now, or eat at a time: the run sheet's clock follows. */
function WhenRow({ when, onWhen, finish }: { when: When; onWhen: (w: When) => void; finish: string }): JSX.Element {
  const id = useId();
  const time = when.mode === 'at' ? when.time : '18:30';
  return (
    <div className="flex items-center gap-x-3">
      <span className="w-24 shrink-0 text-caption font-medium text-muted">When?</span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        <div
          role="group"
          aria-label="When"
          className="grid min-w-36 flex-1 grid-cols-2 overflow-hidden rounded-md border border-border-strong bg-surface"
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
        </div>
        {when.mode === 'at' && (
          <div className="flex w-28 shrink-0 items-center max-sm:flex-1">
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
        <WhenRow when={when} onWhen={onWhen} finish={cook.finish} />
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
              {r.value}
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
            {timeReadout.value}
            {timeReadout.day !== 0 && (
              <span className="block font-sans text-caption font-normal text-warn">
                {timeReadout.day < 0 ? 'the day before' : 'tomorrow'}
              </span>
            )}
          </dd>
          {prep && when.mode === 'at' && (
            <dd className="text-caption text-muted">
              Prep from <span className="font-mono text-foreground">{prep.label}</span>
              {prep.day < 0 && <span className="text-warn"> the day before</span>}
              {prep.day > 0 && <span className="text-warn"> tomorrow</span>}
            </dd>
          )}
        </div>
      </dl>
    </section>
  );
}
