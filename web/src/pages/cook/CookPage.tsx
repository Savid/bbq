import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { NextLesson } from '@/components/Layout/NextLesson';
import { COOKS } from '@/lib/guide/cooks';
import { accumulate } from '@/lib/guide/kettle';
import { parseTime } from '@/lib/guide/schedule';
import { Docket } from './components/Docket';
import { LightExtras } from './components/LightExtras';
import { OrderTicket } from './components/OrderTicket';
import { Questions } from './components/Questions';
import { RibsDay } from './components/RibsDay';
import { RunSheet } from './components/RunSheet';
import { Stepper } from './components/Stepper';
import { useOrder } from './hooks/useOrder';
import type { CookPageProps } from './CookPage.types';

/**
 * A cook in two moves. First the docket: a few questions (how thick, how
 * done, when you eat), the run sheet they make with real clock times, and
 * the kettle as it'll be set up. Then the cook itself, step by step, with the
 * docket pinned on top, where changing an answer re-plans what's left.
 */
export function CookPage({ cook }: CookPageProps): JSX.Element {
  const def = COOKS[cook];
  const { order, answers, plan, timing, setAnswer, setEat, start, stop } = useOrder(cook);
  const [editing, setEditing] = useState(false);
  const cooking = order.started !== null;
  const setTime = parseTime(order.eat) !== undefined;
  const questions = (
    <Questions cook={cook} answers={answers} eat={order.eat} total={timing.total} onAnswer={setAnswer} onEat={setEat} />
  );
  // The kettle as the cook sets it up: the step before the food goes on, or the last if none does.
  const states = accumulate(plan.steps.map(s => s.change));
  const firstFood = states.findIndex(s => s.food !== null);
  const setup = firstFood > 0 ? states[firstFood - 1] : states[states.length - 1];

  return (
    <div>
      <header className={clsx('pt-5', cooking && 'max-lg:sr-only')}>
        <h1 className="text-display">{def.title}</h1>
        <p className={clsx('mt-1 max-w-narrow text-muted', cooking && 'max-lg:hidden')}>{def.summary}</p>
      </header>

      {cooking ? (
        <>
          <Docket
            cook={cook}
            answers={answers}
            timing={timing}
            setTime={setTime}
            editing={editing}
            onEdit={() => setEditing(!editing)}
            onEnd={() => {
              setEditing(false);
              stop();
            }}
          />
          {editing && (
            <div className="mt-2 rounded-lg border border-border bg-surface p-4">
              {questions}
              <p className="mt-3 text-caption text-muted">Every step and time below changes as you go.</p>
            </div>
          )}
          <Stepper
            key={`${cook}:${order.started}`}
            cook={cook}
            steps={plan.steps}
            times={timing.times}
            onFinish={() => {
              stop();
              window.scrollTo?.({ top: 0 });
            }}
          />
          {plan.before && (
            <details className="group mt-6 rounded-lg border border-border bg-surface">
              <summary className="flex h-9 cursor-pointer list-none items-center gap-2 px-3 text-secondary font-medium [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="text-muted transition-transform duration-150 group-open:rotate-90">
                  ›
                </span>
                Before you start
              </summary>
              <p className="max-w-narrow px-3 pb-2.5 pl-7 text-secondary">{plan.before}</p>
            </details>
          )}
        </>
      ) : (
        <div className="mt-5 grid items-start gap-6 max-lg:pb-20 lg:grid-cols-12 lg:gap-x-8">
          <section aria-label="Your order" className="lg:col-span-7">
            {questions}
          </section>
          <div className="flex flex-col gap-4 lg:sticky lg:top-14 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1">
            <OrderTicket cook={cook} answers={answers} plan={plan} timing={timing} setTime={setTime} onStart={start} />
            {setup && (
              <figure className="m-0 max-lg:hidden">
                <KettleStage state={setup} only="top" />
                <figcaption className="mt-1.5 text-caption text-muted">
                  How the fire is set up for this cook.
                </figcaption>
              </figure>
            )}
          </div>
          {plan.before && (
            <section aria-labelledby="before" className="rounded-lg border border-border bg-surface p-3 lg:col-span-7">
              <h2 id="before" className="flex items-baseline justify-between gap-3 text-secondary font-medium">
                Before you start
                {timing.prepBy && setTime && (
                  <span className="font-mono text-caption font-normal text-accent">by {timing.prepBy.label}</span>
                )}
              </h2>
              <p className="mt-0.5 text-secondary text-muted">{plan.before}</p>
            </section>
          )}
          <section aria-labelledby="run-sheet" className="lg:col-span-7">
            <h2 id="run-sheet" className="text-title">
              The run sheet
            </h2>
            <p className="mt-0.5 mb-2 text-secondary text-muted">
              {setTime ? 'Worked back from when you eat.' : 'From when you light up.'} Every step is drawn on the
              kettle.
            </p>
            <RunSheet steps={plan.steps} times={timing.times} />
          </section>
        </div>
      )}

      {cook === 'light' && <LightExtras />}
      {cook === 'short-ribs' && <RibsDay />}
      <NextLesson from={cook} />
    </div>
  );
}
