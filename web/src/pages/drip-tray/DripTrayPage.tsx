import type { JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { BASE, type KettleState } from '@/lib/guide/kettle';
import { DRIP_TRAY_ROWS, DRIP_TRAY_RULES } from '@/lib/guide/reference';

const ROAST: KettleState = { ...BASE, lid: 'on', grate: true, coals: 'b2', pan: 'dripC', food: 'chicken', vent: 'c' };

/** When a drip tray goes in, shown on Weber's classic indirect roast. */
export function DripTrayPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="drip-tray"
        title="When to use a drip tray"
        summary="Whenever food cooks over the empty part of the kettle. Shown here: a whole chicken between two baskets, Weber’s classic indirect setup."
      />
      <p className="mt-6 flex max-w-narrow items-start gap-3 rounded-lg bg-foreground px-5 py-4 text-lead text-background">
        <Icon name="tray" className="mt-1 size-5" />
        <span>
          <strong>Short answer:</strong> food over the empty side gets a tray underneath. Food straight over the coals
          doesn’t.
        </span>
      </p>
      <div className="mt-8">
        <KettleStage state={ROAST} />
      </div>
      <table className="mt-8 w-full border-collapse text-left max-md:block">
        <thead className="max-md:hidden">
          <tr className="font-mono text-micro tracking-wide text-muted uppercase">
            <th className="border-b-2 border-border px-3 py-2 font-semibold">Cook</th>
            <th className="border-b-2 border-border px-3 py-2 font-semibold">Drip tray?</th>
            <th className="border-b-2 border-border px-3 py-2 font-semibold">How</th>
          </tr>
        </thead>
        <tbody className="max-md:block">
          {DRIP_TRAY_ROWS.map(row => (
            <tr key={row.cook} className="border-b border-border max-md:grid max-md:gap-1 max-md:py-3">
              <td className="p-3 font-semibold max-md:p-0">{row.cook}</td>
              <td className="p-3 max-md:p-0">
                <span
                  className={clsx(
                    'rounded-full px-2.5 py-0.5 text-caption font-bold whitespace-nowrap',
                    row.tray === 'No' ? 'bg-sunken text-muted' : 'bg-accent text-accent-foreground'
                  )}
                >
                  {row.tray}
                </span>
              </td>
              <td className="p-3 text-muted max-md:p-0">{row.how}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mt-12 text-heading font-black">The rules</h2>
      <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {DRIP_TRAY_RULES.map(rule => (
          <li key={rule.title} className="border-t-2 border-foreground py-4">
            <strong className="block font-display text-title font-bold">{rule.title}</strong>
            <span className="text-muted">{rule.text}</span>
          </li>
        ))}
      </ul>
      <NextLesson from="drip-tray" />
    </div>
  );
}
