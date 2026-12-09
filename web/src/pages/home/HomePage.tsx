import type { JSX } from 'react';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { readStored } from '@/hooks/useStoredState';
import { COOKS, stepKey, type CookKey } from '@/lib/guide/cooks';
import { BASE, type KettleState } from '@/lib/guide/kettle';
import { GROUPS, lesson, type LessonKey } from '@/lib/guide/lessons';

const HERO: KettleState = {
  ...BASE,
  lid: 'on',
  grate: true,
  coals: 'snake',
  burn: 0.4,
  chunks: true,
  pan: 'water',
  food: 'ribs',
  lv: 'half',
};

const COOK_CARDS: readonly Exclude<CookKey, 'light'>[] = ['steak', 'wings', 'chicken', 'short-ribs'];

const BLURBS: Partial<Record<LessonKey, string>> = {
  kettle: 'Every part, numbered',
  light: 'Chimney, start to grey',
  'drip-tray': 'When it goes in, and where',
  heat: 'Fuel amounts and vents',
  finish: 'Shut down, ash, fire bans',
  temps: 'Doneness and safe temps',
  wood: 'Fifteen woods, rated',
  fix: 'Too hot, too cold, bitter',
  plan: 'Work back from dinner',
};

const isStep = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

function stat(cook: CookKey, label: string): string | undefined {
  return COOKS[cook].stats.find(s => s.label === label)?.value;
}

/** The front door: the kettle alight, the four cooks, and the rest of the guide. */
export function HomePage(): JSX.Element {
  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-5 motion-safe:animate-rise-in lg:col-span-5">
          <p className="font-mono text-micro font-semibold tracking-wide text-accent uppercase">
            57 cm Weber Master-Touch · Heat Beads · °C
          </p>
          <h1 className="text-display font-black lg:text-hero">
            Fire up the <em className="text-accent">kettle.</em>
          </h1>
          <p className="max-w-narrow text-lead text-muted">
            Light a chimney, run two zones and smoke short ribs all day. Every step drawn on the kettle, with a timer
            when you need one.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/light"
              className="flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-foreground shadow-ember transition-transform hover:-translate-y-0.5"
            >
              <Icon name="light" />
              Light the chimney
            </Link>
            <Link
              to="/plan"
              className="flex min-h-12 items-center gap-2 rounded-full border-2 border-border-strong px-6 font-semibold transition-colors hover:border-foreground"
            >
              <Icon name="plan" />
              When do I light it?
            </Link>
          </div>
        </div>
        <div className="lg:col-span-7">
          <KettleStage state={HERO} only="side" />
        </div>
      </section>

      <section aria-labelledby="cooks" className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <h2 id="cooks" className="text-heading font-black">
            Cook
          </h2>
          <p className="font-mono text-micro tracking-wide text-muted uppercase">Step by step</p>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {COOK_CARDS.map((key, i) => {
            const cook = COOKS[key];
            const l = lesson(key);
            const at = Math.min(readStored(stepKey(key), 0, isStep), cook.steps.length - 1);
            return (
              <li key={key}>
                <Link
                  to={l.path}
                  className="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-lift"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-full bg-stage text-art-flame-tip">
                      <Icon name={l.icon} className="size-6" />
                    </span>
                    <span aria-hidden="true" className="font-display text-heading font-black text-muted italic">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-title font-bold">{cook.title}</h3>
                  <p className="mt-1 text-caption text-muted">{cook.summary}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3 text-caption">
                    <div>
                      <dt className="font-mono text-micro tracking-wide text-muted uppercase">Time</dt>
                      <dd className="font-semibold">{stat(key, 'Time')}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-micro tracking-wide text-muted uppercase">Grill</dt>
                      <dd className="font-semibold">{stat(key, 'Grill')}</dd>
                    </div>
                  </dl>
                  <span className="mt-auto flex items-center gap-2 pt-4 font-semibold text-accent">
                    {at > 0 ? `Pick up at step ${at + 1} of ${cook.steps.length}` : `${cook.steps.length} steps`}
                    <Icon name="arrow" className="size-4.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {GROUPS.filter(g => g.key !== 'cook').map(g => (
        <section key={g.key} aria-labelledby={`group-${g.key}`} className="mt-12">
          <h2 id={`group-${g.key}`} className="text-heading font-black">
            {g.name}
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {g.lessons.map(key => {
              const l = lesson(key);
              return (
                <li key={key}>
                  <Link
                    to={l.path}
                    className="group flex h-full items-center gap-3 rounded-lg border border-border px-4 py-3.5 transition-colors hover:border-accent hover:bg-surface"
                  >
                    <Icon name={l.icon} className="size-5 text-accent" />
                    <span className="flex-1">
                      <span className="block font-semibold">{l.name}</span>
                      <span className="block text-caption text-muted">{BLURBS[key]}</span>
                    </span>
                    <Icon name="arrow" className="size-4 text-muted transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
