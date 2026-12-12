import { sessionKey, type Answers, type CookKey } from './cooks';
import { parseTime, type When } from './planner';

/** A cook's docket, kept across visits: the answers, when it's for, and whether it's on the grill. */
export interface Session {
  answers: Answers;
  when: When;
  /** Cook mode is open. */
  cooking: boolean;
  /** When cook mode was last started, in ms, for a run sheet that starts now. */
  startedAt?: number;
}

export const NEW_SESSION: Session = { answers: {}, when: { mode: 'now' }, cooking: false };

function isWhen(v: unknown): v is When {
  if (typeof v !== 'object' || v === null) return false;
  const w = v as { mode?: unknown; time?: unknown };
  return w.mode === 'now' || (w.mode === 'at' && typeof w.time === 'string' && parseTime(w.time) !== undefined);
}

export function isSession(v: unknown): v is Session {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Partial<Session>;
  return (
    typeof s.answers === 'object' &&
    s.answers !== null &&
    Object.values(s.answers).every(a => typeof a === 'string') &&
    isWhen(s.when) &&
    typeof s.cooking === 'boolean' &&
    (s.startedAt === undefined || typeof s.startedAt === 'number')
  );
}

/** A cook's stored docket, or a new one. */
export function readSession(cook: CookKey): Session {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(sessionKey(cook)) ?? 'null');
    return isSession(value) ? value : NEW_SESSION;
  } catch {
    return NEW_SESSION;
  }
}

/** Change a cook's stored docket from another page, such as the doneness the temperature page picked. */
export function editSession(cook: CookKey, edit: (session: Session) => Session): void {
  try {
    window.localStorage.setItem(sessionKey(cook), JSON.stringify(edit(readSession(cook))));
  } catch {
    // Private mode or a full store: the cook opens on its own answers.
  }
}
