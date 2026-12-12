import type { JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { COOKS, docketItems, type Answers, type CookKey, type CookPlan } from '@/lib/guide/cooks';
import { duration } from '@/lib/guide/schedule';
import type { Timing } from '@/pages/cook/hooks/useOrder';

interface OrderTicketProps {
  cook: CookKey;
  answers: Answers;
  plan: CookPlan;
  timing: Timing;
  /** Whether you eat at a set time rather than when it's ready. */
  setTime: boolean;
  onStart: () => void;
}

/** "in 25 min", "now", "12 min late". */
function relative(minutes: number): { text: string; late: boolean } {
  if (minutes > 0) return { text: `in ${duration(minutes)}`, late: false };
  if (minutes > -2) return { text: 'now', late: false };
  return { text: `${duration(-minutes)} late`, late: true };
}

/**
 * The order as a kitchen docket: what you asked for, when the fire goes on,
 * the number to take it off at, when you eat, and the button that starts it.
 */
export function OrderTicket({ cook, answers, plan, timing, setTime, onStart }: OrderTicketProps): JSX.Element {
  const def = COOKS[cook];
  const takeOff = plan.stats.find(s => s.label === 'Take off at')?.value;
  const first = timing.times[0];
  const when = relative(timing.untilStart);
  const rows: { label: string; value: string; note?: string; tone?: 'accent' | 'target' | 'warn' }[] = [
    setTime && first
      ? {
          label: cook === 'light' ? 'Light up' : 'Light the fire',
          value: first.label,
          note: first.daysBefore > 0 ? 'the day before' : when.text,
          tone: when.late ? 'warn' : 'accent',
        }
      : { label: cook === 'light' ? 'Light up' : 'Light the fire', value: 'now', tone: 'accent' },
    ...(timing.prepBy && setTime ? [{ label: 'Prep by', value: timing.prepBy.label }] : []),
    ...(takeOff ? [{ label: 'Take off at', value: takeOff, tone: 'target' as const }] : []),
    { label: def.eats ? (setTime ? 'Eat' : 'Ready about') : 'Coals ready', value: timing.end.label },
    { label: 'All up', value: duration(timing.total) },
  ];

  return (
    <aside
      aria-label="Docket"
      className="overflow-hidden rounded-lg border border-border bg-surface shadow-float lg:sticky lg:top-14"
    >
      <div className="border-b border-dashed border-border-strong px-4 pt-3 pb-2.5">
        <p className="font-mono text-micro tracking-wide text-muted uppercase">Docket</p>
        <p className="mt-0.5 text-title font-semibold">{def.title}</p>
        {def.questions.length > 0 && (
          <p className="mt-0.5 font-mono text-caption text-muted">{docketItems(cook, answers).join(' · ')}</p>
        )}
      </div>
      <dl className="px-4 py-2">
        {rows.map(row => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 py-1">
            <dt className="text-secondary text-muted">{row.label}</dt>
            <dd className="text-right">
              <span
                className={clsx(
                  'font-mono text-title font-medium',
                  row.tone === 'accent' && 'text-accent',
                  row.tone === 'target' && 'text-target'
                )}
              >
                {row.value}
              </span>
              {row.note && (
                <span className={clsx('block text-caption', row.tone === 'warn' ? 'text-warn' : 'text-muted')}>
                  {row.note}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {/* On a phone the button rides at the foot of the screen with the gist, so it's always a thumb away. */}
      <div
        data-cookbar=""
        className="border-t border-dashed border-border-strong p-3 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:flex max-lg:items-center max-lg:gap-3 max-lg:border-solid max-lg:border-border max-lg:bg-background max-lg:px-3 max-lg:py-2.5"
      >
        <p className="min-w-0 flex-1 lg:hidden">
          <span className="block truncate text-secondary font-medium">{def.title}</span>
          <span className="block truncate font-mono text-caption text-muted">
            {takeOff ? `off ${takeOff} · ` : ''}
            {def.eats ? 'eat' : 'ready'} {timing.end.label}
          </span>
        </p>
        <button
          type="button"
          onClick={onStart}
          className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-4 text-body font-medium text-accent-foreground lg:w-full"
        >
          <Icon name="flame" className="size-4" />
          {cook === 'light' ? 'Start lighting' : 'Start the cook'}
        </button>
        <p className="mt-1.5 text-center text-caption text-muted max-lg:hidden">
          {plan.steps.length} steps, each on the kettle, with a timer where you need one.
        </p>
      </div>
    </aside>
  );
}
