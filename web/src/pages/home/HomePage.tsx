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

const COOK_ROWS: readonly CookKey[] = ['light', 'steak', 'wings', 'chicken', 'short-ribs'];

const BLURBS: Partial<Record<LessonKey, string>> = {
  kettle: 'Every part, numbered',
  'drip-tray': 'When it goes in, and where',
  heat: 'Fuel amounts and vents',
  finish: 'Shut down, ash, fire bans',
  temps: 'Doneness and safe temperatures',
  wood: 'Fifteen woods, rated',
  fix: 'Too hot, too cold, bitter',
  plan: 'Work back from dinner',
};

const isStep = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

function stat(cook: CookKey, label: string): string {
  return COOKS[cook].stats.find(s => s.label === label)?.value ?? '—';
}

/** The front door: every cook at a glance, where you left each one, and the rest of the guide. */
export function HomePage(): JSX.Element {
  return (
    <div className="grid gap-8 pt-5 xl:grid-cols-12">
      <div className="xl:col-span-7">
        <h1 className="text-display">57 cm Weber Master-Touch</h1>
        <p className="mt-1 max-w-narrow text-muted">
          A charcoal kettle, step by step, for Australia: Heat Beads, °C. Every step is drawn on the kettle, with a
          timer where you need one.
        </p>

        <section aria-labelledby="cooks" className="mt-6">
          <h2 id="cooks" className="text-title">
            Cooks
          </h2>
          <table className="mt-2 w-full border-collapse overflow-hidden rounded-lg text-left text-secondary">
            <thead>
              <tr className="border-b border-border text-caption text-muted">
                <th className="py-1.5 pr-3 font-medium">Cook</th>
                <th className="py-1.5 pr-3 font-medium max-md:hidden">Grill</th>
                <th className="py-1.5 pr-3 font-medium max-sm:hidden">Time</th>
                <th className="py-1.5 font-medium">Progress</th>
              </tr>
            </thead>
            <tbody>
              {COOK_ROWS.map(key => {
                const cook = COOKS[key];
                const l = lesson(key);
                const at = Math.min(readStored(stepKey(key), 0, isStep), cook.steps.length - 1);
                return (
                  <tr key={key} className="border-b border-border">
                    <td className="py-1.5 pr-3">
                      <Link to={l.path} className="flex items-center gap-2 font-medium hover:text-accent">
                        <Icon name={l.icon} className="size-4 text-muted" />
                        {cook.title}
                      </Link>
                    </td>
                    <td className="py-1.5 pr-3 text-muted max-md:hidden">{stat(key, 'Grill')}</td>
                    <td className="py-1.5 pr-3 font-mono text-caption whitespace-nowrap max-sm:hidden">
                      {stat(key, key === 'light' ? 'Wait' : 'Time')}
                    </td>
                    <td className="py-1.5 font-mono text-caption whitespace-nowrap text-muted">
                      {at > 0 ? (
                        <span className="text-accent">
                          Step {at + 1}/{cook.steps.length}
                        </span>
                      ) : (
                        `${cook.steps.length} steps`
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {GROUPS.filter(g => g.key !== 'cook').map(g => (
            <section key={g.key} aria-labelledby={`group-${g.key}`}>
              <h2 id={`group-${g.key}`} className="text-title">
                {g.name}
              </h2>
              <ul className="mt-1">
                {g.lessons
                  .filter(key => key !== 'light')
                  .map(key => (
                    <li key={key}>
                      <Link to={lesson(key).path} className="-mx-2 flex flex-col rounded-md px-2 py-1 hover:bg-sunken">
                        <span className="text-secondary font-medium">{lesson(key).name}</span>
                        <span className="text-caption text-muted">{BLURBS[key]}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <div className="xl:col-span-5">
        <KettleStage state={HERO} only="side" />
        <p className="mt-1.5 text-caption text-muted">Short ribs, four hours in: the snake a third burnt round.</p>
      </div>
    </div>
  );
}
