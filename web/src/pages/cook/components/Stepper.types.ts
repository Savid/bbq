import type { CookKey, Step } from '@/lib/guide/cooks';
import type { ClockTime } from '@/lib/guide/schedule';

export interface StepperProps {
  /** Which cook, for where its place is kept. */
  cook: CookKey;
  /** The steps, as the docket's answers make them. */
  steps: readonly Step[];
  /** Each step's clock time. */
  times: readonly ClockTime[];
  /** Past the last step. */
  onFinish: () => void;
}
