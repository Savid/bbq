import { useNow } from '@/hooks/useNow';
import { useStoredState } from '@/hooks/useStoredState';
import { answersFor, orderKey, planFor, stepKey, type Answers, type CookKey, type CookPlan } from '@/lib/guide/cooks';
import { clockAt, offsets, parseTime, type ClockTime } from '@/lib/guide/schedule';

/** A cook's docket as stored: the answers, when you eat ("asap" or "18:30"), and when it started. */
interface Order {
  answers: Record<string, string>;
  eat: string;
  /** When "Start cooking" was pressed, in ms; null until then. */
  started: number | null;
}

/** The run sheet's clock: when each step starts, worked back from dinner or forward from lighting up. */
export interface Timing {
  times: readonly ClockTime[];
  /** The whole cook, in minutes. */
  total: number;
  /** When it's ready to eat. */
  end: ClockTime;
  /** Minutes from now until the first step; below zero once it's past. */
  untilStart: number;
  /** When the prep has to start, if it has a deadline and you eat at a set time. */
  prepBy?: ClockTime;
}

export interface OrderState {
  order: Order;
  answers: Answers;
  plan: CookPlan;
  timing: Timing;
  setAnswer: (key: string, value: string) => void;
  setEat: (eat: string) => void;
  start: () => void;
  stop: () => void;
}

const EMPTY: Order = { answers: {}, eat: 'asap', started: null };
const DAY = 24 * 60;

const isOrder = (v: unknown): v is Order => {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Order;
  return (
    typeof o.answers === 'object' &&
    o.answers !== null &&
    (o.eat === 'asap' || parseTime(o.eat) !== undefined) &&
    (o.started === null || typeof o.started === 'number')
  );
};

const minutesOfDay = (ms: number): number => {
  const d = new Date(ms);
  return d.getHours() * 60 + d.getMinutes();
};

function timingFor(plan: CookPlan, order: Order, now: number): Timing {
  const { starts, total } = offsets(plan.steps);
  const nowMin = minutesOfDay(now);
  const eat = parseTime(order.eat);
  if (eat !== undefined) {
    // Not started yet, a time already gone today means tomorrow.
    const eatAbs = order.started === null && eat < nowMin ? eat + DAY : eat;
    return {
      times: starts.map(s => clockAt(eat, s - total)),
      total,
      end: clockAt(eat, 0),
      untilStart: eatAbs - total - nowMin,
      prepBy: plan.prepLead === undefined ? undefined : clockAt(eat, -total - plan.prepLead),
    };
  }
  const anchor = order.started === null ? nowMin : minutesOfDay(order.started);
  return {
    times: starts.map(s => clockAt(anchor, s)),
    total,
    end: clockAt(anchor, total),
    untilStart: 0,
  };
}

/** A cook's docket, kept in localStorage: the answers, the plan they make and its clock times. */
export function useOrder(cook: CookKey): OrderState {
  const [order, setOrder] = useStoredState<Order>(orderKey(cook), EMPTY, isOrder);
  const now = useNow(15_000);
  const answers = answersFor(cook, order.answers);
  const plan = planFor(cook, answers);

  return {
    order,
    answers,
    plan,
    timing: timingFor(plan, order, now),
    setAnswer: (key, value) => setOrder({ ...order, answers: { ...answers, [key]: value } }),
    setEat: eat => setOrder({ ...order, eat }),
    start: () => {
      try {
        window.localStorage.setItem(stepKey(cook), '0');
      } catch {
        // Private mode: the stepper starts at the top anyway.
      }
      setOrder({ ...order, answers: { ...answers }, started: Date.now() });
      window.scrollTo?.({ top: 0 });
    },
    stop: () => setOrder({ ...order, started: null }),
  };
}
