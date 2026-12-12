/** The look-up content: fuel, temperatures, woods, fixes, drip trays and the shutdown. */

import { STEAK_DONENESS } from './doneness';
import type { KettleState } from './kettle';

interface FuelRow {
  level: string;
  /** Weber briquettes, a count range. */
  count: readonly [number, number];
  usedFor?: string;
}

export interface FuelGroup {
  title: string;
  rows: readonly FuelRow[];
}

/** Weber's 57 cm counts, which are for Weber briquettes. */
export const WEBER_FUEL: readonly FuelGroup[] = [
  {
    title: 'Direct: food over the coals',
    rows: [
      { level: 'High', count: [45, 50], usedFor: 'steak' },
      { level: 'Medium-high', count: [35, 40] },
      { level: 'Medium', count: [30, 35] },
    ],
  },
  {
    title: 'Indirect: per Char-Basket',
    rows: [
      { level: 'High', count: [22, 24], usedFor: 'wings' },
      { level: 'Medium', count: [18, 20], usedFor: 'chicken' },
      { level: 'Low', count: [14, 16] },
    ],
  },
  {
    title: 'Low and slow',
    rows: [
      { level: 'Short cook, 2 h or less', count: [10, 12] },
      { level: 'Snake, lit to start', count: [8, 10], usedFor: 'short ribs' },
    ],
  },
];

export interface HeatBeadsRow {
  level: string;
  kg: number;
  /** Heat Beads' fill level, where they give one. */
  how?: string;
  usedFor?: string;
}

/** Heat Beads go by weight and fill level instead of a count. */
export const HEAT_BEADS_FUEL: readonly { title: string; rows: readonly HeatBeadsRow[] }[] = [
  {
    title: 'Direct: food over the coals',
    rows: [
      { level: 'High', kg: 3, how: 'chimney full', usedFor: 'steak' },
      { level: 'Medium', kg: 2.5 },
      { level: 'Low', kg: 2 },
    ],
  },
  {
    title: 'Indirect: both Char-Baskets',
    rows: [
      { level: 'High', kg: 3.5, how: 'baskets heaped', usedFor: 'wings, one basket' },
      { level: 'Medium', kg: 3, how: 'baskets level', usedFor: 'chicken' },
      { level: 'Low', kg: 2.4 },
    ],
  },
];

/** The four ways to lay the fire, each with its heat and how much to light, from the tables above and the cooks. */
export const HEAT_SETUPS: readonly {
  key: 'direct' | 'one' | 'two' | 'snake';
  name: string;
  usedFor: string;
  heat: string;
  heatBeads: string;
  weber: string;
  /** The fire as the drawing shows it, over the base kettle. */
  state: Partial<KettleState>;
}[] = [
  {
    key: 'direct',
    name: 'Direct, one side',
    usedFor: 'Steak, burgers, sausages',
    heat: '250–290 °C',
    heatBeads: '3 kg, a full chimney',
    weber: '45–50 briquettes',
    state: { coals: 'bank', grate: true },
  },
  {
    key: 'one',
    name: 'One basket',
    usedFor: 'Wings: hot indirect, food over a drip tray',
    heat: '190–220 °C',
    heatBeads: 'one Char-Basket, heaped',
    weber: '22–24 briquettes',
    state: { coals: 'b1', pan: 'dripR', grate: true },
  },
  {
    key: 'two',
    name: 'Two baskets',
    usedFor: 'Whole chicken, roasts: tray between',
    heat: '190–230 °C',
    heatBeads: '3 kg, both baskets level',
    weber: '18–20 a basket',
    state: { coals: 'b2', pan: 'dripC', grate: true, vent: 'c' },
  },
  {
    key: 'snake',
    name: 'Snake',
    usedFor: 'Short ribs, brisket: low and slow',
    heat: '110–135 °C',
    heatBeads: 'about 6 lit on the head',
    weber: '8–10 lit on the head',
    state: { coals: 'snake', burn: 0.07, chunks: true, pan: 'water', grate: true },
  },
];

