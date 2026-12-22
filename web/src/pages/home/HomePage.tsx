import type { JSX } from 'react';
import clsx from 'clsx';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { useFuel } from '@/hooks/useFuel';
import { readStored } from '@/hooks/useStoredState';
import { cookFor, cookStates, stepKey, type Cook, type CookKey } from '@/lib/guide/cooks';
import type { FuelKey } from '@/lib/guide/fuel';
import type { KettleState } from '@/lib/guide/kettle';
import { lesson, type LessonKey } from '@/lib/guide/lessons';
import { readSession } from '@/lib/guide/session';

const COOK_TILES: readonly CookKey[] = ['steak', 'lamb-chops', 'chicken', 'pork', 'ham', 'short-ribs', 'corn'];

const LOOK_UP: readonly { key: LessonKey; blurb: string }[] = [
  { key: 'temps', blurb: 'Doneness and safe temperatures' },
  { key: 'plan', blurb: 'Work back from dinner' },
  { key: 'fix', blurb: 'Too hot, too cold, bitter' },
  { key: 'wood', blurb: 'Fifteen woods, rated' },
  { key: 'kettle', blurb: 'Every part, numbered' },
  { key: 'heat', blurb: 'Fuel amounts and vents' },
  { key: 'drip-tray', blurb: 'When it goes in, and where' },
  { key: 'finish', blurb: 'Shut down, ash, fire bans' },
];

const isStep = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

/** A cook as you left it: your last answers, the step you're on, and whether cook mode is open. */
function saved(key: CookKey, fuel: FuelKey): { cook: Cook; step: number; cooking: boolean } {
  const session = readSession(key);
  const cook = cookFor(key, session.answers, fuel);
  const step = Math.min(readStored(stepKey(key), 0, isStep), cook.steps.length - 1);
  return { cook, step, cooking: session.cooking };
}

/** The kettle once the food's on: the picture of the cook. */
function heroState(key: CookKey, fuel: FuelKey): KettleState | undefined {
  const states = cookStates(cookFor(key, {}, fuel));
  return states.find(s => s.food) ?? states.at(-1) ?? states[0];
}

function CookTile({ cookKey, fuel }: { cookKey: CookKey; fuel: FuelKey }): JSX.Element {
  const { cook, step, cooking } = saved(cookKey, fuel);
  const l = lesson(cookKey);
  const state = heroState(cookKey, fuel);
  const [first, second] = cook.readouts;
  return (
    <li>
      <Link
        to={l.path}
        className={clsx(
          'group flex h-full flex-col overflow-hidden rounded-lg border bg-surface hover:border-border-strong',
          cooking ? 'border-accent' : 'border-border'
        )}
      >
        <div className="pointer-events-none -mb-px [&_figcaption]:hidden [&_figure]:rounded-none [&_figure]:border-0">
          {state && <KettleStage state={state} only="top" notes={false} />}
        </div>
        <div className="flex flex-1 flex-col gap-1 border-t border-border p-3">
          <p className="flex items-center gap-1.5 text-title font-semibold">
            <Icon name={l.icon} className="size-4 text-muted" />
            {l.name}
          </p>
          <p className="text-caption text-muted">{cook.order}</p>
          <p className="mt-auto flex items-baseline gap-3 pt-1 font-mono text-secondary">
            {first && <span className={clsx(first.target && 'text-target')}>{first.value}</span>}
            {second && <span className="text-muted">{second.value}</span>}
          </p>
          {(cooking || step > 0) && (
            <p className="flex items-center gap-1 text-caption font-medium text-accent">
              <Icon name="flame" className="size-3.5" />
              {cooking ? 'On the grill' : 'Left off'} · step {step + 1} of {cook.steps.length}
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}

/** The front door: what are we cooking? Every cook as a tile that picks up where you left it, then the look-ups. */
export function HomePage(): JSX.Element {
  const [fuel] = useFuel();
  const light = saved('light', fuel.key);
  return (
    <div className="pt-5">
      <h1 className="text-display">What are we cooking?</h1>
      <p className="mt-1 max-w-narrow text-muted">
        57 cm Weber Master-Touch, {fuel.name}, °C. Pick a cook, answer a couple of questions, and it times every step
        for you.
      </p>

      <ul aria-label="Cooks" className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {COOK_TILES.map(key => (
          <CookTile key={key} cookKey={key} fuel={fuel.key} />
        ))}
      </ul>

      <Link
        to="/light"
        className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 hover:border-border-strong"
      >
        <Icon name="light" className="size-5 text-accent" />
        <span className="min-w-0 flex-1">
          <span className="block text-secondary font-semibold">First time? Light the chimney</span>
          <span className="block text-caption text-muted">
            Firelighters, chimney, {light.cook.readouts[0]?.value} to grey. Every cook starts here.
          </span>
        </span>
        <Icon name="arrow" className="size-4 text-muted" />
      </Link>

      <section aria-labelledby="look-up" className="mt-8">
        <h2 id="look-up" className="text-title">
          Look it up
        </h2>
        <ul className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
          {LOOK_UP.map(({ key, blurb }) => {
            const l = lesson(key);
            return (
              <li key={key} className="bg-surface">
                <Link to={l.path} className="flex h-full items-start gap-2.5 px-3 py-2.5 hover:bg-sunken">
                  <Icon name={l.icon} className="mt-0.5 size-4 text-muted" />
                  <span>
                    <span className="block text-secondary font-medium">{l.name}</span>
                    <span className="block text-caption text-muted">{blurb}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
