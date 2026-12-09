import { useId, type JSX } from 'react';
import clsx from 'clsx';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { useStoredState } from '@/hooks/useStoredState';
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

/** Pick the cook and when you eat; it works back to when the fire goes on, as a departure board. */
export function PlanPage(): JSX.Element {
  const [choice, setChoice] = useStoredState<Choice>('bbq:plan', { cook: 'short-ribs', serve: '18:30' }, isChoice);
  const timeId = useId();
  const plan = PLANS[choice.cook];
  const serve = parseTime(choice.serve) ?? 18 * 60 + 30;
  const first = clockAt(serve, plan.items[0]?.offset ?? 0);

  return (
    <div>
      <PageHeader
        title="When do I light it?"
        summary="Pick the cook and when you want to eat. It works backwards to when the fire needs to start."
      />
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-3 lg:sticky lg:top-14 lg:col-span-4">
          <div role="group" aria-labelledby={`${timeId}-cook`}>
            <p id={`${timeId}-cook`} className="text-caption text-muted">
              What are you cooking?
            </p>
            <div className="mt-1 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border">
              {PLAN_KEYS.map(key => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={choice.cook === key}
                  onClick={() => setChoice({ ...choice, cook: key })}
                  className={clsx(
                    'h-8 px-2.5 text-secondary font-medium',
                    choice.cook === key ? 'bg-foreground text-background' : 'bg-surface hover:bg-sunken'
                  )}
                >
                  {PLANS[key].name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor={timeId} className="text-caption text-muted">
              Eating at
            </label>
            <input
              id={timeId}
              type="time"
              value={choice.serve}
              onChange={e => {
                if (parseTime(e.target.value) !== undefined) setChoice({ ...choice, serve: e.target.value });
              }}
              className="mt-1 block h-8 w-full rounded-md border border-border-strong bg-surface px-2 font-mono text-body"
            />
          </div>
          <div className="border-t border-border pt-3">
            <p className="text-caption text-muted">Light the fire at</p>
            <p className="font-mono text-display text-accent">{first.label}</p>
            {first.daysBefore > 0 && <p className="text-caption text-warn">The day before you eat</p>}
          </div>
        </div>
        <div className="lg:col-span-8">
          <p className="text-secondary text-muted">{plan.before}</p>
          <table className="mt-2 w-full border-collapse text-left text-secondary">
            <thead>
              <tr className="border-b border-border text-caption text-muted">
                <th className="py-1.5 pr-3 font-medium">Time</th>
                <th className="py-1.5 font-medium">What</th>
              </tr>
            </thead>
            <tbody>
              {plan.items.map((item, i) => {
                const at = clockAt(serve, item.offset);
                const last = i === plan.items.length - 1;
                return (
                  <tr key={item.title} className="border-b border-border align-top">
                    <td className={clsx('w-28 py-1.5 pr-3 font-mono whitespace-nowrap', last && 'text-accent')}>
                      {at.label}
                      {at.daysBefore > 0 && <span className="block font-sans text-caption text-warn">day before</span>}
                    </td>
                    <td className="py-1.5">
                      <span className="font-medium">{item.title}</span>
                      {item.text && <span className="block text-muted">{item.text}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-caption text-muted">{plan.note}</p>
        </div>
      </div>
      <NextLesson from="plan" />
    </div>
  );
}
