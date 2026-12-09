import type { JSX } from 'react';
import { Icon } from '@/components/Graphics/Icon';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { FIRE_BANS, SHUTDOWN } from '@/lib/guide/reference';

/** Putting the fire out, cleaning up, and the fire-ban rules state by state. */
export function FinishPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader lessonKey="finish" title="Shut down, clean up, stay safe" />
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {SHUTDOWN.map(block => (
          <section
            key={block.title}
            aria-labelledby={`fin-${block.icon}`}
            className="rounded-lg border border-border bg-surface p-5"
          >
            <h2 id={`fin-${block.icon}`} className="flex items-center gap-2 text-title font-bold">
              <Icon name={block.icon} className="size-5 text-accent" />
              {block.title}
            </h2>
            <ul className="mt-3 grid list-disc gap-1.5 pl-5">
              {block.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section aria-labelledby="fire-bans" className="mt-12">
        <h2 id="fire-bans" className="text-heading font-black">
          Fire bans
        </h2>
        <p className="mt-1 max-w-narrow text-muted">
          Check your fire service’s ratings before you light up. A charcoal kettle is solid fuel, so most bans cover it.
        </p>
        <ul className="mt-5 grid gap-px overflow-hidden rounded-lg border border-border bg-border">
          {FIRE_BANS.map(ban => (
            <li key={ban.state} className="grid gap-1 bg-surface px-5 py-4 sm:grid-cols-12 sm:gap-6">
              <strong className="font-mono text-lead sm:col-span-2">{ban.state}</strong>
              <span className="sm:col-span-7">{ban.rule}</span>
              <span className="sm:col-span-3 sm:text-right">
                {ban.href && (
                  <a href={ban.href} className="font-semibold text-accent underline underline-offset-4">
                    {ban.site}
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <NextLesson from="finish" />
    </div>
  );
}