export const HEAT_RULES: readonly { title: string; text: string }[] = [
  {
    title: 'Bottom vents feed the fire',
    text: 'Air comes in through them. Fully open for direct and hot indirect cooks. For low and slow, use the smoke setting on the One-Touch handle or close them part way. Shut them only to put the fire out.',
  },
  {
    title: 'Lid vent goes over the food',
    text: 'Heat and smoke get pulled across the meat on the way out. Turned over a basket instead, that side burns hotter and runs out sooner.',
  },
  {
    title: 'Indirect: vent between the baskets',
    text: 'With a basket each side, turn the lid so the vent sits over the middle, not over either fire.',
  },
  {
    title: 'Keep the lid on',
    text: 'It keeps the grate hot, cooks faster and starves flare-ups of air. Lifting it feeds the coals but dumps the cooking heat and adds time. Weber kettles are built to cook lid down.',
  },
  {
    title: 'Running cold on a long cook?',
    text: 'Open the lid vent, check the bottom vents aren’t blocked with ash, and turn the lid vent over the fire for a while.',
  },
  {
    title: 'Trust a probe, not the dome',
    text: 'The lid thermometer reads the air up in the dome; on a low and slow it often reads well above the grate. Clip a probe at grate level beside the meat.',
  },
];

export type MeatGroup = 'Steak or lamb' | 'Pork' | 'Chicken' | 'Mince' | 'Low and slow';

export interface MeatTemp {
  group: MeatGroup;
  food: string;
  /** The row's name inside its group, such as "Medium-rare". */
  short: string;
  off: string;
  target: string;
  note: string;
}

export const MEAT_TEMPS: readonly MeatTemp[] = [
  ...STEAK_DONENESS.map(d => ({
    group: 'Steak or lamb' as const,
    food: `Steak or lamb, ${d.name.toLowerCase()}`,
    short: d.name,
    off: `${d.off} °C`,
    target: d.key === 'well' ? `${d.aim} °C+` : `${d.aim} °C`,
    note: 'Rest 5 minutes',
  })),
  {
    group: 'Steak or lamb',
    food: 'Marinated or tenderised steak',
    short: 'Marinated',
    off: '75 °C',
    target: '75 °C',
    note: 'Needle-tenderised or moisture-enhanced meat too',
  },
  {
    group: 'Pork',
    food: 'Pork, medium-rare',
    short: 'Medium-rare',
    off: '63 °C',
    target: '63 °C',
    note: 'Rest 3 minutes (Australian Pork)',
  },
  { group: 'Pork', food: 'Pork, medium', short: 'Medium', off: '71 °C', target: '71 °C', note: 'Australian Pork' },
  {
    group: 'Pork',
    food: 'Pork belly, or pork well done',
    short: 'Belly, well done',
    off: '77 °C',
    target: '77 °C',
    note: 'Australian Pork’s minimum for belly',
  },
  {
    group: 'Mince',
    food: 'Burgers, sausages, mince',
    short: 'Burgers, sausages',
    off: '75 °C',
    target: '75 °C',
    note: 'Cooked right through',
  },
  {
    group: 'Chicken',
    food: 'Chicken, whole or pieces',
    short: 'Whole or pieces',
    off: '75 °C',
    target: '75 °C',
    note: 'Thickest part of the thigh, off the bone',
  },
  {
    group: 'Chicken',
    food: 'Chicken wings',
    short: 'Wings',
    off: '77–80 °C',
    target: '77–80 °C',
    note: '75 °C is safe; hotter is more tender',
  },
  {
    group: 'Low and slow',
    food: 'Pork shoulder, pulled',
    short: 'Pulled pork',
    off: '93–95 °C',
    target: 'Probe-tender',
    note: 'Weber AU’s range',
  },
  {
    group: 'Low and slow',
    food: 'Beef short ribs',
    short: 'Short ribs',
    off: '94–97 °C',
    target: 'Probe-tender',
    note: 'Rest wrapped 30–60 minutes',
  },
  {
    group: 'Low and slow',
    food: 'Brisket',
    short: 'Brisket',
    off: '94–96 °C',
    target: 'Probe-tender',
    note: 'The flat; the point runs 98–99 °C. Rest in a dry esky 2–4 hours',
  },
];

