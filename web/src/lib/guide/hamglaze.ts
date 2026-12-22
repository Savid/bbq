/**
 * The ham's glazes: six that taste different, each a published recipe scaled
 * to the ham's size and with any added salt left out, since the ham brings it.
 *
 * Sugar sets the timing. Brown sugar and jam hold off browning until about
 * 160 °C, so they go on for Weber AU's last 45 minutes; honey is a good third
 * fructose, which starts at about 110 °C, so the honey glaze waits for
 * Gourmet Traveller's last 30 and wants the bottom of the heat.
 */

/** The ham sizes the docket offers, in kilos. */
export type HamSize = '3' | '4.5' | '6' | '8' | '10';

export interface HamGlaze {
  value: string;
  label: string;
  /** What the order calls it: "marmalade glaze". */
  name: string;
  /** Its taste in a word, then in a sentence. */
  kind: string;
  taste: string;
  /** A few words under its label on the docket. */
  note: string;
  /** Whose recipe it is. */
  from: string;
  /** What goes in, for each size of ham. */
  amounts: Readonly<Record<HamSize, string>>;
  method: string;
  /** Minutes to make it. */
  minutes: number;
  /** Minutes before the end the first of its three coats goes on. */
  last: number;
  /** Honey: later, quicker coats at a gentler heat. */
  honey?: boolean;
}

const ALE = '375 ml of dark ale, ½ cup of brown sugar, 2 tbsp of Dijon and 1 tbsp of golden syrup';

const WHOLE_MARMALADE =
  '1½ cups of marmalade, 1½ cups of brown sugar, ¾ cup of pineapple juice and 2 tsp of mustard powder';

const GINGER_BEER =
  '750 ml of ginger beer (two 375 ml bottles), 2 tbsp of hot English mustard, ¼ cup of brown sugar, 1 tsp of crushed green or black peppercorns and a pinch of ground ginger';
const WHOLE_GINGER_BEER =
  '1.1 litres of ginger beer (three 375 ml bottles), 3 tbsp of hot English mustard, ⅓ cup of brown sugar, 1½ tsp of crushed green or black peppercorns and a pinch of ground ginger';

