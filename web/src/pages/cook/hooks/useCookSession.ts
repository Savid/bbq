import { useStoredState } from '@/hooks/useStoredState';
import { sessionKey, type CookKey } from '@/lib/guide/cooks';
import type { When } from '@/lib/guide/planner';
import { isSession, NEW_SESSION, type Session } from '@/lib/guide/session';

export interface CookSession extends Session {
  answer: (key: string, value: string) => void;
  setWhen: (when: When) => void;
  /** Open cook mode, noting the time for a run sheet that starts now. */
  start: (now: number) => void;
  stop: () => void;
}

/** The docket for one cook, stored so a reload, or the home page, finds it where you left it. */
export function useCookSession(cook: CookKey): CookSession {
  const [session, setSession] = useStoredState(sessionKey(cook), NEW_SESSION, isSession);
  return {
    ...session,
    answer: (key, value) => setSession({ ...session, answers: { ...session.answers, [key]: value } }),
    setWhen: when => setSession({ ...session, when }),
    start: now => setSession({ ...session, cooking: true, startedAt: now }),
    stop: () => setSession({ ...session, cooking: false }),
  };
}