export const PIT_TEMPS: readonly { range: string; name: string; text: string; heat: 'high' | 'medium' | 'low' }[] = [
  {
    range: '250–290 °C',
    name: 'Direct high heat',
    text: 'Steak, burgers, sausages. A full chimney on one side.',
    heat: 'high',
  },
  {
    range: '190–230 °C',
    name: 'Indirect medium heat',
    text: 'Whole chicken, wings, roasts. A basket each side, or one for a hot zone.',
    heat: 'medium',
  },
  {
    range: '110–135 °C',
    name: 'Low and slow',
    text: 'Short ribs, brisket, pulled pork. The snake method.',
    heat: 'low',
  },
];

export interface Wood {
  name: string;
  strength: string;
  /** 1 to 5. */
  level: number;
  bestWith: string;
  text: string;
  native: boolean;
  /** Where it grows, when it only grows in one state. */
  region?: string;
}

export const WOODS: readonly Wood[] = [
  {
    name: 'Cherry',
    strength: 'Mild to medium',
    level: 2,
    bestWith: 'Beef, pork, chicken',
    text: 'Sweet, the classic all-rounder, and it gives a deep mahogany colour. Your short rib wood.',
    native: false,
  },
  {
    name: 'Apple',
    strength: 'Light',
    level: 1,
    bestWith: 'Chicken, pork',
    text: 'Light and fruity. Very hard to overdo.',
    native: false,
  },
  {
    name: 'Plum, apricot, peach',
    strength: 'Light',
    level: 1,
    bestWith: 'Chicken, pork, seafood',
    text: 'Sweet and gentle smoke for white meats.',
    native: false,
  },
  {
    name: 'Macadamia',
    strength: 'Mild',
    level: 2,
    bestWith: 'Pork, chicken',
    text: 'Sweet and nutty.',
    native: true,
  },
  {
    name: 'Yellow box, sugar gum',
    strength: 'Mild',
    level: 2,
    bestWith: 'Chicken, pork, lamb',
    text: 'Clean, mild smoke.',
    native: true,
  },
  {
    name: 'Oak',
    strength: 'Medium',
    level: 3,
    bestWith: 'Anything',
    text: 'Middle of the road. Blends well with cherry for beef.',
    native: false,
  },
  {
    name: 'Messmate',
    strength: 'Medium',
    level: 3,
    bestWith: 'Anything',
    text: 'The “Aussie oak”: versatile, a little nutty.',
    native: true,
  },
  {
    name: 'Pecan',
    strength: 'Medium',
    level: 3,
    bestWith: 'Pork, chicken, vegetables',
    text: 'Nutty, like a softer hickory.',
    native: false,
  },
  {
    name: 'Red box',
    strength: 'Medium',
    level: 3,
    bestWith: 'Lamb, pork',
    text: 'Slow-burning, caramel-like smoke that colours meat dark red.',
    native: true,
  },
  {
    name: 'Black wattle',
    strength: 'Medium',
    level: 3,
    bestWith: 'Beef, lamb',
    text: 'Burns a long time; rich but not bitter.',
    native: true,
  },
  {
    name: 'Jarrah',
    strength: 'Medium to strong',
    level: 4,
    bestWith: 'Beef, lamb',
    text: 'Reports of its flavour conflict, so try one chunk first.',
    native: true,
    region: 'WA',
  },
  {
    name: 'Red gum',
    strength: 'Medium to strong',
    level: 4,
    bestWith: 'Beef, pork, lamb',
    text: 'Burns slowly with a deep, full flavour.',
    native: true,
  },
  {
    name: 'Hickory',
    strength: 'Strong',
    level: 4,
    bestWith: 'Beef, pork ribs',
    text: 'Bold and bacon-like. Use fewer chunks.',
    native: false,
  },
  {
    name: 'Ironbark',
    strength: 'Strong',
    level: 5,
    bestWith: 'Beef',
    text: 'Very dense. Some call it overpowering, others subtle, so start with one or two chunks.',
    native: true,
  },
  {
    name: 'Mesquite',
    strength: 'Very strong',
    level: 5,
    bestWith: 'Beef, in small doses',
    text: 'Earthy and burns hot. One chunk goes a long way.',
    native: false,
  },
];

