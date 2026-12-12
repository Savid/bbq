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

const tileClasses =
  'flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border border-border bg-surface px-1 py-1.5 text-center hover:bg-sunken has-checked:border-accent has-checked:bg-sunken has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus';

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

/** One question as a row of tiles, one per answer: a radio group, so arrows move between them. */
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
  const cols = question.options.length;
  return (
    <fieldset className="border-t border-border p-3 first:border-t-0">
      <legend className="float-left mb-2 text-secondary font-medium">{question.label}</legend>
      <div
        className={clsx(
          'clear-left grid gap-1.5',
          cols === 2 && 'grid-cols-2',
          cols === 3 && 'grid-cols-3',
          cols === 4 && 'grid-cols-4',
          cols >= 5 && 'grid-cols-5'
        )}
      >
        {question.options.map(option => (
          <label key={option.value} className={tileClasses}>
            <input
              type="radio"
              name={nameId}
              value={option.value}
              checked={value === option.value}
              onChange={() => onAnswer(option.value)}
              className="sr-only"
            />
            <Picture question={question} option={option} />
            <span className={clsx('text-secondary', value === option.value ? 'font-semibold' : 'font-medium')}>
              {option.label}
            </span>
            {option.note && <span className="font-mono text-micro text-muted">{option.note}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Start now, or eat at a time: the run sheet's clock follows. */
function WhenRow({ when, onWhen, finish }: { when: When; onWhen: (w: When) => void; finish: string }): JSX.Element {
  const id = useId();
  const time = when.mode === 'at' ? when.time : '18:30';
  return (
    <fieldset className="border-t border-border p-3">
      <legend className="float-left mb-2 text-secondary font-medium">When?</legend>
      <div className="clear-left flex flex-wrap items-center gap-1.5">
        <div role="group" aria-label="When" className="grid flex-1 grid-cols-2 gap-1.5">
          <button
            type="button"
            aria-pressed={when.mode === 'now'}
            onClick={() => onWhen({ mode: 'now' })}
            className={clsx(
              'h-11 rounded-md border px-2 text-secondary',
              when.mode === 'now'
                ? 'border-accent bg-sunken font-semibold ring-1 ring-accent'
                : 'border-border bg-surface font-medium hover:bg-sunken'
            )}
          >
            Start now
          </button>
          <button
            type="button"
            aria-pressed={when.mode === 'at'}
            onClick={() => onWhen({ mode: 'at', time })}
            className={clsx(
              'h-11 rounded-md border px-2 text-secondary',
              when.mode === 'at'
                ? 'border-accent bg-sunken font-semibold ring-1 ring-accent'
                : 'border-border bg-surface font-medium hover:bg-sunken'
            )}
          >
            Set a time
          </button>
        </div>
        {when.mode === 'at' && (
          <div className="flex w-full items-center gap-2">
            <label htmlFor={id} className="text-secondary text-muted">
              {finish} at
            </label>
            <input
              id={id}
              type="time"
              value={when.time}
              onChange={e => {
                if (parseTime(e.target.value) !== undefined) onWhen({ mode: 'at', time: e.target.value });
              }}
              className="h-11 flex-1 rounded-md border border-border-strong bg-surface px-2 font-mono text-title"
            />
          </div>
        )}
      </div>
    </fieldset>
  );
}

/**
 * The cook's docket: only the questions that change the cook, each a row of
 * tiles, then when it's for. Every answer re-prints the numbers under it.
 */
export function Docket({ cook, questions, answers, onAnswer, when, onWhen, plan }: DocketProps): JSX.Element {
  const first = plan.steps[fireStep(cook)];
  const timeReadout =
    when.mode === 'at'
      ? { label: 'Light up at', value: first?.label ?? '', day: first?.day ?? 0 }
      : { label: `${cook.finish} about`, value: plan.finish.label, day: plan.finish.day };

  return (
    <section aria-label="Your cook" className="overflow-hidden rounded-lg border border-border bg-surface">
      {questions.map(q => (
        <Ask key={q.key} question={q} value={pick(q, answers)} onAnswer={v => onAnswer(q.key, v)} />
      ))}
      <WhenRow when={when} onWhen={onWhen} finish={cook.finish} />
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
        </div>
      </dl>
    </section>
  );
}
