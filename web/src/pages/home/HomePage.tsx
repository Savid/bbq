import type { JSX } from 'react';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { readStored } from '@/hooks/useStoredState';
import { COOKS, orderKey, planFor, stepKey, type CookKey } from '@/lib/guide/cooks';
import { accumulate, type KettleState } from '@/lib/guide/kettle';
import { GROUPS, lesson, type LessonKey } from '@/lib/guide/lessons';
import { duration, offsets } from '@/lib/guide/schedule';

const MEALS: readonly CookKey[] = ['steak', 'wings', 'chicken', 'short-ribs'];

const BLURBS: Partial<Record<LessonKey, string>> = {
  temps: 'What’s my number? Doneness and safe temps',
  heat: 'How much fuel for how much heat',
  wood: 'Which wood for which meat',
  fix: 'Too hot, too cold, bitter, flare-ups',
  kettle: 'Every part, numbered',
  'drip-tray': 'When it goes in, and where',
  finish: 'Shut down, ash, fire bans',
};

const isStep = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
type Started = { started: number } | null;
const isStarted = (v: unknown): v is Started =>
  typeof v === 'object' && v !== null && typeof (v as { started: unknown }).started === 'number';

/** The kettle once the fire is set and the food is on. */
function servedState(cook: CookKey): KettleState | undefined {
  const states = accumulate(planFor(cook).steps.map(s => s.change));
  return states.find(s => s.food !== null) ?? states[states.length - 1];
}

/** A cook as a card: the fire drawn from above, what it asks, how long it takes. */
function CookCard({ cook }: { cook: CookKey }): JSX.Element {
  const def = COOKS[cook];
  const plan = planFor(cook);
  const grill = plan.stats.find(s => s.label === 'Grill')?.value ?? '';
  const state = servedState(cook);
  const asks = [...def.questions.map(q => q.noun), 'when you eat'];
  return (
    <Link
      to={lesson(cook).path}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface hover:border-border-strong"
    >
      <div className="pointer-events-none border-b border-border bg-background p-2 [&_figcaption]:hidden [&_figure]:border-0 [&_figure]:bg-transparent">
        {state && <KettleStage state={state} only="top" notes={false} />}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="flex items-center gap-2 text-title font-semibold">
          <Icon name={lesson(cook).icon} className="size-4 text-muted" />
          {def.title}
        </span>
        <span className="text-caption text-muted">
          {grill} · about {duration(offsets(plan.steps).total)}
        </span>
        <span className="mt-auto flex items-center justify-between gap-2 pt-2 text-caption">
          <span className="min-w-0 truncate text-muted">Asks {asks.join(', ')}</span>
          <Icon
            name="arrow"
            className="size-4 text-accent transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

/** The cooks under way, with the step each is on. */
function OnTheGo(): JSX.Element | null {
  const going = (Object.keys(COOKS) as CookKey[]).filter(
    cook => readStored<Started>(orderKey(cook), null, isStarted) !== null
  );
  if (going.length === 0) return null;
  return (
    <section aria-labelledby="on-the-go" className="mt-5">
      <h2 id="on-the-go" className="text-caption font-medium text-muted">
        On the go
      </h2>
      <ul className="mt-1.5 grid gap-2 sm:grid-cols-2">
        {going.map(cook => {
          const count = planFor(cook).steps.length;
          const at = Math.min(readStored(stepKey(cook), 0, isStep), count - 1);
          return (
            <li key={cook}>
              <Link
                to={lesson(cook).path}
                className="relative flex items-center gap-3 overflow-hidden rounded-lg border border-accent bg-surface px-4 py-3 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent"
              >
                <Icon name="flame" className="size-5 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{COOKS[cook].title}</span>
                  <span className="block font-mono text-caption text-muted">
                    Step {at + 1} of {count}
                  </span>
                </span>
                <span className="text-secondary font-medium text-accent">Back to it</span>
                <Icon name="arrow" className="size-4 text-accent" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The front door: what are we cooking? Every cook as a card, any cook under way, then the look-ups. */
export function HomePage(): JSX.Element {
  const lookUps = GROUPS.flatMap(g => g.lessons).filter(key => BLURBS[key]);
  return (
    <div className="pt-5">
      <h1 className="text-display">What are we cooking?</h1>
      <p className="mt-1 max-w-narrow text-muted">
        Pick a cook. It asks what it needs, like how thick and how done, then steps you through on the 57 cm
        Master-Touch with clock times, temps and timers. Heat Beads, °C.
      </p>

      <OnTheGo />

      <section aria-label="Cooks" className="mt-5">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {MEALS.map(cook => (
            <li key={cook} className="flex">
              <CookCard cook={cook} />
            </li>
          ))}
        </ul>
        <Link
          to="/light"
          className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 hover:border-border-strong"
        >
          <Icon name="light" className="size-5 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-medium">First time? Light the chimney</span>
            <span className="block text-caption text-muted">
              Every cook starts here: firelighters, chimney, 25–40 minutes to grey.
            </span>
          </span>
          <Icon name="arrow" className="size-4 text-muted" />
        </Link>
      </section>

      <section aria-labelledby="look-up" className="mt-8">
        <h2 id="look-up" className="text-title">
          Look it up mid-cook
        </h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {lookUps.map(key => (
            <li key={key}>
              <Link
                to={lesson(key).path}
                className="flex h-full items-start gap-2.5 rounded-lg border border-border bg-surface px-3 py-2.5 hover:border-border-strong"
              >
                <Icon name={lesson(key).icon} className="mt-0.5 size-4 text-muted" />
                <span className="min-w-0">
                  <span className="block text-secondary font-medium">{lesson(key).name}</span>
                  <span className="block text-caption text-muted">{BLURBS[key]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