export const WOOD_HOW_TO: readonly string[] = [
  'Chunks, not chips: chips flare and burn out in minutes on a kettle.',
  '3–5 chunks a cook is plenty, fewer if they’re big or the wood is strong.',
  'Use dry, seasoned wood. No need to soak.',
  'For Aussie gums and boxes, knock the bark off first.',
  'Aim for thin, almost blue smoke from the lid vent. Thick white smoke tastes bitter.',
];

export const WOOD_NEVER: readonly string[] = [
  'Treated or painted timber. CCA-treated pine puts arsenic in the smoke.',
  'Pine, cypress and other softwoods: bitter, resinous, possibly toxic smoke.',
  'Silky oak (Grevillea robusta): toxic.',
  'Oleander: every part is poisonous.',
  'Green, wet or mouldy wood, and offcuts you can’t identify.',
];

export type FixArea = 'The fire' | 'Smoke and gauges' | 'The food';

export interface Fix {
  area: FixArea;
  problem: string;
  why: string;
  fixes: readonly string[];
}

export const FIXES: readonly Fix[] = [
  {
    area: 'The fire',
    problem: 'Too hot on a low and slow',
    why: 'Too many lit beads at the start, or too much air.',
    fixes: [
      'Put the bottom vents on the smoke setting, or about a quarter open, and close the lid vent a little.',
      'Top up the water pan; it soaks up heat.',
      'Be patient: a kettle cools slowly. Next time start with fewer lit beads, since heat is easier to add than take away.',
    ],
  },
  {
    area: 'The fire',
    problem: 'Too cold, or the fire’s fading',
    why: 'Not enough air, ash blocking the vents, or the snake has burnt out.',
    fixes: [
      'Open the lid vent fully and turn it over the fire for a while.',
      'Swing the One-Touch handle to clear ash from the bottom vents.',
      'Snake nearly gone? Lift a hinged side of the grate and add unlit beads to the end.',
    ],
  },
  {
    area: 'The fire',
    problem: 'Flare-ups',
    why: 'Fat dripping onto hot coals, with plenty of air.',
    fixes: [
      'Lid on: less air, fewer flames.',
      'Move the food to the cool side until it settles.',
      'Trim thick fat, and use a drip tray for anything indirect.',
    ],
  },
  {
    area: 'Smoke and gauges',
    problem: 'Food tastes bitter',
    why: 'Thick white smoke from too much wood, wet wood, or choked vents.',
    fixes: [
      'Fewer, drier chunks.',
      'Keep the lid vent at least partly open so smoke keeps moving.',
      'Look for thin, almost blue smoke.',
    ],
  },
  {
    area: 'Smoke and gauges',
    problem: 'Temp jumped when the wood caught',
    why: 'A chunk catching fire gives a short spike.',
    fixes: [
      'Normal. Don’t chase it with the vents.',
      'Still high after 15 minutes? Nudge the bottom vents down a little.',
    ],
  },
  {
    area: 'Smoke and gauges',
    problem: 'Dome gauge and probe disagree',
    why: 'The lid gauge reads air high in the dome, not at the food.',
    fixes: [
      'Trust the probe at grate level.',
      'Keep the gauge away from the coals: turn the lid if needed.',
      'Note the gap on your kettle so the gauge is still useful.',
    ],
  },
  {
    area: 'The fire',
    problem: 'Chimney won’t get going',
    why: 'Firelighters blown out, damp beads, or closed vents.',
    fixes: [
      'Use 2–3 firelighters, and check they’re burning before you walk off.',
      'Bottom vents fully open, lid off.',
      'Keep Heat Beads dry, and give them the full time: 25–30 minutes for Classic, about 40 for Competition.',
    ],
  },
  {
    area: 'The food',
    problem: 'Steak’s grey, no crust',
    why: 'Not hot enough, or the steak was wet.',
    fixes: [
      'A full chimney banked on one side, and preheat with the lid on.',
      'Pat the steak dry and leave it alone until it releases.',
    ],
  },
  {
    area: 'The food',
    problem: 'Wing skin is rubbery',
    why: 'Too much moisture, or the kettle ran too cool.',
    fixes: [
      'Pat dry, baking powder and salt, overnight in the fridge uncovered.',
      'Keep it at 190–220 °C, then finish over the coals.',
    ],
  },
  {
    area: 'The food',
    problem: 'Ribs done early, or way behind',
    why: 'Every rack is different; the stall can last hours.',
    fixes: [
      'Early: wrap, then hold in a dry esky for a couple of hours.',
      'Late: wrap in butcher paper once the bark is set to push through the stall.',
    ],
  },
];

