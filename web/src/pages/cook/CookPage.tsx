import type { JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { NextLesson } from '@/components/Layout/NextLesson';
import { useFuel } from '@/hooks/useFuel';
import { useNow } from '@/hooks/useNow';
import { useStoredState } from '@/hooks/useStoredState';
import { useTimer } from '@/hooks/useTimer';
import { cookFor, cookStates, COOKS, settle, stepKey } from '@/lib/guide/cooks';
import { FUEL_QUESTION } from '@/lib/guide/fuel';
import { minutesOfDay, schedule } from '@/lib/guide/planner';
import { CookMode } from './components/CookMode';
import { Docket } from './components/Docket';
import { HamNotes } from './components/HamNotes';
import { LightExtras } from './components/LightExtras';
import { RibsDay } from './components/RibsDay';
import { RunSheet } from './components/RunSheet';
import { ScrubStage } from './components/ScrubStage';
import { useCookSession } from './hooks/useCookSession';
import { useScrubber } from './hooks/useScrubber';
import type { CookPageProps } from './CookPage.types';

const isStep = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

/**
 * A cook in three parts: the docket asks only what changes the cook, the run
 * sheet prints every step with its clock time, and cook mode takes the screen
 * to step you through it at the grill.
 */
export function CookPage({ cook }: CookPageProps): JSX.Element {
  const session = useCookSession(cook);
  const [fuel, setFuel] = useFuel();
  const answers = settle(cook, session.answers, fuel.key);
  const def = cookFor(cook, answers, fuel.key);
  const states = cookStates(def);
  const count = def.steps.length;
  const [stored, setStored] = useStoredState(stepKey(cook), 0, isStep);
  const scrubber = useScrubber(count, Math.min(stored, count - 1), step => {
    if (step !== stored) setStored(step);
  });
  const now = useNow(15_000);
  const { timer } = useTimer();
  // Cook mode keeps the clock it started with; the docket follows the time.
  const from = session.cooking && session.startedAt !== undefined ? session.startedAt : now;
  const plan = schedule(
    def.steps.map(s => s.minutes),
    session.when,
    minutesOfDay(from)
  );
  const selected = Math.min(scrubber.step, count - 1);

  const startAt = (step: number): void => {
    scrubber.goTo(step);
    session.start(Date.now());
  };

  return (
    <div>
      <div className="pt-5">
        <h1 className="text-display">{def.title}</h1>
        <p className="mt-1 max-w-narrow text-muted">{def.summary}</p>
      </div>

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Docket
            cook={def}
            questions={[FUEL_QUESTION, ...COOKS[cook].questions(answers, fuel)]}
            answers={{ ...answers, fuel: fuel.key }}
            onAnswer={(key, value) => (key === FUEL_QUESTION.key ? setFuel(value) : session.answer(key, value))}
            when={session.when}
            onWhen={session.setWhen}
            plan={plan}
          />
          {/* On a phone the button rides above the tab bar, and above a running timer, until the docket scrolls past. */}
          <button
            type="button"
            onClick={() => startAt(selected)}
            className={clsx(
              'z-10 flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-title font-semibold text-accent-foreground hover:opacity-90 max-lg:sticky max-lg:shadow-float',
              timer ? 'max-lg:bottom-32' : 'max-lg:bottom-16'
            )}
          >
            <Icon name="flame" className="size-5" />
            {selected > 0 ? `Cook from step ${selected + 1}` : 'Start cooking'}
            <span className="font-normal">· {count} steps</span>
          </button>
          {selected > 0 && (
            <button
              type="button"
              onClick={() => startAt(0)}
              className="-mt-2 self-center px-2 py-1 text-secondary text-muted underline-offset-2 hover:text-foreground hover:underline"
            >
              Start from step 1
            </button>
          )}
          <RunSheet cook={def} plan={plan} selected={selected} onSelect={scrubber.goTo} onStartAt={startAt} />
        </div>

        <div className="flex flex-col gap-3 lg:sticky lg:top-14 lg:col-span-7">
          {!session.cooking && <ScrubStage states={states} scrubber={scrubber} titles={def.steps.map(s => s.title)} />}
          <dl className="grid grid-cols-3 overflow-hidden rounded-lg border border-border bg-border">
            {def.stats.map(stat => (
              <div key={stat.label} className="-mr-px border-r border-border bg-surface px-3 py-2">
                <dt className="text-caption text-muted">{stat.label}</dt>
                <dd className="text-secondary font-medium">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {cook === 'light' && <LightExtras fuel={fuel} />}
      {cook === 'short-ribs' && <RibsDay answers={answers} fuel={fuel.key} />}
      {cook === 'ham' && <HamNotes answers={answers} />}
      <NextLesson from={cook} />

      {session.cooking && (
        <CookMode
          cook={def}
          states={states}
          scrubber={scrubber}
          plan={plan}
          onClose={session.stop}
          onFinish={() => {
            session.stop();
            scrubber.goTo(0);
          }}
        />
      )}
    </div>
  );
}
