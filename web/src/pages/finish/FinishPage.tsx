import type { JSX } from 'react';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { FIRE_BANS, SHUTDOWN } from '@/lib/guide/reference';

/** Putting the fire out, cleaning up, and the fire-ban rules state by state. */
export function FinishPage(): JSX.Element {
  return (
    <div>
      <PageHeader title="Shut down, clean up, stay safe" />
      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        {SHUTDOWN.map(block => (
          <section key={block.title} aria-labelledby={`fin-${block.icon}`}>
            <h2 id={`fin-${block.icon}`} className="text-title">
              {block.title}
            </h2>
            <ul className="mt-1 grid list-disc gap-1 pl-4 text-secondary marker:text-muted">
              {block.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section aria-labelledby="fire-bans" className="mt-8">
        <h2 id="fire-bans" className="text-title">
          Fire bans
        </h2>
        <p className="mt-0.5 text-secondary text-muted">
          A charcoal kettle is solid fuel, so most bans cover it. Check your fire service before you light up.
        </p>
        <table className="mt-2 w-full border-collapse text-left text-secondary">
          <tbody>
            {FIRE_BANS.map(ban => (
              <tr key={ban.state} className="border-b border-border align-top first:border-t">
                <td className="w-32 py-1.5 pr-3 font-mono font-medium">{ban.state}</td>
                <td className="py-1.5 pr-3">
                  {ban.rule}
                  {ban.href && (
                    <a href={ban.href} className="block text-accent underline underline-offset-2 sm:hidden">
                      {ban.site}
                    </a>
                  )}
                </td>
                <td className="py-1.5 text-right whitespace-nowrap max-sm:hidden">
                  {ban.href && (
                    <a href={ban.href} className="text-accent underline underline-offset-2">
                      {ban.site}
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <NextLesson from="finish" />
    </div>
  );
}