export const DRIP_TRAY_ROWS: readonly { cook: string; tray: 'No' | 'Yes' | 'Yes, water'; how: string }[] = [
  {
    cook: 'Steak, burgers, sausages over the coals',
    tray: 'No',
    how: 'Nothing: the food sits right over the fire. If fat flares, move to the cool side.',
  },
  {
    cook: 'Chicken wings, one basket',
    tray: 'Yes',
    how: 'Empty foil tray on the empty side, under the wings. Catches fat, cuts flare-ups.',
  },
  {
    cook: 'Whole chicken, roast lamb, pork belly',
    tray: 'Yes',
    how: 'Between the two Char-Baskets, under the meat. Empty, or a splash of water so drippings don’t burn. Keep them for gravy.',
  },
  {
    cook: 'Low and slow: short ribs, brisket, pork shoulder',
    tray: 'Yes, water',
    how: 'Middle of the snake, filled with warm water. Steadies the heat and keeps it moist. Top up every 3–4 hours.',
  },
];

export const DRIP_TRAY_RULES: readonly { title: string; text: string }[] = [
  {
    title: 'Under the food, never over coals',
    text: 'It sits on the charcoal grate in the empty zone, right below the meat. Over lit coals the fat scorches and can catch fire.',
  },
  {
    title: 'Add water on long cooks',
    text: 'Water in the tray stops drippings burning. For a snake, warm water, refilled after 3–4 hours. If it runs dry the heat can spike.',
  },
  {
    title: 'Save the drippings',
    text: 'From a dry tray under a roast, they make the gravy. Leave a little water in so they don’t burn.',
  },
  {
    title: 'It protects the kettle',
    text: 'Fat left in the bowl gums up the One-Touch blades and can flare up next cook.',
  },
  {
    title: 'What to use',
    text: 'Disposable foil trays or Weber’s aluminium drip pans fit between the Char-Baskets. Your enamel tray is the water pan for smoking.',
  },
  { title: 'Cold fat in the bin', text: 'Let it cool and set, then bin it. Never down the sink.' },
];

/** The short ribs' day, in hours from when the ribs go on. */
export const RIBS_PHASES: readonly { from: number; to: number; name: string; tone: 'smoke' | 'stall' | 'tender' }[] = [
  { from: 0, to: 4, name: 'Smoke', tone: 'smoke' },
  { from: 4, to: 6, name: 'Stall', tone: 'stall' },
  { from: 6, to: 10, name: 'Tender window', tone: 'tender' },
];

