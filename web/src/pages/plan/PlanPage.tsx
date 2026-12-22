import { useId, type JSX } from 'react';
import clsx from 'clsx';
import { useNavigate } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { useFuel } from '@/hooks/useFuel';
import { useStoredState } from '@/hooks/useStoredState';
import { cookFor, fireStep, prepLead, type CookKey } from '@/lib/guide/cooks';
import { lesson } from '@/lib/guide/lessons';
import { parseTime, schedule } from '@/lib/guide/planner';
import { editSession, readSession } from '@/lib/guide/session';

type PlanKey = Exclude<CookKey, 'light'>;
const PLAN_KEYS: readonly PlanKey[] = ['steak', 'lamb-chops', 'chicken', 'pork', 'ham', 'short-ribs', 'corn'];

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

/**
 * Pick the cook and when you eat; it works back to when the fire goes on, as
 * a departure board, from the answers on that cook's docket.
 */
export function PlanPage(): JSX.Element {
  const [choice, setChoice] = useStoredState<Choice>('bbq:plan', { cook: 'short-ribs', serve: '18:30' }, isChoice);
  const timeId = useId();
  const navigate = useNavigate();
  const [fuel] = useFuel();
  const cook = cookFor(choice.cook, readSession(choice.cook).answers, fuel.key);
  const plan = schedule(
    cook.steps.map(s => s.minutes),
    { mode: 'at', time: choice.serve },
    0
  );
  const fire = fireStep(cook);
  const first = plan.steps[fire];
  const prep = fire > 0 ? plan.steps[0] : undefined;

  const openCook = (): void => {
    editSession(choice.cook, s => ({ ...s, when: { mode: 'at', time: choice.serve } }));
    void navigate({ to: lesson(choice.cook).path });
  };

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
                    'h-10 px-2.5 text-secondary font-medium last:odd:col-span-2',
                    choice.cook === key ? 'bg-foreground text-background' : 'bg-surface hover:bg-sunken'
                  )}
                >
                  {lesson(key).name}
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
              className="mt-1 block h-10 w-full rounded-md border border-border-strong bg-surface px-2 font-mono text-body"
            />
          </div>
          <div className="border-t border-border pt-3">
            <p className="text-caption text-muted">Light the fire at</p>
            <p className="font-mono text-display text-accent">{first?.label}</p>
            {first && first.day < 0 && <p className="text-caption text-warn">The day before you eat</p>}
            {prep && (
              <p className="mt-1 text-caption text-muted">
                Prep from <span className="font-mono text-foreground">{prep.label}</span>
                {prep.day < 0 && <span className="text-warn">, the day before</span>}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={openCook}
            className="flex h-10 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-secondary font-semibold text-accent-foreground"
          >
            Open the {lesson(choice.cook).name.toLowerCase()} docket
            <Icon name="arrow" className="size-4" />
          </button>
        </div>
        <div className="lg:col-span-8">
          <p className="text-secondary text-muted">
            For <span className="font-medium text-foreground">{cook.order}</span>, on{' '}
            <span className="font-medium text-foreground">{fuel.name}</span>. Change it on the cook’s docket.
          </p>
          <table className="mt-2 w-full border-collapse text-left text-secondary">
            <thead>
              <tr className="border-b border-border text-caption text-muted">
                <th className="py-1.5 pr-3 font-medium">Time</th>
                <th className="py-1.5 font-medium">What</th>
              </tr>
            </thead>
            <tbody>
              {cook.steps.map((step, i) => {
                const at = plan.steps[i];
                return (
                  <tr key={step.title} className="border-b border-border align-top">
                    <td className="w-28 py-1.5 pr-3 font-mono whitespace-nowrap">
                      {at?.label}
                      {at && at.day < 0 && <span className="block font-sans text-caption text-warn">day before</span>}
                    </td>
                    <td className="py-1.5">
                      {step.prep && (
                        <span className="mr-1.5 inline-block rounded-sm border border-border-strong px-1 align-middle font-mono text-micro font-medium text-muted">
                          Prep
                        </span>
                      )}
                      <span className="font-medium">{step.title}</span>
                      {step.target && <span className="ml-2 font-mono text-caption text-target">{step.target}</span>}
                      {step.prep && <span className="block text-caption text-muted">{prepLead(cook, i)}</span>}
                    </td>
                  </tr>
                );
              })}
              <tr className="border-b border-border align-top">
                <td className="w-28 py-1.5 pr-3 font-mono text-accent">{plan.finish.label}</td>
                <td className="py-1.5 font-medium">{cook.finish}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-caption text-muted">
            Long cooks are planned on the long end, so you’re never late: ribs that finish early hold wrapped in a dry
            esky, and a ham under foil.
          </p>
        </div>
      </div>
      <NextLesson from="plan" />
    </div>
  );
}
