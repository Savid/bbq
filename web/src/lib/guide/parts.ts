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
    side: [320, 71],
    top: null,
  },
  {
    name: 'Lid vent',
    text: 'Lets hot air and smoke out. Turn the lid so it sits over the food, away from the coals. Fully open for most cooks, about half closed to hold low and slow.',
    side: [452, 118],
    top: null,
  },
  {
    name: 'Lid thermometer',
    text: 'Shows the dome temperature at a glance. It reads wrong if it sits over the coals, so use a probe at grate level for long cooks.',
    side: [244, 110],
    top: null,
  },
  {
    name: 'Lid',
    text: 'Porcelain-enamelled steel. Traps heat so food cooks from all sides like an oven. Keep it on.',
    side: [170, 156],
    top: null,
  },
  {
    name: 'Tuck-Away lid holder',
    text: 'Hang the lid on the side of the bowl while you flip or check food, instead of putting a hot lid on the ground.',
    side: [556, 300],
    top: [444, 210],
  },
  {
    name: 'Bowl handle',
    text: 'Glass-reinforced nylon, with hooks for your tools. It also carries the bracket for Weber’s iGrill thermometer (sold separately).',
    side: [99, 268],
    top: [-17, 210],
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
    top: [361, 150],
  },
  {
    name: 'Centre ring',
    text: 'Lifts out to take Gourmet BBQ System inserts like a pizza stone, wok or griddle (sold separately).',
    side: null,
    top: [210, 112],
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
    side: [174, 338],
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
    side: [443, 372],
    top: null,
  },
  {
    name: 'Bottom vents',
    text: 'Air in. More open, more air, hotter fire. Shut, and the fire goes out.',
    side: [320, 413],
    top: null,
  },
  {
    name: 'One-Touch handle',
    text: 'The handle in the slot of the vented band. Slide it to open or close the three stainless blades of the bottom vents; the band marks a smoke setting. Swept back and forth on cold ash, it pushes ash into the catcher.',
    side: [270, 462],
    top: null,
  },
  {
    name: 'Ash catcher',
    text: 'A vented stainless band round the bottom of the bowl with an enclosed, high-capacity bucket under it. Keeps ash contained in wind; unhook the bucket to empty it once the ash is cold.',
    side: [320, 506],
    top: null,
  },
  {
    name: 'Legs, wheels and rack',
    text: 'Three push-pin legs, two 20 cm moulded wheels on the back pair, and a wire rack between the legs for gear. Park on level, non-flammable ground.',
    side: [428, 700],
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
