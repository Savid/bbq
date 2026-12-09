import type { JSX } from 'react';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { BASE, type KettleState } from '@/lib/guide/kettle';
import { DRIP_TRAY_ROWS, DRIP_TRAY_RULES } from '@/lib/guide/reference';

const ROAST: KettleState = { ...BASE, lid: 'on', grate: true, coals: 'b2', pan: 'dripC', food: 'chicken', vent: 'c' };

/** When a drip tray goes in, shown on Weber's classic indirect roast. */
export function DripTrayPage(): JSX.Element {
  return (
    <div>
      <PageHeader
        title="When to use a drip tray"
        summary="Food over the empty side gets a tray underneath. Food straight over the coals doesn’t. Shown: a whole chicken between two baskets, Weber’s classic indirect setup."
      />
      <div className="mt-4">
        <KettleStage state={ROAST} />
      </div>
      <table className="mt-6 w-full border-collapse text-left text-secondary">
        <thead>
          <tr className="border-b border-border text-caption text-muted">
            <th className="py-1.5 pr-3 font-medium">Cook</th>
            <th className="py-1.5 pr-3 font-medium">Tray</th>
            <th className="py-1.5 font-medium max-md:hidden">How</th>
          </tr>
        </thead>
        <tbody>
          {DRIP_TRAY_ROWS.map(row => (
            <tr key={row.cook} className="border-b border-border align-top">
              <td className="py-1.5 pr-3 font-medium">
                {row.cook}
                <span className="block font-normal text-muted md:hidden">{row.how}</span>
              </td>
              <td className="py-1.5 pr-3 whitespace-nowrap">{row.tray}</td>
              <td className="py-1.5 text-muted max-md:hidden">{row.how}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mt-8 text-title">The rules</h2>
      <dl className="mt-2 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {DRIP_TRAY_RULES.map(rule => (
          <div key={rule.title} className="border-t border-border pt-2">
            <dt className="text-secondary font-medium">{rule.title}</dt>
            <dd className="text-secondary text-muted">{rule.text}</dd>
          </div>
        ))}
      </dl>
      <NextLesson from="drip-tray" />
    </div>
  );
}
