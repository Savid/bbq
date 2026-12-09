import type { CookKey } from './cooks';

export type PlanKey = Exclude<CookKey, 'light'>;

interface PlanItem {
  /** Minutes before eating; 0 is when you eat. */
  offset: number;
  title: string;
  text: string;
}

export interface Plan {
  name: string;
  /** Prep that happens the day or night before. */
  before: string;
  items: readonly PlanItem[];
  note: string;
}

export const PLANS: Record<PlanKey, Plan> = {
  steak: {
    name: 'Steak',
    before:
      'Up to a day ahead: salt the steaks and leave them uncovered on a rack in the fridge (45 minutes is the minimum).',
    items: [
      {
        offset: -55,
        title: 'Light a full chimney',
        text: 'About 3 kg of Heat Beads Classic with 2–3 firelighters. 25–30 minutes.',
      },
      { offset: -22, title: 'Coals to one side, grate on, preheat', text: 'Lid on, every vent open.' },
      { offset: -12, title: 'Sear', text: 'About 2–3 minutes a side, lid down between flips.' },
      { offset: -6, title: 'Check, or finish on the cool side', text: '51 °C in the centre for medium-rare.' },
      { offset: -5, title: 'Rest', text: '5 minutes.' },
      { offset: 0, title: 'Eat', text: '' },
    ],
    note: 'Times assume 2.5–3 cm steaks. Thicker ones take longer on the cool side.',
  },
  wings: {
    name: 'Wings',
    before: 'The night before: pat dry, toss with salt and baking powder, fridge uncovered.',
    items: [
      {
        offset: -100,
        title: 'Light one basket’s worth',
        text: 'Enough Heat Beads to heap one Char-Basket. 25–30 minutes.',
      },
      { offset: -67, title: 'Basket and drip tray in, grate on', text: 'Preheat with the lid on.' },
      { offset: -57, title: 'Wings on the cool side', text: 'Lid on for 20 minutes.' },
      { offset: -37, title: 'Flip', text: 'Another 20 minutes.' },
      { offset: -14, title: 'Crisp over the coals', text: 'About 5 minutes, turning often.' },
      { offset: -5, title: 'Sauce', text: 'Toss off the grill.' },
      { offset: 0, title: 'Eat', text: '' },
    ],
    note: 'Big wings or a cool, windy day can add 10–15 minutes. Go by 77–80 °C, not the clock.',
  },
  chicken: {
    name: 'Whole chicken',
    before: 'The night before, if you can: pat dry, salt, fridge uncovered for crisper skin.',
    items: [
      {
        offset: -145,
        title: 'Light two baskets’ worth',
        text: 'About 3 kg of Heat Beads, enough to fill both Char-Baskets level.',
      },
      { offset: -112, title: 'Baskets each side, drip tray between', text: '' },
      { offset: -107, title: 'Grate on, lid on, preheat', text: 'Lid vent over the middle.' },
      { offset: -97, title: 'Chicken on', text: 'Breast up, over the tray.' },
      {
        offset: -37,
        title: 'First probe check',
        text: '75 °C in the thickest thigh. Not there? Check every 10 minutes.',
      },
      { offset: -15, title: 'Off and rest', text: '10–15 minutes, loosely covered.' },
      { offset: 0, title: 'Carve', text: '' },
    ],
    note: 'Planned for a 1.8–2 kg bird at about 1 hour 20 minutes, so there’s room to spare.',
  },
  'short-ribs': {
    name: 'Short ribs',
    before: 'The night before: trim, season with salt and pepper, fridge uncovered.',
    items: [
      {
        offset: -760,
        title: 'Build the snake, light about 6 beads',
        text: 'Snake, cherry chunks and water pan in. Small chimney load on a paver: about 40 minutes for Competition.',
      },
      {
        offset: -720,
        title: 'Fire on, grate and lid on',
        text: 'Lit beads on the head of the snake. Up to an hour to settle at 110–135 °C.',
      },
      { offset: -660, title: 'Ribs on', text: 'Bone-side down over the water pan, probe clipped at the grate.' },
      { offset: -450, title: 'Top up the water pan', text: 'Quick lid lift, warm water only.' },
      {
        offset: -300,
        title: 'Start probing',
        text: 'From about 6 hours in. Wrap at about 74 °C once the bark is set, if you like.',
      },
      {
        offset: -60,
        title: 'Latest finish, then rest',
        text: 'Wrapped, in a dry esky. Finished early? They hold for a couple of hours.',
      },
      { offset: 0, title: 'Serve', text: 'Slice between the bones.' },
    ],
    note: 'Planned on the long end, 10 hours plus an hour’s rest, so you’re never late. Ribs that finish early wait happily in the esky.',
  },
};

export const PLAN_KEYS = Object.keys(PLANS) as PlanKey[];

const DAY = 24 * 60;

/** "18:30" → minutes after midnight, or undefined if it isn't a time. */
export function parseTime(value: string): number | undefined {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return undefined;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return undefined;
  return hours * 60 + minutes;
}

export interface ClockTime {
  /** Like "6:30 pm". */
  label: string;
  /** How many days before the meal this falls: 0 the same day, 1 the day before. */
  daysBefore: number;
}

const formatter = new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

/** The clock time `offset` minutes from `serve` (minutes after midnight). */
export function clockAt(serve: number, offset: number): ClockTime {
  const at = serve + offset;
  const daysBefore = at < 0 ? Math.ceil(-at / DAY) : 0;
  const inDay = ((at % DAY) + DAY) % DAY;
  return { label: formatter.format(new Date(inDay * 60_000)), daysBefore };
}
