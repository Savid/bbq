import { useId, type JSX, type ReactNode } from 'react';
import clsx from 'clsx';
import { SteakCut } from '@/components/Graphics/SteakCut';
import { COOKS, type Answers, type CookKey, type Question } from '@/lib/guide/cooks';
import { STEAK_DONENESS } from '@/lib/guide/doneness';
import { parseTime } from '@/lib/guide/schedule';

interface QuestionsProps {
  cook: CookKey;
  answers: Answers;
  /** "asap" or a time like "18:30". */
  eat: string;
  /** The cook's length in minutes, to suggest a time to eat. */
  total: number;
  onAnswer: (key: string, value: string) => void;
  onEat: (eat: string) => void;
}

const gridClasses = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  5: 'grid-cols-5',
} as const;

/** One choice as a card: a radio button, its label and hint, and a drawing when the question has one. */
function Option({
  name,
  checked,
  onChange,
  label,
  hint,
  tight = false,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  hint?: string;
  /** Five to a row: less padding, smaller type on a phone. */
  tight?: boolean;
  children?: ReactNode;
}): JSX.Element {
  return (
    <label
      className={clsx(
        'group relative flex min-h-11 cursor-pointer flex-col justify-center rounded-lg border bg-surface py-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
        tight ? 'px-1.5 sm:px-2.5' : 'px-2.5',
        checked
          ? 'border-accent before:absolute before:inset-0 before:rounded-lg before:ring-1 before:ring-accent'
          : 'border-border hover:border-border-strong'
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
      <span className={clsx('pr-4 font-medium', tight ? 'text-caption sm:text-secondary' : 'text-secondary')}>
        {label}
      </span>
      {hint && <span className={clsx('text-caption text-muted', tight && 'font-mono')}>{hint}</span>}
      <span
        aria-hidden="true"
        className={clsx(
          'absolute top-2 right-2 grid size-3.5 place-items-center rounded-full border',
          tight && 'max-sm:top-1.5 max-sm:right-1.5',
          checked ? 'border-accent' : 'border-border-strong'
        )}
      >
        {checked && <span className="size-2 rounded-full bg-accent" />}
      </span>
    </label>
  );
}

function Ask({
  question,
  answers,
  onAnswer,
}: {
  question: Question;
  answers: Answers;
  onAnswer: (key: string, value: string) => void;
}): JSX.Element {
  const nameId = useId();
  const count = Math.min(5, Math.max(2, question.choices.length)) as 2 | 3 | 4 | 5;
  const doneness = STEAK_DONENESS.find(d => d.key === answers.doneness) ?? STEAK_DONENESS[1];
  return (
    <fieldset>
      <legend className="text-secondary font-medium">{question.label}</legend>
      {question.note && <p className="text-caption text-muted">{question.note}</p>}
      <div className={clsx('mt-1.5 grid gap-1.5', gridClasses[count])}>
        {question.choices.map(choice => {
          const checked = answers[question.key] === choice.value;
          const look =
            question.look === 'thickness' ? (
              <SteakCut celsius={doneness?.aim ?? 54} thickness={Number(choice.value)} className="mb-1 w-full" />
            ) : question.look === 'doneness' ? (
              <SteakCut celsius={STEAK_DONENESS.find(d => d.key === choice.value)?.aim ?? 54} className="mb-1 w-full" />
            ) : null;
          return (
            <Option
              key={choice.value}
              name={nameId}
              checked={checked}
              onChange={() => onAnswer(question.key, choice.value)}
              label={choice.label}
              hint={choice.hint}
              tight={count === 5}
            >
              {look}
            </Option>
          );
        })}
      </div>
    </fieldset>
  );
}

/** "18:30", rounded up to the next quarter hour. */
function suggestTime(fromMs: number, minutes: number): string {
  const d = new Date(fromMs + minutes * 60_000);
  const m = Math.ceil((d.getHours() * 60 + d.getMinutes()) / 15) * 15;
  const h = Math.floor(m / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** What the docket asks: the cook's own questions, then when you eat. */
export function Questions({ cook, answers, eat, total, onAnswer, onEat }: QuestionsProps): JSX.Element {
  const def = COOKS[cook];
  const eatId = useId();
  const timeId = useId();
  const set = parseTime(eat) !== undefined;

  return (
    <div className="flex flex-col gap-5">
      {def.questions.map(q => (
        <Ask key={q.key} question={q} answers={answers} onAnswer={onAnswer} />
      ))}
      {def.eats && (
        <fieldset>
          <legend className="text-secondary font-medium">When do you eat?</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <Option
              name={eatId}
              checked={!set}
              onChange={() => onEat('asap')}
              label="When it’s ready"
              hint="light up now"
            />
            <Option
              name={eatId}
              checked={set}
              onChange={() => onEat(suggestTime(Date.now(), total + 30))}
              label="At a set time"
              hint="work back from dinner"
            />
          </div>
          {set && (
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor={timeId} className="text-secondary text-muted">
                Eating at
              </label>
              <input
                id={timeId}
                type="time"
                value={eat}
                onChange={e => {
                  if (parseTime(e.target.value) !== undefined) onEat(e.target.value);
                }}
                className="h-9 rounded-md border border-border-strong bg-surface px-2 font-mono text-body"
              />
            </div>
          )}
        </fieldset>
      )}
    </div>
  );
}
