import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { SteakCut } from '@/components/Graphics/SteakCut';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { MEAT_TEMPS, PIT_TEMPS, type MeatGroup } from '@/lib/guide/reference';
import { DonenessSlider } from './components/DonenessSlider';

const GROUP_ORDER: readonly MeatGroup[] = ['Steak or lamb', 'Pork', 'Chicken', 'Mince', 'Low and slow'];

/** A row of choices, one pressed. */
function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}): JSX.Element {
  return (
    <div role="group" aria-label={label}>
      <p className="text-caption text-muted">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map(o => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={clsx(
              'h-9 rounded-md border px-3 text-secondary font-medium',
              o.value === value
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-surface hover:border-border-strong'
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** What are you cooking, how do you like it: the number to take it off at, big. */
function MyNumber(): JSX.Element {
  const [food, setFood] = useState('Steak or lamb, medium-rare');
  const row = MEAT_TEMPS.find(t => t.food === food) ?? MEAT_TEMPS[1];
  if (!row) throw new Error('no meat temperatures');
  const rows = MEAT_TEMPS.filter(t => t.group === row.group);
  const celsius = Number.parseInt(row.target, 10);
  const steak = row.group === 'Steak or lamb' && row.short !== 'Marinated';

  return (
    <section aria-labelledby="my-number" className="mt-4 rounded-lg border border-border bg-surface p-4">
      <h2 id="my-number" className="sr-only">
        What’s my number?
      </h2>
      <div className="grid items-center gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <Chips
            label="What are you cooking?"
            options={GROUP_ORDER.map(g => ({ value: g, label: g }))}
            value={row.group}
            onChange={group => {
              const first = MEAT_TEMPS.find(t => t.group === group && t.short === 'Medium-rare');
              setFood((first ?? MEAT_TEMPS.find(t => t.group === group))?.food ?? food);
            }}
          />
          {rows.length > 1 && (
            <Chips
              label="Which?"
              options={rows.map(t => ({ value: t.food, label: t.short }))}
              value={row.food}
              onChange={setFood}
            />
          )}
        </div>
        <div aria-live="polite" className="flex items-center gap-4 border-border lg:col-span-5 lg:border-l lg:pl-5">
          {steak && <SteakCut celsius={celsius} className="w-28 shrink-0" />}
          <div>
            <p className="text-caption text-muted">Take it off at</p>
            <p className="font-mono text-display font-medium text-target">{row.off}</p>
            <p className="mt-1 text-secondary">
              {!/^\d/.test(row.target)
                ? 'Done when a probe slides in like soft butter.'
                : row.target === row.off
                  ? 'That’s the number.'
                  : `Rests up to ${row.target}.`}{' '}
              <span className="text-muted">{row.note}.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** What's my number: pick the meat and how you like it. Then every temperature as tables, and the doneness slider. */
export function TempsPage(): JSX.Element {
  return (
    <div>
      <PageHeader
        title="What’s my number?"
        summary="Cook to the number, not the clock. Meat keeps climbing 3–6 °C while it rests, so take it off a little early."
      />
      <MyNumber />
      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <section aria-labelledby="inside-meat" className="xl:col-span-7">
          <h2 id="inside-meat" className="text-title">
            Inside the meat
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
            Steak numbers are Weber’s. Australian Beef’s chart runs warmer (medium-rare 60–65 °C), so pick the one that
            matches how you like it. Chicken, pork mince and sausages follow FSANZ: 75 °C in the centre; 70 °C is its
            general rule for other meat.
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