export const RIBS_DAY: readonly { at: string; title: string; text: string }[] = [
  {
    at: '−1:40',
    title: 'Light about 6 beads',
    text: 'Chimney with one firelighter, on a paver beside the kettle. About 40 minutes for Competition.',
  },
  {
    at: '−1:00',
    title: 'Fire on, settle',
    text: 'Lit beads on the head of the snake, grate and lid on. Up to an hour to settle at 110–135 °C.',
  },
  { at: '0:00', title: 'Ribs on', text: 'Over the water pan. Close the lid vent halfway once it holds 110–135 °C.' },
  {
    at: '3:00–4:00',
    title: 'Top up the water',
    text: 'Quick lid lift, warm water only. Most of the smoke flavour is in by now.',
  },
  {
    at: '4:00–6:00',
    title: 'The stall',
    text: 'Inside sits around 68–75 °C for a while. Wait it out, or wrap in butcher paper once the bark is set.',
  },
  {
    at: '6:00–10:00',
    title: 'Probe for tender',
    text: '94–97 °C and no resistance. Weber puts a 2–2.5 kg rack at 7–8 hours; thick plate ribs take longest.',
  },
  { at: '+30–60 min', title: 'Rest', text: 'Wrapped up, then slice between the bones.' },
];

export const LIGHT_KIT: readonly string[] = [
  'Chimney starter',
  'Firelighter cubes',
  'Heat Beads Classic (red bag)',
  'Heat Beads Competition (black bag) for long smokes',
  'Long safety matches',
  'Welding gloves',
  'Long tongs',
  'Instant-read or dual-probe thermometer',
  'Enamel tray or foil drip tray',
  'Metal bucket with a lid, for ash',
];

export const SHUTDOWN: readonly { title: string; icon: 'finish' | 'kettle' | 'flame'; items: readonly string[] }[] = [
  {
    title: 'Shut it down',
    icon: 'finish',
    items: [
      'Lid on, then close the lid vent and the bottom vents. No air, no fire.',
      'Lift the lid off to the side, not straight up: a straight lift sucks ash up onto the food.',
      'Unburnt Heat Beads can be used again: shake off the ash next time and top up with fresh ones.',
    ],
  },
  {
    title: 'Clean out',
    icon: 'kettle',
    items: [
      'Give the ash 48 hours to go cold, then swing the One-Touch handle back and forth to sweep it through the vents into the catcher.',
      'Tip it into a metal bucket with a lid, half full at most, and dampen it with water. Only bag and bin it once it’s stone cold.',
      'Brush the cooking grate while it’s hot, before each cook.',
      'Top up a hot enamel tray with warm water, never cold.',
    ],
  },
  {
    title: 'Stay safe',
    icon: 'flame',
    items: [
      'Outdoors only. Burning charcoal makes carbon monoxide: never in a garage, tent or closed-in patio.',
      'Welding gloves for the chimney, baskets and grate.',
      'No lighter fluid on lit coals, ever. Stand the chimney only on the charcoal grate or a paver.',
      'Level, non-flammable ground, clear of walls, fences and overhangs.',
    ],
  },
];

export const FIRE_BANS: readonly { state: string; rule: string; href?: string; site?: string }[] = [
  {
    state: 'QLD',
    rule: 'During a local fire ban a charcoal kettle can’t be lit at all; gas and electric BBQs are still allowed.',
    href: 'https://www.fire.qld.gov.au/firebans',
    site: 'fire.qld.gov.au',
  },
  {
    state: 'NSW',
    rule: 'On a Total Fire Ban day: no wood, charcoal or heat-bead BBQs.',
    href: 'https://www.rfs.nsw.gov.au/fire-information/fdr-and-tobans/total-fire-ban-rules',
    site: 'rfs.nsw.gov.au',
  },
  {
    state: 'VIC',
    rule: 'On a Total Fire Ban day: no solid-fuel cookers. In the Fire Danger Period: wind under 10 km/h, 3 m clear around and above, and someone attending.',
    href: 'https://www.cfa.vic.gov.au/fire-safety/outside-your-home/bbq-smokers-pizza-ovens',
    site: 'cfa.vic.gov.au',
  },
  {
    state: 'SA',
    rule: 'On a Total Fire Ban day: no kettle without a council permit. In the Fire Danger Season: 4 m clear, someone present, and an extinguisher.',
    href: 'https://cfs.sa.gov.au/warnings-restrictions/restrictions/what-can-i-do/',
    site: 'cfs.sa.gov.au',
  },
  {
    state: 'WA, TAS, ACT, NT',
    rule: 'Rules differ: check your state or territory fire service before you light up.',
  },
];

