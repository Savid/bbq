import { BASE, type KettleState } from './kettle';

/** A point in the side cutaway (640 × 520) or the top-down view (420 × 420). */
export type Point = readonly [number, number];

export interface Part {
  name: string;
  text: string;
  /** Where its number sits on each drawing; null when that drawing doesn't show it. */
  side: Point | null;
  top: Point | null;
}

export const PARTS: readonly Part[] = [
  {
    name: 'Lid handle',
    text: 'Lift the lid here; the shield under it keeps your knuckles off hot enamel. Lift to the side, not straight up, or you’ll suck ash onto the food.',
    side: [320, 50],
    top: null,
  },
  {
    name: 'Lid vent',
    text: 'Lets hot air and smoke out. Turn the lid so it sits over the food, away from the coals. Fully open for most cooks, about half closed to hold low and slow.',
    side: [410, 95],
    top: null,
  },
  {
    name: 'Lid thermometer',
    text: 'Shows the dome temperature at a glance. It reads wrong if it sits over the coals, so use a probe at grate level for long cooks.',
    side: [230, 95],
    top: null,
  },
  {
    name: 'Lid',
    text: 'Porcelain-enamelled steel. Traps heat so food cooks from all sides like an oven. Keep it on.',
    side: [156, 142],
    top: null,
  },
  {
    name: 'Tuck-Away lid holder',
    text: 'Hang the lid on the side of the bowl while you flip or check food, instead of putting a hot lid on the ground.',
    side: [104, 262],
    top: null,
  },
  {
    name: 'Bowl handle',
    text: 'Glass-reinforced nylon, with hooks for your tools. It also carries the bracket for Weber’s iGrill thermometer (sold separately).',
    side: [536, 236],
    top: null,
  },
  {
    name: 'Cooking grate',
    text: 'Stainless steel Gourmet BBQ System grate. Out to light the chimney, back in to preheat, brushed clean while hot.',
    side: [496, 280],
    top: [300, 345],
  },
  {
    name: 'Hinged sides',
    text: 'Two flip-up sections, so you can add briquettes or wood chunks mid-cook without moving the food.',
    side: null,
    top: [388, 210],
  },
  {
    name: 'Centre ring',
    text: 'Lifts out to take Gourmet BBQ System inserts like a pizza stone, wok or griddle (sold separately).',
    side: null,
    top: [210, 140],
  },
  {
    name: 'Char-Baskets',
    text: 'Two steel baskets that hold the coals in place. Together for a big direct fire, one each side for indirect, one alone for a hot zone. The Master-Touch Plus also comes with a Char-Ring and a diffuser plate.',
    side: [226, 312],
    top: [66, 210],
  },
  {
    name: 'Charcoal grate',
    text: 'The Rapidfire V-grate. Holds coals off the bottom so air flows up through them. Firelighters sit in its V channels, under the chimney.',
    side: [160, 336],
    top: [210, 300],
  },
  {
    name: 'Drip or water pan',
    text: 'Not included. Sits on the charcoal grate under food cooked indirectly, to catch fat or hold water. See the Drip tray page.',
    side: [320, 323],
    top: [210, 210],
  },
  {
    name: 'Bowl',
    text: 'Porcelain-enamelled steel. Holds the fire and reflects heat back up.',
    side: [470, 334],
    top: null,
  },
  {
    name: 'Bottom vents',
    text: 'Air in. More open, more air, hotter fire. Shut, and the fire goes out.',
    side: [320, 398],
    top: null,
  },
  {
    name: 'One-Touch handle',
    text: 'Swing it to open or close the three stainless blades of the bottom vents; it has a marked smoke setting. Swept back and forth on cold ash, it pushes ash into the catcher.',
    side: [436, 420],
    top: null,
  },
  {
    name: 'Ash catcher',
    text: 'Enclosed, high-capacity aluminium catcher. Keeps ash contained in wind; remove it to empty once the ash is cold.',
    side: [352, 452],
    top: null,
  },
  {
    name: 'Legs, wheels and rack',
    text: 'Three push-pin legs, two 20 cm moulded wheels, and a wire rack between the legs for gear. Park on level, non-flammable ground.',
    side: [468, 482],
    top: null,
  },
];

/** The kettle the parts diagram draws: set up for indirect, lid on. */
export const PARTS_STATE: KettleState = {
  ...BASE,
  lid: 'on',
  grate: true,
  coals: 'b2',
  pan: 'dripC',
  noVentMark: true,
};
