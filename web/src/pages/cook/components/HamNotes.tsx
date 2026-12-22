import { useId, type JSX } from 'react';
import { HAM_KEEP, HAM_SKIN, type HamRow } from '@/lib/guide/ham';

/** Questions and their short answers, each with why under or beside it. */
function Answers({ title, intro, rows }: { title: string; intro: string; rows: readonly HamRow[] }): JSX.Element {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mt-8">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      <p className="mt-0.5 max-w-narrow text-secondary text-muted">{intro}</p>
      <table className="mt-2 w-full border-collapse text-left text-secondary">
        <tbody>
          {rows.map(row => (
            <tr key={row.title} className="border-t border-border align-top">
              <td className="w-28 py-1.5 pr-3 font-mono text-accent">{row.verdict}</td>
              <td className="py-1.5 pr-3 font-medium sm:w-48">
                {row.title}
                <span className="block font-normal text-muted sm:hidden">{row.text}</span>
              </td>
              <td className="py-1.5 text-muted max-sm:hidden">{row.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** What a cooked ham's skin can and can't do, and how to keep the ham before and after. */
export function HamNotes(): JSX.Element {
  return (
    <>
      <Answers
        title="Will the skin crisp?"
        intro="Not on the ham. The crust comes from the fat under it, and the crunch from the rind on the side."
        rows={HAM_SKIN}
      />
      <Answers
        title="Keeping the ham"
        intro="Weber has a 5–6 kg ham feeding 10–12, so plan for leftovers."
        rows={HAM_KEEP}
      />
    </>
  );
}
