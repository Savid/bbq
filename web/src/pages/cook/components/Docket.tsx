import type { JSX } from 'react';
import { COOKS, docketItems, type Answers, type CookKey } from '@/lib/guide/cooks';
import type { Timing } from '@/pages/cook/hooks/useOrder';
import { WakeLockToggle } from './WakeLockToggle';

interface DocketProps {
  cook: CookKey;
  answers: Answers;
  timing: Timing;
  setTime: boolean;
  editing: boolean;
  onEdit: () => void;
  onEnd: () => void;
}

/** The order pinned above a cook in progress: what you asked for and when you eat, to change or end. */
export function Docket({ cook, answers, timing, setTime, editing, onEdit, onEnd }: DocketProps): JSX.Element {
  const def = COOKS[cook];
  const items = docketItems(cook, answers);
  return (
    <div
      aria-label="Docket"
      role="region"
      className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-dashed border-border-strong bg-surface px-3 py-2"
    >
      <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
        <p className="font-mono text-micro tracking-wide text-muted uppercase">Docket</p>
        <p className="font-mono text-secondary">
          {items.length > 0 ? items.join(' · ') : def.title}
          <span className="text-muted"> · </span>
          <span className="text-accent">
            {def.eats ? (setTime ? 'eat' : 'ready') : 'coals'} {timing.end.label}
          </span>
        </p>
      </div>
      <div className="flex flex-1 items-center gap-3 sm:flex-none">
        <span className="mr-auto">
          <WakeLockToggle initial />
        </span>
        {(def.questions.length > 0 || def.eats) && (
          <button
            type="button"
            onClick={onEdit}
            aria-expanded={editing}
            className="h-8 rounded-md border border-border px-2.5 text-secondary font-medium hover:bg-sunken"
          >
            {editing ? 'Done' : 'Change'}
          </button>
        )}
        <button
          type="button"
          onClick={onEnd}
          className="h-8 rounded-md px-2 text-secondary text-muted hover:bg-sunken hover:text-foreground"
        >
          End cook
        </button>
      </div>
    </div>
  );
}
