import { accumulate, type KettleState } from './kettle';

export type CookKey = 'light' | 'steak' | 'wings' | 'chicken' | 'short-ribs';

interface Step {
  title: string;
  text: string;
  /** What changes on the kettle at this step. */
  change: Partial<KettleState>;
  tip?: string;
  /** A one-tap timer: minutes and what it's for. */
  timer?: { minutes: number; label: string };
}

export interface Cook {
  key: CookKey;
  title: string;
  /** One line under the title. */
  summary: string;
  /** Prep that happens before the fire, if any. */
  before?: string;
  stats: readonly { label: string; value: string }[];
  steps: readonly Step[];
}

const SHUT = { food: null, vents: 'closed', lv: 'closed' } as const;

export const COOKS: Record<CookKey, Cook> = {
  light: {
    key: 'light',
    title: 'Light the chimney',
    summary: 'Firelighters on the charcoal grate, chimney over the top. No lighter fluid.',
    stats: [
      { label: 'Chimney load', value: 'depends on the cook' },
      { label: 'Firelighters', value: '2–3 cubes' },
      { label: 'Wait', value: '25–30 min Classic, 40 Competition' },
      { label: 'Ready when', value: 'top beads grey' },
      { label: 'Gear', value: 'welding gloves' },
    ],
    steps: [
      {
        title: 'Get the kettle ready',
        text: 'Swing the One-Touch handle side to side to sweep old ash into the catcher, then leave the bottom vents wide open. Lid off and into the Tuck-Away holder with its vent open. Lift out the cooking grate.',
        change: {},
      },
      {
        title: 'Fill the chimney',
        text: 'Stand it on a paver beside the kettle and fill it. Full for a hot direct fire (Heat Beads put that at about 3 kg), enough to fill the Char-Baskets for indirect, or about 6 Heat Beads to start a snake. Each cook page says how much.',
        change: { chim: 'ground' },
      },
      {
        title: 'Light the firelighters',
        text: 'Two or three cubes in the V of the charcoal grate, on the side where the fire will go. Light them with a long match.',
        change: { cubes: true },
      },
      {
        title: 'Sit the chimney over them',
        text: 'Gloves on. Lift the full chimney by its handle and stand it straight down over the burning cubes.',
        change: { chim: 'on' },
      },
      {
        title: 'Wait for grey',
        text: 'Heat Beads Classic take about 25–30 minutes, Competition about 40. Ready when flames lick out the top and the top briquettes are mostly coated in grey ash. Start the timer.',
        change: { chim: 'onLit' },
        timer: { minutes: 30, label: 'Chimney' },
      },
      {
        title: 'Pour where the fire belongs',
        text: 'Gloves on, both hands. Tip the coals straight onto one side of the grate or into the Char-Baskets. Each cook page shows where.',
        change: { chim: 'pour', coals: 'b1', cubes: false },
      },
      {
        title: 'Grate on, lid on, preheat',
        text: 'Cooking grate in, lid on with the lid vent over where the food will go. Preheat 5–10 minutes, then brush the grate clean.',
        change: { chim: null, grate: true, lid: 'on' },
        timer: { minutes: 5, label: 'Preheat' },
      },
    ],
  },
  steak: {
    key: 'steak',
    title: 'Steak',
    summary: 'Two-zone, hot and fast. Sear over the coals, finish on the cool side if it needs longer.',
    before: 'Salt the steaks 45 minutes ahead and leave them uncovered. Pat dry just before cooking.',
    stats: [
      { label: 'Fuel', value: 'a full chimney' },
      { label: 'Grill', value: 'direct high, 250–290 °C' },
      { label: 'Time', value: '10–20 min' },
      { label: 'Take off at', value: '51 °C for medium-rare' },
      { label: 'Drip tray', value: 'not needed' },
    ],
    steps: [
      {
        title: 'Light a full chimney',
        text: 'About 3 kg of Heat Beads Classic, Heat Beads’ amount for direct high heat; with Weber briquettes, count 45–50. The Light it page walks you through it.',
        change: { chim: 'onLit', cubes: false },
        timer: { minutes: 30, label: 'Chimney' },
      },
      {
        title: 'Spread over one half',
        text: 'Pour and spread them over one half of the charcoal grate. The empty half is your cool zone and your escape route.',
        change: { chim: null, coals: 'bank' },
      },
      {
        title: 'Grate on, lid on, preheat',
        text: 'Every vent fully open, lid vent turned over the empty side. 5–10 minutes, then brush the grate.',
        change: { grate: true, lid: 'on' },
        timer: { minutes: 5, label: 'Preheat' },
      },
      {
        title: 'Sear over the coals',
        text: 'Lid down, turn once halfway: about 2–3 minutes a side for a 2.5 cm steak. Weber puts it at 6–8 minutes all up.',
        change: { food: 'steakL' },
        tip: 'Thicker than 3 cm? Weber gives a 4 cm steak 4–6 minutes over the coals, then 10–15 on the cool side. Or reverse it: cool side first until about 49 °C inside, then sear hard.',
        timer: { minutes: 3, label: 'Sear, first side' },
      },
      {
        title: 'Finish on the cool side',
        text: 'Still under, or flaring up? Slide it across, lid on, until the centre reads 51 °C.',
        change: { food: 'steakR' },
      },
      {
        title: 'Rest, then shut down',
        text: 'Rest 5 minutes; it climbs 3–6 °C to about 54 °C, medium-rare. Take it off at about 46 °C for rare, 57 °C for medium. Then close every vent.',
        change: SHUT,
        tip: 'Marinated or needle-tenderised supermarket steak is the exception: food-safety advice is 75 °C in the centre.',
        timer: { minutes: 5, label: 'Rest' },
      },
    ],
  },
  wings: {
    key: 'wings',
    title: 'Chicken wings',
    summary: 'One basket of hot coals, wings on the other side over a drip tray, then a quick crisp over the fire.',
    before:
      'Pat the wings very dry, then toss with salt, spices and about 1 tsp aluminium-free baking powder (not bicarb) per 500 g. Overnight in the fridge uncovered is even better.',
    stats: [
      { label: 'Fuel', value: 'one Char-Basket, heaped' },
      { label: 'Grill', value: 'about 190–220 °C' },
      { label: 'Time', value: '40–50 min' },
      { label: 'Take off at', value: '75 °C safe, 77–80 °C tender' },
      { label: 'Drip tray', value: 'yes, empty foil tray' },
    ],
    steps: [
      {
        title: 'Light one basket’s worth',
        text: 'Enough Heat Beads to heap one Char-Basket, Heat Beads’ load for high indirect heat; with Weber briquettes, 22–24. About 25–30 minutes until mostly grey.',
        change: { chim: 'onLit', cubes: false },
        timer: { minutes: 30, label: 'Chimney' },
      },
      {
        title: 'One basket, one drip tray',
        text: 'Pour into one Char-Basket against the wall. An empty foil tray on the other side catches the fat: fewer flare-ups, cleaner kettle.',
        change: { chim: null, coals: 'b1', pan: 'dripR' },
      },
      {
        title: 'Grate on, lid on, preheat',
        text: 'A hinged side of the grate over the basket, so you can add coals later. 5–10 minutes, both vents open, lid vent over the empty side.',
        change: { grate: true, lid: 'on' },
        timer: { minutes: 5, label: 'Preheat' },
      },
      {
        title: 'Wings on the cool side',
        text: 'One layer over the drip tray, thick ends toward the coals. Lid on for 20 minutes. No peeking.',
        change: { food: 'wingsR' },
        timer: { minutes: 20, label: 'Wings, first side' },
      },
      {
        title: 'Flip, then 20 more minutes',
        text: 'Turn every wing over. Hot is good here: the skin needs about 190–220 °C to render and crisp.',
        change: {},
        timer: { minutes: 20, label: 'Wings, second side' },
      },
      {
        title: 'Crisp over the coals',
        text: 'About 5 minutes over the fire, turning often, until the skin blisters. They flare, so stay right there.',
        change: { food: 'wingsL' },
        timer: { minutes: 5, label: 'Crisp' },
      },
      {
        title: 'Check, sauce, shut down',
        text: '75 °C is the Australian food-safety number; wings are at their best around 77–80 °C, when the joints go tender. Toss in sauce off the grill, then close every vent.',
        change: SHUT,
      },
    ],
  },
  chicken: {
    key: 'chicken',
    title: 'Whole roast chicken',
    summary:
      'Weber’s classic indirect setup: a basket of coals each side, a drip tray in the middle, the chicken over the tray.',
    before:
      'Pat the chicken dry inside and out, then rub with oil, salt and pepper. Salted the night before and left uncovered in the fridge, the skin crisps better.',
    stats: [
      { label: 'Fuel', value: 'both Char-Baskets, level full' },
      { label: 'Grill', value: 'indirect medium, 190–230 °C' },
      { label: 'Time', value: 'about 1–1½ h for 1.8–2 kg' },
      { label: 'Take off at', value: '75 °C in the thickest thigh' },
      { label: 'Drip tray', value: 'yes, between the baskets' },
    ],
    steps: [
      {
        title: 'Light two baskets’ worth',
        text: 'Enough to fill both Char-Baskets level, about 3 kg of Heat Beads for medium indirect heat; with Weber briquettes, 18–20 per basket. 25–30 minutes until mostly grey.',
        change: { chim: 'onLit', cubes: false },
        timer: { minutes: 30, label: 'Chimney' },
      },
      {
        title: 'A basket each side, tray between',
        text: 'Pour into both Char-Baskets and push them against the wall on opposite sides. A foil drip tray goes on the charcoal grate in the middle.',
        change: { chim: null, coals: 'b2', pan: 'dripC' },
      },
      {
        title: 'Grate on, lid on, preheat',
        text: 'Grate handles over the baskets, so the hinged sides sit above the coals. Lid on with the vent centred over the middle, not over a basket. 5–10 minutes, then brush.',
        change: { grate: true, lid: 'on', vent: 'c' },
        timer: { minutes: 5, label: 'Preheat' },
      },
      {
        title: 'Chicken in the middle',
        text: 'Breast up, straight over the drip tray. Lid on, and leave it alone for the first hour.',
        change: { food: 'chicken' },
        timer: { minutes: 60, label: 'First probe check' },
      },
      {
        title: 'Check at 1 hour',
        text: 'Probe the thickest part of the thigh, away from the bone. Under 75 °C? Lid back on and check every 10 minutes.',
        change: {},
        timer: { minutes: 10, label: 'Check again' },
      },
      {
        title: 'Rest, then carve',
        text: '10–15 minutes loosely covered; it climbs a few degrees. Close every vent to put the fire out. The drippings in the tray make the gravy.',
        change: SHUT,
        timer: { minutes: 15, label: 'Rest' },
      },
    ],
  },
  'short-ribs': {
    key: 'short-ribs',
    title: 'Cherry-smoked beef short ribs',
    summary:
      'Low and slow on the snake method. Cherry chunks smoke for the first few hours; the water pan keeps the heat steady.',
    before:
      'Ask for a 3-bone rack of beef short ribs (plate ribs); 4-bone chuck racks are thinner and usually finish sooner. Trim the thick, hard fat off the top but leave the membrane on the bone side. Coat with coarse salt and pepper, half and half, then overnight in the fridge uncovered if you can.',
    stats: [
      { label: 'Fuel', value: 'snake, 2 wide + 1 on top' },
      { label: 'Grill', value: '110–135 °C at the grate' },
      { label: 'Time', value: '6–10 hours' },
      { label: 'Take off at', value: 'about 95 °C, probe-tender' },
      { label: 'Water pan', value: 'warm water, top up at 3–4 h' },
    ],
    steps: [
      {
        title: 'Build the snake',
        text: 'Heat Beads Competition (black bag) or Wood Charcoal (green bag) round the outside of the charcoal grate, about half way: two side by side, then a single row on top. Leave the first 4 without a top row so the fire starts gently.',
        change: { coals: 'snake', lit: false },
      },
      {
        title: 'Cherry chunks at the front',
        text: '3–4 chunks sitting on top of the snake, spaced out along its first part. No need to soak them.',
        change: { chunks: true },
      },
      {
        title: 'Water pan in the middle',
        text: 'Your enamel tray on the charcoal grate in the middle, filled with warm water.',
        change: { pan: 'water' },
      },
      {
        title: 'Light about 6 beads',
        text: 'Heat Beads say about 6; Weber lights 8–10. In the chimney with one firelighter, on a paver beside the kettle. Wait until they’re completely ashed over: about 40 minutes for Competition.',
        change: { chim: 'groundLit' },
        timer: { minutes: 40, label: 'Lighting beads' },
      },
      {
        title: 'Lit beads onto the head',
        text: 'Tongs and gloves. Put them at the end of the snake with no top row, so some lit beads touch the unlit ones.',
        change: { chim: null, burn: 0.07 },
      },
      {
        title: 'Settle, then ribs on',
        text: 'Grate in, lid on, vents open. Give it up to an hour to settle at 110–135 °C, then ribs go bone-side down in the centre over the water. Shield any end that hangs over the snake with foil, and clip a probe at grate level beside them.',
        change: { grate: true, lid: 'on', food: 'ribs', burn: 0.12 },
        timer: { minutes: 60, label: 'Settling' },
      },
      {
        title: 'Hold 110–135 °C',
        text: 'Once it’s sitting in that range, close the lid vent halfway. Bottom vents open, or on the smoke setting if it keeps creeping up. Small changes, then wait 15 minutes.',
        change: { lv: 'half', burn: 0.16 },
      },
      {
        title: 'Hands off, then top up',
        text: 'Lid shut for the first 3 hours. Then a quick lift to top up the pan with warm water. The fire has crept about a third of the way round.',
        change: { burn: 0.4 },
        timer: { minutes: 180, label: 'Top up the water' },
      },
      {
        title: 'Ride the stall, probe for tender',
        text: 'Somewhere around 68–75 °C the inside stops climbing for a while: that’s the stall. Once the bark is dark and set (about 74 °C) you can wrap in butcher paper to push through. Done at 94–97 °C, when a probe slides in like soft butter.',
        change: { burn: 0.78 },
      },
      {
        title: 'Rest, then shut down',
        text: 'Rest wrapped for 30–60 minutes, then slice between the bones. Finished early? Wrapped and in a dry esky they hold for a couple of hours. Close every vent; leftover beads are good for next time.',
        change: { ...SHUT, burn: 0.84 },
        timer: { minutes: 45, label: 'Rest' },
      },
    ],
  },
};

/** The kettle at each step of a cook. */
export function cookStates(key: CookKey): KettleState[] {
  return accumulate(COOKS[key].steps.map(step => step.change));
}

/** The localStorage key for where a cook's stepper was left. */
export const stepKey = (cook: CookKey): string => `bbq:step:${cook}`;
