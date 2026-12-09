import { useId, type JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { useStoredState } from '@/hooks/useStoredState';
import { lesson } from '@/lib/guide/lessons';
import { clockAt, parseTime, PLAN_KEYS, PLANS, type PlanKey } from '@/lib/guide/planner';

interface Choice {
  cook: PlanKey;
  serve: string;
}

const isChoice = (v: unknown): v is Choice =>
  typeof v === 'object' &&
  v !== null &&
  PLAN_KEYS.includes((v as Choice).cook) &&
  typeof (v as Choice).serve === 'string' &&
  parseTime((v as Choice).serve) !== undefined;

/** Pick the cook and when you eat; it works back to when the fire goes on. */
export function PlanPage(): JSX.Element {
  const [choice, setChoice] = useStoredState<Choice>('bbq:plan', { cook: 'short-ribs', serve: '18:30' }, isChoice);
  const timeId = useId();
  const plan = PLANS[choice.cook];
  const serve = parseTime(choice.serve) ?? 18 * 60 + 30;
  const first = clockAt(serve, plan.items[0]?.offset ?? 0);

  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="plan"
        title="When do I light it?"
        summary="Pick the cook and when you want to eat. It works backwards to when the fire needs to start."
      />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-5 rounded-xl bg-stage p-5 text-stage-foreground sm:p-6 lg:sticky lg:top-36 lg:col-span-5">
          <div role="group" aria-labelledby={`${timeId}-cook`}>
            <p id={`${timeId}-cook`} className="font-semibold">
              What are you cooking?
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PLAN_KEYS.map(key => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={choice.cook === key}
                  onClick={() => setChoice({ ...choice, cook: key })}
                  className={clsx(
                    'flex min-h-11 items-center gap-2 rounded-full border-2 px-4 font-semibold transition-colors',
                    choice.cook === key
                      ? 'border-art-flame-tip bg-art-flame-tip text-stage'
                      : 'border-stage-raised hover:border-stage-muted'
                  )}
                >
                  <Icon name={lesson(key).icon} className="size-4.5" />
                  {PLANS[key].name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor={timeId} className="font-semibold">
              Eating at
            </label>
            <input
              id={timeId}
              type="time"
              value={choice.serve}
              onChange={e => {
                if (parseTime(e.target.value) !== undefined) setChoice({ ...choice, serve: e.target.value });
              }}
              className="mt-2 block min-h-14 w-full max-w-60 rounded-md border-2 border-stage-raised bg-stage-raised px-3 font-mono text-title font-bold text-stage-foreground scheme-dark"
            />
          </div>
          <div className="rounded-lg bg-art-flame-tip p-4 text-stage">
            <p className="font-semibold">Light the fire at</p>
            <p
              key={`${choice.cook}${choice.serve}`}
              className="font-mono text-display font-bold motion-safe:animate-pop"
            >
              {first.label}
            </p>
            {first.daysBefore > 0 && <p className="font-semibold">The day before you eat</p>}
          </div>
        </div>
        <div className="lg:col-span-7">
          <p className="rounded-md bg-sunken px-4 py-3">{plan.before}</p>
          <ol key={choice.cook} className="mt-4">
            {plan.items.map((item, i) => {
              const at = clockAt(serve, item.offset);
              return (
                <li
                  key={item.title}
                  className="relative grid gap-1 border-l-2 border-border py-3 pl-6 motion-safe:animate-rise-in sm:grid-cols-12 sm:gap-6"
                >
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'absolute top-5 -left-2 size-3.5 rounded-full border-2 border-accent',
                      i === plan.items.length - 1 ? 'bg-accent' : 'bg-background'
                    )}
                  />
                  <time className="font-mono text-lead font-bold whitespace-nowrap text-accent sm:col-span-3">
                    {at.label}
                    {at.daysBefore > 0 && (
                      <small className="block font-sans text-micro font-semibold text-muted">the day before</small>
                    )}
                  </time>
                  <div className="sm:col-span-9">
                    <strong className="block">{item.title}</strong>
                    {item.text && <span className="text-muted">{item.text}</span>}
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-caption text-muted">{plan.note}</p>
        </div>
      </div>
      <NextLesson from="plan" />
    </div>
  );
}