export const HAM_GLAZES: readonly HamGlaze[] = [
  {
    // Weber AU, for a 5–6 kg cooked ham.
    value: 'marmalade',
    label: 'Marmalade',
    name: 'marmalade glaze',
    kind: 'Sweet',
    taste: 'Bitter orange and caramel: the sweetest and stickiest.',
    note: 'sweet, sticky',
    from: 'Weber AU',
    amounts: {
      '3': '½ cup of marmalade, ½ cup of brown sugar, ¼ cup of pineapple juice and ½ tsp of mustard powder',
      '4.5': '¾ cup of marmalade, ¾ cup of brown sugar, ⅓ cup of pineapple juice and 1 tsp of mustard powder',
      '6': '1 cup of marmalade, 1 cup of brown sugar, ½ cup of pineapple juice and 1 tsp of mustard powder',
      '8': WHOLE_MARMALADE,
      '10': WHOLE_MARMALADE,
    },
    method: 'Boil, then simmer 10 minutes, stirring so it doesn’t catch.',
    minutes: 15,
    last: 45,
  },
  {
    // Australian Pork, for an 8–10 kg leg.
    value: 'beer',
    label: 'Beer + mustard',
    name: 'beer glaze',
    kind: 'Malty',
    taste: 'Dark ale and mustard: toasty, a little bitter, less sweet.',
    note: 'malty, less sweet',
    from: 'Australian Pork',
    amounts: { '3': ALE, '4.5': ALE, '6': ALE, '8': ALE, '10': ALE },
    method:
      'Boil, then simmer about 15 minutes until it’s reduced by half. It’s enough for a whole leg, so on a half keep what’s left for the table.',
    minutes: 15,
    last: 45,
  },
  {
    // Danielle Alvarez for Good Food, for an 8 kg smoked leg at 160 °C.
    value: 'vinegar',
    label: 'Mustard + vinegar',
    name: 'mustard and sherry vinegar glaze',
    kind: 'Sharp',
    taste: 'Sweet and sour with a mustard bite and a little star anise: the tang cuts the salt and the fat.',
    note: 'sharp, cuts salt',
    from: 'Danielle Alvarez',
    amounts: {
      '3': '200 g of brown sugar, 100 ml of sherry vinegar, 1 tbsp of Dijon, 2 tsp of hot English mustard, 1 star anise, half a cinnamon stick and 2 cloves',
      '4.5':
        '300 g of brown sugar, 150 ml of sherry vinegar, 1½ tbsp of Dijon, 3 tsp of hot English mustard, 2 star anise, 1 cinnamon stick and 3 cloves',
      '6': '400 g of brown sugar, 200 ml of sherry vinegar, 2 tbsp of Dijon, 1 tbsp of hot English mustard, 2 star anise, 1 cinnamon stick and 3 cloves',
      '8': '500 g of brown sugar, 250 ml of sherry vinegar, 2 heaped tbsp of Dijon, 1 heaped tbsp of hot English mustard, 2 star anise, 1 cinnamon stick and 4 cloves',
      '10': '600 g of brown sugar, 300 ml of sherry vinegar, 3 tbsp of Dijon, 1½ tbsp of hot English mustard, 3 star anise, 1 cinnamon stick and 5 cloves',
    },
    method:
      'Simmer on low 10–15 minutes until it’s down by a third, then fish out the whole spices. Red wine or apple cider vinegar does if you can’t get sherry.',
    minutes: 15,
    last: 45,
  },
  {
    // Gourmet Traveller, for a 7 kg leg.
    value: 'ginger',
    label: 'Ginger beer',
    name: 'ginger beer and mustard glaze',
    kind: 'Hot',
    taste: 'Ginger, pepper and hot English mustard: a nose-tingling heat, and not much added sugar.',
    note: 'peppery heat',
    from: 'Gourmet Traveller',
    amounts: {
      '3': '375 ml of ginger beer, 1 tbsp of hot English mustard, 1½ tbsp of brown sugar, ½ tsp of crushed green or black peppercorns and a pinch of ground ginger',
      '4.5': GINGER_BEER,
      '6': GINGER_BEER,
      '8': WHOLE_GINGER_BEER,
      '10': WHOLE_GINGER_BEER,
    },
    method:
      'Simmer in a wide pan 20–30 minutes until it’s syrupy and coats a spoon; any thinner and it runs straight off. Full-sugar ginger beer only: diet has nothing to go sticky.',
    minutes: 30,
    last: 45,
  },
  {
    // Kitchen Warehouse, for a 5–6 kg leg, without its 2 tsp of salt.
    value: 'pineapple',
    label: 'Pineapple chilli',
    name: 'pineapple and chilli glaze',
    kind: 'Fruity',
    taste: 'Pineapple, fresh ginger and red chilli: bright and tangy with a slow burn.',
    note: 'fruity, some heat',
    from: 'Kitchen Warehouse',
    amounts: {
      '3': '500 ml of pineapple juice, ½ cup of brown sugar, ¼ cup of apple cider vinegar, 1½ tbsp of grated ginger and 1–2 long red chillies, chopped',
      '4.5':
        '750 ml of pineapple juice, ¾ cup of brown sugar, ⅓ cup of apple cider vinegar, 2 tbsp of grated ginger and 2 long red chillies, chopped',
      '6': '1 litre of pineapple juice, 1 cup of brown sugar, ½ cup of apple cider vinegar, ¼ cup of grated ginger and 3 long red chillies, chopped',
      '8': '1.25 litres of pineapple juice, 1¼ cups of brown sugar, ⅔ cup of apple cider vinegar, ⅓ cup of grated ginger and 4 long red chillies, chopped',
      '10': '1.5 litres of pineapple juice, 1½ cups of brown sugar, ¾ cup of apple cider vinegar, ⅓ cup of grated ginger and 4 long red chillies, chopped',
    },
    method:
      'Boil hard in a wide pan about 30 minutes, until it’s syrupy and coats a spoon, stirring more as it thickens. Press it through a sieve.',
    minutes: 35,
    last: 45,
  },
  {
    // Gourmet Traveller's char siu glaze, for a 7 kg leg, without its tablespoon of salty soy bean paste.
    value: 'hoisin',
    label: 'Hoisin + honey',
    name: 'hoisin and honey glaze',
    kind: 'Savoury',
    taste: 'Char siu style: soy, five-spice and honey, dark and glossy. The saltiest, so go thin.',
    note: 'savoury, spiced',
    from: 'Gourmet Traveller',
    amounts: {
      '3': '¼ cup of hoisin, 2 tbsp of honey, 1 tbsp of salt-reduced soy, 1 tbsp of Shaoxing wine or dry sherry and ¼ tsp of five-spice',
      '4.5':
        '⅓ cup of hoisin, ¼ cup of honey, 1½ tbsp of salt-reduced soy, 1½ tbsp of Shaoxing wine or dry sherry and ½ tsp of five-spice',
      '6': '½ cup of hoisin, ⅓ cup of honey, 2 tbsp of salt-reduced soy, 2 tbsp of Shaoxing wine or dry sherry and ½ tsp of five-spice',
      '8': '⅔ cup of hoisin, ½ cup of honey, 2½ tbsp of salt-reduced soy, 2½ tbsp of Shaoxing wine or dry sherry and ¾ tsp of five-spice',
      '10': '¾ cup of hoisin, ½ cup of honey, 3 tbsp of salt-reduced soy, 3 tbsp of Shaoxing wine or dry sherry and ¾ tsp of five-spice',
    },
    method: 'Just stir it together: no cooking.',
    minutes: 5,
    last: 30,
    honey: true,
  },
];
