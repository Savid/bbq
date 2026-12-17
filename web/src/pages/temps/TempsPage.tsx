import type { JSX } from 'react';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { MEAT_TEMPS, PIT_TEMPS } from '@/lib/guide/reference';
import { DonenessSlider } from './components/DonenessSlider';
import { QuickTemps } from './components/QuickTemps';

/** Temperatures inside the meat and inside the kettle, with the doneness slider. */
export function TempsPage(): JSX.Element {
  return (
    <div>
      <PageHeader
        title="Temperature cheat sheet"
        summary="Cook to the number, not the clock. Meat keeps climbing 3–6 °C while it rests, so take it off a little early."
      />
      <div className="mt-4 grid gap-8 xl:grid-cols-12">
        <section aria-labelledby="inside-meat" className="xl:col-span-7">
          <QuickTemps />
          <h2 id="inside-meat" className="mt-6 text-title">
            Everything, inside the meat
          </h2>
          <table className="mt-2 w-full border-collapse text-left text-secondary">
            <thead>
              <tr className="border-b border-border text-caption text-muted">
                <th className="py-1.5 pr-3 font-medium">Food</th>
                <th className="py-1.5 pr-3 text-right font-medium">Off at</th>
                <th className="py-1.5 pr-3 text-right font-medium">Aim</th>
                <th className="py-1.5 font-medium max-md:hidden">Notes</th>
              </tr>
            </thead>
            <tbody>
              {MEAT_TEMPS.map(t => (
                <tr key={t.food} className="border-b border-border align-top">
                  <td className="py-1.5 pr-3">
                    {t.food}
                    <span className="block text-caption text-muted md:hidden">{t.note}</span>
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono whitespace-nowrap text-target">{t.off}</td>
                  <td className="py-1.5 pr-3 text-right font-mono whitespace-nowrap">{t.target}</td>
                  <td className="py-1.5 text-muted max-md:hidden">{t.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-caption text-muted">
            Steak’s rested numbers are Weber AU’s, and it comes off 3 °C under them. Australian Beef’s chart runs warmer
            (medium-rare 60–65 °C), so pick the one that matches how you like it. Lamb follows Australian Lamb, whose
            chart is the same as Australian Beef’s. Whole steaks and chops can be pink inside; marinated or tenderised
            from the shop, chicken, mince and sausages go to 75 °C in the centre (FSANZ and the Food Safety Information
            Council).
          </p>
        </section>
        <div className="flex flex-col gap-6 xl:col-span-5">
          <DonenessSlider />
          <section aria-labelledby="inside-kettle">
            <h2 id="inside-kettle" className="text-title">
              Inside the kettle
            </h2>
            <table className="mt-2 w-full border-collapse text-left text-secondary">
              <tbody>
                {PIT_TEMPS.map(p => (
                  <tr key={p.name} className="border-b border-border align-top first:border-t">
                    <td className="w-28 py-1.5 pr-3 font-mono whitespace-nowrap">{p.range}</td>
                    <td className="py-1.5">
                      <span className="font-medium">{p.name}</span>
                      <span className="block text-muted">{p.text}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-caption text-muted">
              Measure at the grate beside the food. The lid gauge reads the dome, which on a low and slow often runs
              well above the grate.
            </p>
          </section>
        </div>
      </div>
      <NextLesson from="temps" />
    </div>
  );
}
