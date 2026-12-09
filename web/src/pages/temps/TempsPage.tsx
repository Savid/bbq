import type { JSX } from 'react';
import clsx from 'clsx';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { MEAT_TEMPS, PIT_TEMPS } from '@/lib/guide/reference';
import { DonenessSlider } from './components/DonenessSlider';

const heatClasses = {
  high: 'border-l-art-ember',
  medium: 'border-l-art-glow',
  low: 'border-l-art-wood',
} as const;

/** Temperatures inside the meat and inside the kettle, with the doneness slider. */
export function TempsPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="temps"
        title="Temperature cheat sheet"
        summary="Cook to the number, not the clock. Meat keeps climbing 3–6 °C while it rests, so take it off a little early."
      />
      <div className="mt-8">
        <DonenessSlider />
      </div>
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <section aria-labelledby="inside-meat" className="lg:col-span-7">
          <h2 id="inside-meat" className="text-heading font-black">
            Inside the meat
          </h2>
          <table className="mt-4 w-full border-collapse text-left">
            <thead className="max-sm:hidden">
              <tr className="font-mono text-micro tracking-wide text-muted uppercase">
                <th className="border-b-2 border-border py-2 pr-3 font-semibold">Food</th>
                <th className="border-b-2 border-border px-3 py-2 font-semibold">Take off at</th>
                <th className="border-b-2 border-border px-3 py-2 font-semibold">Aiming for</th>
                <th className="border-b-2 border-border py-2 pl-3 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody>
              {MEAT_TEMPS.map(t => (
                <tr
                  key={t.food}
                  className="border-b border-border max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:py-3"
                >
                  <td className="py-2.5 pr-3 font-semibold max-sm:col-span-2 max-sm:p-0">{t.food}</td>
                  <td className="px-3 py-2.5 font-mono font-bold whitespace-nowrap text-accent max-sm:p-0">
                    <span className="font-sans text-micro font-normal text-muted sm:hidden">Off at </span>
                    {t.off}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold whitespace-nowrap max-sm:p-0">
                    <span className="font-sans text-micro font-normal text-muted sm:hidden">Aim </span>
                    {t.target}
                  </td>
                  <td className="py-2.5 pl-3 text-caption text-muted max-sm:col-span-2 max-sm:p-0">{t.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-caption text-muted">
            Steak numbers are Weber’s. Australian Beef’s chart runs warmer (medium-rare 60–65 °C), so pick the one that
            matches how you like it. Chicken, pork mince and sausages follow FSANZ: 75 °C in the centre; 70 °C is its
            general rule for other meat.
          </p>
        </section>
        <section aria-labelledby="inside-kettle" className="lg:col-span-5">
          <h2 id="inside-kettle" className="text-heading font-black">
            Inside the kettle
          </h2>
          <ul className="mt-4 grid gap-3">
            {PIT_TEMPS.map(p => (
              <li
                key={p.name}
                className={clsx('rounded-md border border-l-8 border-border bg-surface px-4 py-3', heatClasses[p.heat])}
              >
                <span className="block font-mono text-title font-bold">{p.range}</span>
                <strong className="block">{p.name}</strong>
                <span className="text-caption text-muted">{p.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-caption text-muted">
            Measure at the grate beside the food. The lid gauge reads the dome, which on a low and slow often runs well
            above the grate.
          </p>
        </section>
      </div>
      <NextLesson from="temps" />
    </div>
  );
}
