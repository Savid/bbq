/** The look-up content: fuel, temperatures, woods, fixes, drip trays and the shutdown. */

import { firelighters, type Fuel } from './fuel';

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
      { level: 'Medium', count: [30, 35], usedFor: 'lamb chops, pork, corn' },
    ],
  },
  {
    title: 'Indirect: per Char-Basket',
    rows: [
      { level: 'High', count: [22, 24], usedFor: 'wings, crackling' },
      { level: 'Medium', count: [18, 20], usedFor: 'chicken, ham' },
      { level: 'Low', count: [14, 16] },
    ],
  },
  {
    title: 'Low and slow',
    rows: [
      { level: 'Short cook, 2 h or less', count: [10, 12] },
      { level: 'Snake, lit to start', count: [8, 10], usedFor: 'short ribs, belly bites' },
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
      { level: 'Medium', kg: 2.5, how: 'chimney just under full', usedFor: 'lamb chops, pork, corn' },
      { level: 'Low', kg: 2, how: 'chimney just over half' },
    ],
  },
  {
    title: 'Indirect: both Char-Baskets',
    rows: [
      { level: 'High', kg: 3.5, how: 'baskets heaped', usedFor: 'crackling; wings, one basket' },
      { level: 'Medium', kg: 3, how: 'baskets level', usedFor: 'chicken, ham' },
      { level: 'Low', kg: 2.4, how: 'baskets just under level' },
    ],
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

export interface MeatTemp {
  food: string;
  off: string;
  target: string;
  note: string;
}

export const MEAT_TEMPS: readonly MeatTemp[] = [
  { food: 'Steak, rare', off: '46 °C', target: '49 °C', note: 'Rest 5 minutes (Weber AU)' },
  { food: 'Steak, medium-rare', off: '51 °C', target: '54 °C', note: 'Rest 5 minutes (Weber AU)' },
  { food: 'Steak, medium', off: '57 °C', target: '60 °C', note: 'Rest 5 minutes (Weber AU)' },
  { food: 'Steak, medium-well', off: '63 °C', target: '66 °C', note: 'Rest 5 minutes (Weber AU)' },
  { food: 'Steak, well done', off: '65 °C', target: '68 °C+', note: 'Rest 5 minutes (Weber AU)' },
  {
    food: 'Marinated or tenderised steak',
    off: '75 °C',
    target: '75 °C',
    note: 'Bought that way, or needle-tenderised or moisture-enhanced',
  },
  { food: 'Lamb, rare', off: '57 °C', target: '60 °C', note: 'Rest 5 minutes (Australian Lamb)' },
  { food: 'Lamb, medium-rare', off: '60 °C', target: '63 °C', note: 'Rest 5 minutes; Australian Lamb’s 60–65 °C' },
  {
    food: 'Lamb, medium',
    off: '63 °C',
    target: '66 °C',
    note: 'Rest 5 minutes; Australian Lamb’s 65–70 °C. Forequarter at least this',
  },
  { food: 'Lamb, medium-well', off: '67 °C', target: '70 °C', note: 'Rest 5 minutes (Australian Lamb)' },
  { food: 'Lamb, well done', off: '72 °C', target: '75 °C', note: 'Rest 5 minutes (Australian Lamb)' },
  { food: 'Pork, medium-rare', off: '63 °C', target: '63 °C', note: 'Rest 3 minutes (Australian Pork)' },
  { food: 'Pork, medium', off: '71 °C', target: '71 °C', note: 'Australian Pork' },
  { food: 'Pork belly, or pork well done', off: '77 °C', target: '77 °C', note: 'Australian Pork’s minimum for belly' },
  {
    food: 'Pork, rolled or stuffed roast',
    off: '75 °C',
    target: '75 °C',
    note: 'FSANZ: rolling puts the outside in the middle',
  },
  {
    food: 'Ham, already cooked',
    off: '57 °C',
    target: '60 °C',
    note: 'Weber AU. It’s cooked already: this is to serve it hot',
  },
  { food: 'Burgers, sausages, mince', off: '75 °C', target: '75 °C', note: 'Cooked right through' },
  {
    food: 'Chicken, whole or pieces',
    off: '75 °C',
    target: '75 °C',
    note: 'Thickest part of the thigh, not touching bone',
  },
  { food: 'Chicken wings', off: '77–80 °C', target: '77–80 °C', note: '75 °C is safe; hotter is more tender' },
  { food: 'Pork shoulder, pulled', off: '93–95 °C', target: 'Probe-tender', note: 'Weber AU’s range' },
  { food: 'Beef short ribs', off: '94–97 °C', target: 'Probe-tender', note: 'Rest wrapped 30–60 minutes' },
  {
    food: 'Brisket',
    off: '94–96 °C',
    target: 'Probe-tender',
    note: 'The flat; the point runs 98–99 °C. Rest in a dry esky 2–4 hours',
  },
];

export const PIT_TEMPS: readonly { range: string; name: string; text: string; heat: 'high' | 'medium' | 'low' }[] = [
  {
    range: '250–290 °C',
    name: 'Direct high heat',
    text: 'Steak. A full chimney on one side.',
    heat: 'high',
  },
  {
    range: '180–250 °C',
    name: 'Direct medium heat',
    text: 'Corn and sausages at the low end, burgers and lamb chops at the top. A chimney not quite full, on one side.',
    heat: 'medium',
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
    bestWith: 'Pork',
    text: 'Slow-burning, and colours meat red.',
    native: true,
  },
  {
    name: 'Yellow box, sugar gum',
    strength: 'Medium',
    level: 3,
    bestWith: 'Lamb, beef',
    text: 'Dense and long-burning with a sweet smoke, but reports call both too strong in quantity: one chunk at a time.',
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
  'Silky oak (Grevillea robusta): its sap and sawdust irritate skin, and it holds cyanide compounds.',
  'Oleander: every part is poisonous, and so is its smoke.',
  'Green, wet or mouldy wood, and offcuts you can’t identify.',
];

/** Where a problem shows up, which the Fix it page groups by. */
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
      'Use 3 firelighters for a full chimney, 2 for half or less, and check they’re burning before you walk off.',
      'Bottom vents fully open, lid off.',
      'Keep the fuel dry, and give it the full time in the chimney.',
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
    cook: 'Whole chicken, roast lamb, pork roasts, ham',
    tray: 'Yes',
    how: 'Between the two Char-Baskets, under the meat. Empty, or a splash of water so drippings don’t burn. Keep them for gravy, except a glazed ham’s: too sweet and salty.',
  },
  {
    cook: 'Low and slow: short ribs, pork belly bites, brisket',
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

/** What to lay out before lighting this fuel. */
export const lightKit = (fuel: Fuel): readonly string[] => [
  'Chimney starter',
  `Firelighter cubes: ${firelighters(3)} for a full chimney, 2 for half or less`,
  fuel.byCount ? 'Weber briquettes' : `${fuel.name} (${fuel.bag})`,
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
      'Whenever you lift the lid, now or mid-cook, slide it off to the side, not straight up: a straight lift sucks ash up onto the food.',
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
      'Level, non-flammable ground, at least 1.5 m from anything that burns, with nothing overhead.',
      'Never leave it unattended, and keep a garden hose or a bucket of water within reach.',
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
    rule: 'On a Total Fire Ban day: no kettle without a council permit, which is rarely given. In the Fire Danger Season: 4 m clear, someone present, and an extinguisher.',
    href: 'https://cfs.sa.gov.au/warnings-restrictions/restrictions/what-can-i-do/',
    site: 'cfs.sa.gov.au',
  },
  {
    state: 'WA, TAS, ACT, NT',
    rule: 'Rules differ: check your state or territory fire service before you light up.',
  },
];

/**
 * @public Where every claim in the guide comes from. The site no longer lists
 * them, but a new claim still needs a source here.
 */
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
  {
    name: 'Heat Beads fuel finder: every fuel compared',
    href: 'https://heatbeads.com.au/fuel-finder/?style=snake',
  },
  { name: 'Heat Beads Classic', href: 'https://heatbeads.com.au/product/heat-beads-bbq-briquettes' },
  {
    name: 'Heat Beads Competition',
    href: 'https://heatbeads.com.au/product/heat-beads-competition-bbq-briquettes',
  },
  {
    name: 'Heat Beads Wood Charcoal',
    href: 'https://heatbeads.com.au/product/heat-beads-wood-charcoal-bbq-briquettes',
  },
  {
    name: 'Heat Beads: lighting a chimney (3 firelighters)',
    href: 'https://heatbeads.com.au/hints-and-tips/how-to-light-a-bbq-using-a-heat-beads-bbq-chimney/',
  },
  {
    name: 'Heat Beads: lighting a kettle without a chimney',
    href: 'https://heatbeads.com.au/hints-and-tips/how-to-light-a-kettle-bbq-with-heat-beads/',
  },
  {
    name: 'Chris Girvan-Brown for Heat Beads: the fuse',
    href: 'https://heatbeads.com.au/wp-content/uploads/2016/10/Chris-Girvan-Brown-Snake-method-article.pdf',
  },
  {
    name: 'Weber UK chimney starter: light it on the charcoal grate, not paving',
    href: 'https://www.weber.com/GB/en/blog/charcoal-barbecuing/how-to-use-a-charcoal-chimney-starter/weber-30557.html',
  },
  {
    name: 'The MeatStick snake method (Cook’s Country lights 15)',
    href: 'https://themeatstick.com/blogs/tips-recipes/charcoal-snake-method',
  },
  {
    name: 'AmazingRibs Pitmaster Club: lighting only a few briquettes',
    href: 'https://pitmaster.amazingribs.com/forum/fuels-discussion-not-for-grills-and-smokers/charcoal-aa/1732811-lighting-only-a-few-briquettes',
  },
  {
    name: 'Smoked BBQ Source: a small chimney that won’t catch',
    href: 'https://www.smokedbbqsource.com/how-to-use-a-charcoal-chimney-starter',
  },
  {
    name: 'Bunnings Workshop: 12–15 beads to start a snake',
    href: 'https://www.workshop.bunnings.com.au/t5/Outdoor/How-to-maintain-long-consistent-barbecue-heat/td-p/7855',
  },
  {
    name: 'Weber AU chimney starter (2–3 firelighters)',
    href: 'https://www.weber.com/AU/en/grill-skills/mastering-smoke/using-a-chimney-starter-1/weber-1984405.html',
  },
  {
    name: 'Weber AU reverse-seared rib eye',
    href: 'https://anz.weber.com/en-au/blogs/recipes/reverse-seared-and-smoked-rib-eye',
  },
  { name: 'Weber AU beef short ribs', href: 'https://anz.weber.com/blogs/recipes/beef-short-ribs' },
  {
    name: 'America’s Test Kitchen beef ribs',
    href: 'https://www.americastestkitchen.com/recipes/11587-texas-style-smoked-beef-ribs',
  },
  {
    name: 'Weber smoked short ribs (dino ribs)',
    href: 'https://www.weber.com/US/en/recipes/red-meat/smoked-short-ribs-dino-ribs/weber-2410896.html',
  },
  {
    name: 'ThermoWorks smoked beef short ribs',
    href: 'https://www.thermoworks.com/blogs/thermoblog/smoked-beef-short-ribs-temperature-is-a-recipe-for-success',
  },
  {
    name: 'Serious Eats Texas-style beef short ribs',
    href: 'https://www.seriouseats.com/texas-style-beef-short-ribs-recipe',
  },
  { name: 'AmazingRibs Texas beef short ribs', href: 'https://amazingribs.com/texas-beef-short-ribs-recipe' },
  {
    name: 'AmazingRibs Texas-style beef ribs',
    href: 'https://amazingribs.com/tested-recipes/beef-and-bison-recipes/smoked-texas-style-bbq-beef-ribs-recipe',
  },
  {
    name: 'Virtual Weber Bullet beef plate short ribs',
    href: 'https://www.virtualweberbullet.com/beef-plate-short-ribs',
  },
  { name: 'Chiles and Smoke beef plate ribs', href: 'https://www.chilesandsmoke.com/smoked-beef-plate-ribs' },
  { name: 'Texan Recipes smoked beef short ribs', href: 'https://www.texanrecipes.com/smoked-beef-short-ribs' },
  { name: 'Open Fire smoked beef short ribs', href: 'https://bbqopenfire.com/smoked-beef-short-ribs' },
  { name: 'Girls Can Grill smoked beef short ribs', href: 'https://girlscangrill.com/recipe/smoked-beef-short-ribs' },
  { name: 'Franklin Barbecue beef ribs', href: 'https://www.penguinrandomhouse.ca/recipes/1755/beef-ribs' },
  {
    name: 'Virtual Weber Bullet beef chuck short ribs',
    href: 'https://www.virtualweberbullet.com/beef-chuck-short-ribs',
  },
  { name: 'Pitwright smoked beef short ribs', href: 'https://pitwright.com/learn/smoked-beef-short-ribs-temp/' },
  {
    name: 'Texas A&M: beef rib cuts',
    href: 'https://animalscience.tamu.edu/department-updates/meat-perspectives-the-emergence-of-a-new-favorite-rib',
  },
  {
    name: 'Carnivore Society: types of beef ribs',
    href: 'https://www.carnivoresociety.com.au/blogs/premium-cuts-and-cooking-guides/types-of-beef-ribs',
  },
  {
    name: 'Daylesford Meat Co plate short ribs',
    href: 'https://daylesfordmeatco.com.au/products/p/beef-plate-short-ribs',
  },
  {
    name: 'FSANZ 2-hour/4-hour rule',
    href: 'https://foodstandards.gov.au/business/food-safety/fact-sheets/2-hour-4-hour-rule',
  },
  {
    name: 'Smoked BBQ Source: charcoal snake',
    href: 'https://www.smokedbbqsource.com/how-to-use-the-charcoal-snake-method-to-turn-your-grill-into-a-smoker',
  },
  {
    name: 'Flipped Out Food: smoking on a charcoal grill',
    href: 'https://www.flippedoutfood.com/smoke-on-charcoal-grill',
  },
  {
    name: 'Simply Meat Smoking: charcoal snake',
    href: 'https://www.simplymeatsmoking.com/charcoal-smoker/step-by-step-guide-to-mastering-the-charcoal-snake-method',
  },
  { name: 'Go Shindig: snake method', href: 'https://goshindig.com/snake-method/' },
  {
    name: 'Barbecue Bible: testing the snake method',
    href: 'https://barbecuebible.com/2020/06/09/testing-the-snake-method',
  },
  { name: 'Barbecue FAQ: charcoal snake arrangements', href: 'https://barbecuefaq.com/charcoal-snake-method' },
  {
    name: 'Kettle Pitmaster BBQ: vent settings',
    href: 'https://www.kettlepitmasterbbq.com/Charcoal-Amounts-and-Vent-Settings-for-a-Weber-Kettle-Grill.html',
  },
  {
    name: 'The MeatStick: smoking on a Weber kettle',
    href: 'https://themeatstick.com/blogs/tips-recipes/how-to-smoke-on-a-weber-kettle',
  },
  {
    name: 'Smoked BBQ Source: kettle setup for smoking',
    href: 'https://www.smokedbbqsource.com/setup-charcoal-grill-for-smoking',
  },
  { name: 'Perth BBQ School: snake method', href: 'https://perthbbqschool.com/how-to-the-snake-method' },
  { name: 'BBQ Revolt: mustard on ribs', href: 'https://bbqrevolt.com/guides/why-do-you-put-mustard-on-ribs' },
  { name: 'BBQ Revolt: mustard or oil binder', href: 'https://bbqrevolt.com/guides/mustard-vs-oil-binder-for-ribs' },
  { name: 'Brisket & Bark: binders', href: 'https://brisketandbark.com/brisket-binder' },
  { name: 'MeatLogic: binder and dry-brine timing', href: 'https://meatlogic.co/articles/best-binder-for-brisket' },
  {
    name: 'Australian Lamb: how to tell when your lamb is done',
    href: 'https://www.australianlamb.com.au/cooking/essential-techniques/how-to-tell-when-your-lamb-is-done',
  },
  {
    name: 'Weber AU Smokey Joe handbook: lamb cutlets, fatty chops',
    href: 'https://www.weber.com/cms-remote-assets/Smokey-Joe-HB-Rev-B-0325-1-W.pdf',
  },
  {
    name: 'Weber AU curried lamb chops (4 cm loin chops)',
    href: 'https://anz.weber.com/en-au/blogs/recipes/curried-lamb-chops-with-yoghurt-sauce',
  },
  {
    name: 'Gourmet Traveller: forequarter and loin chops',
    href: 'https://www.gourmettraveller.com.au/explainers/richard-gunners-tips-for-spring-lamb-2074',
  },
  {
    name: 'Your Farmer BBQ forequarter chops',
    href: 'https://yourfarmer.com.au/blogs/recipes/marinated-bbq-lamb-forequarter-chops',
  },
  { name: 'Amelia Park lamb forequarter chops', href: 'https://ameliapark.com.au/product/lamb-forequarter-chops' },
  {
    name: 'America’s Test Kitchen charcoal-grilled lamb chops',
    href: 'https://www.americastestkitchen.com/recipes/5700-charcoal-grilled-loin-or-rib-lamb-chops',
  },
  { name: 'AmazingRibs wings', href: 'https://amazingribs.com/dry-brined-grilled-chicken-wings/' },
  { name: 'Weber AU sweet corn in husks', href: 'https://anz.weber.com/en-au/blogs/recipes/sweet-corn-in-husks' },
  { name: 'Weber AU Mexican corn cobs', href: 'https://anz.weber.com/en-au/blogs/recipes/mexican-corn-cobs' },
  {
    name: 'Weber AU Mexican street corn salad',
    href: 'https://anz.weber.com/en-au/blogs/recipes/mexican-street-corn-salad',
  },
  {
    name: 'Weber corn on the cob three ways',
    href: 'https://www.weber.com/IN/en/recipes/veggies/corn-on-the-cob-three-different-ways/weber-8091.html',
  },
  {
    name: 'Weber corn with basil-parmesan butter',
    href: 'https://www.weber.com/CA/en/recipes/veggies/corn-on-the-cob/weber-10402.html',
  },
  {
    name: 'Weber grill masters: grilled corn tips',
    href: 'https://amer.weber.com/en-ca/blogs/grilling-inspiration/flavour-bomb-your-grilled-corn',
  },
  {
    name: 'The Kitchn: 8 ways to grill corn',
    href: 'https://www.thekitchn.com/best-way-to-grill-corn-on-cob-23550851',
  },
  {
    name: 'Epicurious: the best way to grill corn',
    href: 'https://www.epicurious.com/expert-advice/the-best-way-to-grill-corn-on-the-cob-article',
  },
  {
    name: 'Food Network: how to grill corn',
    href: 'https://www.foodnetwork.com/grilling/grilling-central-how-tos/how-to-grill-corn',
  },
  { name: 'Serious Eats grilled corn', href: 'https://www.seriouseats.com/best-basic-grilled-corn-food-lab-recipe' },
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
  {
    name: 'America’s Test Kitchen: how to salt meat',
    href: 'https://www.americastestkitchen.com/articles/162-how-to-salt-a-roast',
  },
  {
    name: 'America’s Test Kitchen: how much salt for steaks and chops',
    href: 'https://www.americastestkitchen.com/articles/5973-here-s-what-properly-seasoned-steak-looks-like',
  },
  { name: 'Serious Eats: when to salt a steak', href: 'https://www.seriouseats.com/perfect-pan-seared-steaks-recipe' },
  { name: 'Food Safety Information Council: red meat', href: 'https://www.foodsafety.asn.au/red-meat/' },
  {
    name: 'Weber AU poultry barbecuing guide',
    href: 'https://content-images.weber.com/downloads/Grill-Skill-poultry-bbq-guide.pdf',
  },
  { name: 'Weber AU simple roast chicken', href: 'https://anz.weber.com/en-au/blogs/recipes/simple-roast-chicken' },
  {
    name: 'Weber AU 57 cm kettle indirect setup',
    href: 'https://www.weber.com/AU/en/grill-skills/mastering-charcoal/weber-kettle/57cm-kettle-charcoal-barbecue-setup-indirect-cooking/weber-1527473.html',
  },
  {
    name: 'Weber AU chermoula chicken (butterflied, on a kettle)',
    href: 'https://www.weber.com/AU/en/recipes/poultry/chermoula-chicken-with-coriander-yoghurt/weber-199696.html',
  },
  {
    name: 'Weber AU crumbed buttermilk chicken',
    href: 'https://www.weber.com/AU/en/recipes/poultry/crumbed-buttermilk-chicken/weber-2118147.html',
  },
  {
    name: 'Food Safety Information Council: safe cooking temperatures',
    href: 'https://www.foodsafety.asn.au/safe-cooking-temperatures',
  },
  {
    name: 'Weber AU lamb barbecue guide',
    href: 'https://content-images.weber.com/downloads/Grill-Skill-Lamb-bbq-guide.pdf',
  },
  {
    name: 'America’s Test Kitchen grilled lamb shoulder chops',
    href: 'https://www.americastestkitchen.com/recipes/14063-grilled-lamb-shoulder-chops-with-zucchini-and-corn-salad',
  },
  {
    name: 'Weber owner’s guide: lid off to the side, clearances',
    href: 'https://content-images.weber.com/downloads/User-Guides/Owners/51866_090619.pdf',
  },
  {
    name: 'Le Creuset enamelware care: no cold water in a hot pan',
    href: 'https://www.lecreuset.com/care-and-use.html',
  },
  {
    name: 'Queensland Poisons Information Centre: silky oak',
    href: 'https://www.poisonsinfo.health.qld.gov.au/plants-and-mushrooms/silky-oak-grevillea-robusta',
  },
  { name: 'NSW WeedWise: oleander', href: 'https://weeds.dpi.nsw.gov.au/Weeds/Oleander' },
  { name: 'Aussie BBQ Smoke: red box, yellow box', href: 'https://aussiebbqsmoke.com/product/1kg-retail-bag-chunks' },
  {
    name: 'America’s Test Kitchen: chicken thigh and drumstick temperatures',
    href: 'https://www.americastestkitchen.com/articles/3115-best-internal-temp-chicken-thighs-drumsticks',
  },
  {
    name: 'America’s Test Kitchen grilled drumsticks',
    href: 'https://www.americastestkitchen.com/articles/457-grilled-chicken-drumsticks',
  },
  {
    name: 'RecipeTin Eats baked crumbed chicken tenders',
    href: 'https://www.recipetineats.com/truly-golden-crunchy-baked-chicken-tenders-less-mess',
  },
  { name: 'RecipeTin Eats oven baked schnitzel', href: 'https://www.recipetineats.com/oven-baked-chicken-schnitzel' },
  { name: 'BBQ Report: marinating chicken by cut', href: 'https://bbqreport.com/how-to-marinate-chicken' },
  { name: 'Pro Grill: sugar in marinades', href: 'https://www.progrill.com/articles/better-marinade-better-for-you/' },
  { name: 'Australian Pork barbecue guide', href: 'https://www.pork.com.au/pan-fry-bbq-grilling-guide/' },
  { name: 'Australian Pork: how to roast pork', href: 'https://www.pork.com.au/roast-hints' },
  { name: 'Australian Pork: pork belly', href: 'https://www.pork.com.au/cut/pork-belly' },
  { name: 'Australian Pork: thin belly slices', href: 'https://www.pork.com.au/cut/thin-pork-belly-slices' },
  {
    name: 'Australian Pork fool-proof roast belly',
    href: 'https://www.pork.com.au/recipe/fool-proof-roast-pork-belly/380',
  },
  { name: 'Australian Pork: cooking pork fillet', href: 'https://www.pork.com.au/cooking-pork-fillet/' },
  {
    name: 'Australian Pork air fryer roast (overnight drying)',
    href: 'https://www.pork.com.au/recipe/air-fryer-roast-pork/4770',
  },
  {
    name: 'Weber AU crackling roast pork',
    href: 'https://www.weber.com/AU/en/recipes/pork/crackling-roast-pork/weber-193851.html',
  },
  {
    name: 'Weber AU rolled pork loin roast',
    href: 'https://www.weber.com/AU/en/recipes/pork/rolled-pork-loin-roast/weber-2012175.html',
  },
  {
    name: 'Weber AU easy porchetta (kettle: close the top vent to roast)',
    href: 'https://www.weber.com/AU/en/recipes/pork/easy-porchetta/weber-2237838.html',
  },
  {
    name: 'Weber AU pork belly bánh mì (crackled belly on a kettle)',
    href: 'https://www.weber.com/AU/en/recipes/pork/pork-belly-banh-mi/weber-2387056.html',
  },
  {
    name: 'Weber AU pork belly burnt ends',
    href: 'https://www.weber.com/AU/en/recipes/pork/pork-belly-burnt-ends-with-crisp-apple-pickle/weber-2388200.html',
  },
  {
    name: 'Weber AU pork barbecuing guide',
    href: 'https://content-images.weber.com/downloads/Grill-Skill-pork-bbq-guide.pdf',
  },
  {
    name: 'Weber AU Genesis guide: roast pork, bones in foil',
    href: 'https://www.weber.com/cms-remote-assets/2022-Genesis-3-Burner-user-and-recipe-guide-A5-2710-WEB-FINAL.pdf',
  },
  {
    name: 'Weber AU Summit handbook: thick chops, a whole fillet',
    href: 'https://www.weber.com/cms-remote-assets/Summit-E670-Handbook-R0421-WEB.pdf',
  },
  {
    name: 'Heat Beads roast pork with crackling',
    href: 'https://heatbeads.com.au/recipes/realsimple-roast-pork-with-crackling/',
  },
  {
    name: 'Heat Beads leg of crackling pork: crackling rules',
    href: 'https://heatbeads.com.au/recipes/leg-of-crackling-pork/',
  },
  {
    name: 'Heat Beads bacon and pork belly skewers',
    href: 'https://heatbeads.com.au/recipes/twisted-bacon-pork-belly-skewers',
  },
  { name: 'Serious Eats grilled pork chops', href: 'https://www.seriouseats.com/how-to-grill-pork-chops' },
  { name: 'Serious Eats: dry brining', href: 'https://www.seriouseats.com/how-to-dry-brine' },
  {
    name: 'Serious Eats grilled pork tenderloin (sear, then the cool side)',
    href: 'https://www.seriouseats.com/grilled-pork-tenderloin-recipe-7505776',
  },
  {
    name: 'Serious Eats all-belly porchetta (baking powder on the skin)',
    href: 'https://www.seriouseats.com/the-food-lab-how-to-make-all-belly-porchetta-the-ultimate-holiday-roast-italian-roast-pork',
  },
  {
    name: 'AmazingRibs smoked pork chops (fat and silverskin)',
    href: 'https://amazingribs.com/tested-recipes/pork-recipes/smoked-and-grilled-pork-chop-recipe',
  },
  {
    name: 'AmazingRibs: BBQ sauce strategies',
    href: 'https://amazingribs.com/technique-and-science/bbq-sauce-strategies',
  },
  {
    name: 'AmazingRibs pork belly burnt ends',
    href: 'https://amazingribs.com/tested-recipes/pork-recipes/smoked-pork-belly-burnt-ends-banh-mi',
  },
  {
    name: 'AmazingRibs Korean grilled pork belly (flare-ups)',
    href: 'https://amazingribs.com/tested-recipes/pork-recipes/spicy-korean-grilled-pork-belly',
  },
  {
    name: 'USDA FSIS: basting, brining and marinating poultry',
    href: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/poultry-basting-brining-and-marinating',
  },
  {
    name: 'Weber AU easy baked glazed ham (a cooked 5–6 kg leg)',
    href: 'https://www.weber.com/AU/en/recipes/pork/easy-baked-glazed-ham/weber-207615.html',
  },
  {
    name: 'Weber AU kettle Christmas ham (raw pickled pork, whose skin does crackle)',
    href: 'https://anz.weber.com/en-au/blogs/weber-barbecues/weber-kettle-christmas-ham-the-rundown',
  },
  { name: 'Australian Pork: ham tips and tricks', href: 'https://www.pork.com.au/ham-tips-and-tricks' },
  {
    name: 'Australian Pork beer, brown sugar and mustard glazed ham',
    href: 'https://www.pork.com.au/recipe/beer-brown-sugar-mustard-glazed-ham/3587',
  },
  {
    name: 'Danielle Alvarez for Good Food: mustard and sherry vinegar glazed ham (160 °C)',
    href: 'https://www.brisbanetimes.com.au/goodfood/recipes/mustard-and-sherry-vinegar-glazed-ham-20241127-p5ku4b.html',
  },
  {
    name: 'Gourmet Traveller: ginger beer and hot English mustard, and char siu-style, ham glazes',
    href: 'https://www.gourmettraveller.com.au/recipe/mains/glazed-ham-11819/',
  },
  {
    name: 'Kitchen Warehouse spicy pineapple and ginger glazed ham',
    href: 'https://www.kitchenwarehouse.com.au/blog/recipes/spicy-pineapple-and-ginger-glazed-ham',
  },
  {
    name: 'Maple 201: when each sugar caramelises (fructose 110 °C, table sugar 160 °C)',
    href: 'https://www.ahornsirup-kanada.de/uploads/2024/04/Cursus-Erable-201-ANG.pdf',
  },
  {
    name: 'Raw Honey Guide: honey glaze in a ham’s last 30–45 minutes',
    href: 'https://rawhoneyguide.com/learn/honey-marinades-glazes',
  },
  {
    name: 'RecipeTin Eats: peeling and scoring a ham (cut too deep and diamonds fall off)',
    href: 'https://www.recipetineats.com/how-to-make-glazed-ham/',
  },
  {
    name: 'taste.com.au step-by-step glazed ham (scored 5 mm, not into the meat)',
    href: 'https://www.taste.com.au/recipes/step-step-glazed-ham/5608075f-c73e-439a-827a-e43c409348e5',
  },
  {
    name: 'Pryde Butchery and Gold Coast Fresh Meat Centre: photos of both halves of a leg ham',
    href: 'https://prydebutchery.com.au/product/free-range-half-leg-ham',
  },
  {
    name: 'Trunkey double smoked half leg ham (180 °C, 20 minutes a kilo)',
    href: 'https://www.trunkey.com.au/product/half-bone-in-leg-ham',
  },
  {
    name: 'Gamekeepers glazed ham (160 °C, 2½ hours to 38 °C inside)',
    href: 'https://gamekeepersmeat.com.au/blogs/recipes-inspiration/the-perfect-christmas-ham',
  },
  {
    name: 'Nine Kitchen: ham skin is too wet to crackle',
    href: 'https://kitchen.nine.com.au/2020/12/03/16/49/the-best-christmas-ham-glaze-tips',
  },
  {
    name: 'Seasoned Advice: cooks who tried crackling from cured ham skin',
    href: 'https://cooking.stackexchange.com/questions/29483/can-i-make-crackling-from-cured-ham-skin',
  },
  {
    name: 'Women’s Weekly crackling ham (sold for it: 240 °C, 60–75 minutes)',
    href: 'https://www.womensweeklyfood.com.au/recipe/christmas/crackling-ham-31401',
  },
  {
    name: 'Food Science & Nutrition 2024: cooked pork rind’s water, and drying it to puff',
    href: 'https://onlinelibrary.wiley.com/doi/10.1002/fsn3.4513',
  },
  {
    name: 'Meat Research 2012: puffing pork rind in hot air',
    href: 'https://www.sciengine.com/cfs/files/pdfs/view/1001-8123/4443F122017A4D68A2F3AE8A06722797.pdf',
  },
  {
    name: 'AmazingRibs: smoke stays in the outside 3 mm, and sticks to cold meat',
    href: 'https://amazingribs.com/more-technique-and-science/grill-and-smoker-setup-and-firing/science-of-wood-and-smoke/',
  },
  {
    name: 'AmazingRibs double smoked ham',
    href: 'https://amazingribs.com/tested-recipes/pork-recipes/ultimate-smoked-ham-recipe',
  },
  {
    name: 'Smoke Insider double smoked ham (cherry or apple; heavy hickory turns harsh)',
    href: 'https://smokeinsider.com/double-smoked-ham',
  },
  {
    name: 'Serious Eats: why holiday ham dries out',
    href: 'https://www.seriouseats.com/why-spiral-cut-ham-dries-out-11938580',
  },
  {
    name: 'Smoked BBQ Source double smoked ham (33 minutes a kilo to 57 °C)',
    href: 'https://www.smokedbbqsource.com/double-smoked-ham',
  },
  {
    name: 'USDA FSIS: hams and food safety (reheating times)',
    href: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/meat-fish/hams-and-food-safety',
  },
  {
    name: 'Weber owner’s guide: briquettes to add each hour',
    href: 'https://digital-assets.weber.com/documents/54930_100118.pdf?fm=pdf',
  },
  {
    name: 'NSW Food Authority: ham hints',
    href: 'https://www.foodauthority.nsw.gov.au/consumer/keeping-food-safe/summer-eating/ham-hints',
  },
  {
    name: 'Food Safety Information Council: ham and leftovers',
    href: 'https://www.foodsafety.asn.au/faq',
  },
  {
    name: 'FSANZ: cooling and reheating food',
    href: 'https://www.foodstandards.gov.au/business/food-safety/cooling-and-reheating-food',
  },
  {
    name: 'Love Food Hate Waste NSW: freezing ham',
    href: 'https://www.lovefoodhatewaste.nsw.gov.au/at-home/top-storage-tips-christmas',
  },
  {
    name: 'Reynolds: wrapping in butcher paper',
    href: 'https://www.reynoldsbrands.com/tips-and-how-tos/master-art-smoking-meats-butcher-paper',
  },
  {
    name: 'MeatLogic: paper wrap and reinserting a probe',
    href: 'https://meatlogic.co/articles/butcher-paper-vs-foil-vs-foil-boat-brisket',
  },
  {
    name: 'Inkbird: probe through butcher paper',
    href: 'https://www.facebook.com/groups/549732602208435/posts/2187675408414138',
  },
];