export const SOURCES: readonly { name: string; href: string }[] = [
  {
    name: 'Weber direct setup',
    href: 'https://www.weber.com/AU/en/grill-skills/mastering-charcoal/weber-kettle/57cm-kettle-charcoal-barbecue-setup-direct-cooking/weber-1527495.html',
  },
  {
    name: 'Weber snake method',
    href: 'https://www.weber.com/AU/en/grill-skills/mastering-charcoal/weber-kettle/57cm-kettle-charcoal-barbecue-setup-low-and-slow-cooking/weber-1632207.html',
  },
  {
    name: 'Weber AU handbook',
    href: 'https://content-images.weber.com/downloads/2025-Summit-Kamado-HB-A5-1025-WEB-compressed.pdf',
  },
  {
    name: 'Weber AU temperature guide',
    href: 'https://www.weber.com/cms-remote-assets/2023-Generic-bbq-and-temp-guide-R2-09-23.pdf',
  },
  {
    name: 'Weber Master-Touch 57 cm',
    href: 'https://www.weber.com/AU/en/charcoal/kettle-series/master-touch-kettle/master-touch-57cm-black/14801024.html',
  },
  {
    name: 'Weber owner’s guide',
    href: 'https://content-images.weber.com/downloads/User-Guides/Owners/51866_090619.pdf',
  },
  {
    name: 'Heat Beads temperature guide',
    href: 'https://heatbeads.com.au/hints-and-tips/how-to-achieve-the-temperature-you-need',
  },
  { name: 'Heat Beads snake method', href: 'https://heatbeads.com.au/hints-and-tips/cooking-low-n-slow-snake-method' },
  { name: 'Weber AU beef short ribs', href: 'https://anz.weber.com/blogs/recipes/beef-short-ribs' },
  {
    name: 'America’s Test Kitchen beef ribs',
    href: 'https://www.americastestkitchen.com/recipes/11587-texas-style-smoked-beef-ribs',
  },
  { name: 'AmazingRibs wings', href: 'https://amazingribs.com/dry-brined-grilled-chicken-wings/' },
  {
    name: 'Australian Beef doneness',
    href: 'https://www.australianbeef.com.au/cooking/cooking-techniques/how-to-tell-when-your-beef-is-done',
  },
  { name: 'Australian Pork cooking temperatures', href: 'https://www.pork.com.au/hints-overview/pork-cooking-time/' },
  {
    name: 'FSANZ food safety basics',
    href: 'https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness/food-safety-basics',
  },
  { name: 'Food Safety Information Council', href: 'https://www.foodsafety.asn.au/meat-thermometers-2' },
  {
    name: 'Fire and Rescue NSW BBQ safety',
    href: 'https://www.fire.nsw.gov.au/fire-safety/home-fire-safety/topics/bbq',
  },
  {
    name: 'Natural Smoke wood guide',
    href: 'https://www.naturalsmoke.com.au/wp-content/uploads/2021/12/Natural-Smoke-Smoking-Wood-Guide.pdf',
  },
  {
    name: 'Australian native smoking woods',
    href: 'https://ausbbq.com.au/2014/08/05/a-guide-to-smoking-with-native-australian-hardwoods',
  },
];
