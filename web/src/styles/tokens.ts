/**
 * The colour tokens, grouped as the Foundations docs present them, and the
 * contrast each must reach. Values live only in tokens.css; tokens.test.ts
 * fails if the two disagree. Other tokens are read from tokens.css itself.
 */

export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** Where content sits, back to front. */
export const SURFACE_COLORS = ['background', 'surface', 'sunken'] as const;
export const BORDER_COLORS = ['border', 'border-strong'] as const;
export const TEXT_COLORS = ['foreground', 'muted'] as const;
export const ACCENT_COLORS = ['accent', 'accent-foreground', 'focus'] as const;
export const STATUS_COLORS = ['ok', 'warn', 'danger'] as const;
export const STATUS_EXTRA_COLORS = ['target'] as const;
export const EFFECT_COLORS = ['shadow'] as const;
/** Ink and fills for the technical drawings. */
export const ART_COLORS = [
  'art-ink',
  'art-ink-soft',
  'art-fill',
  'art-fill-strong',
  'art-hot',
  'art-wood',
  'art-water',
  'art-food',
  'art-mustard',
  'art-corn',
  'art-husk',
  'art-fat',
  'art-rind',
  'art-bone',
  'art-foil',
  'art-foil-back',
  'art-cut',
] as const;
/** A steak's centre, rare to well done, and its crust. */
export const DONENESS_COLORS = [
  'doneness-blue',
  'doneness-rare',
  'doneness-medium-rare',
  'doneness-medium',
  'doneness-medium-well',
  'doneness-well',
  'doneness-crust',
] as const;

export const COLOR_TOKENS = [
  ...SURFACE_COLORS,
  ...BORDER_COLORS,
  ...TEXT_COLORS,
  ...ACCENT_COLORS,
  ...STATUS_COLORS,
  ...STATUS_EXTRA_COLORS,
  ...EFFECT_COLORS,
  ...ART_COLORS,
  ...DONENESS_COLORS,
] as const;
export type ColorToken = (typeof COLOR_TOKENS)[number];

export interface ContrastRule {
  /** What the rule protects, as the docs name it. */
  name: string;
  foregrounds: readonly ColorToken[];
  backgrounds: readonly ColorToken[];
  /** WCAG 2.2 AA: 4.5 for text, 3 for outlines and marks. */
  minimum: number;
}

/** Every pair tokens.test.ts checks in both themes, and the Colours page shows. */
export const CONTRAST_RULES: readonly ContrastRule[] = [
  {
    name: 'Text and status colours on every surface',
    foregrounds: [...TEXT_COLORS, 'accent', ...STATUS_COLORS],
    backgrounds: SURFACE_COLORS,
    minimum: 4.5,
  },
  {
    name: 'Control outlines and the focus ring on every surface',
    foregrounds: ['border-strong', 'focus'],
    backgrounds: SURFACE_COLORS,
    minimum: 3,
  },
  {
    name: 'Text on an accent fill',
    foregrounds: ['accent-foreground'],
    backgrounds: ['accent'],
    minimum: 4.5,
  },
  {
    name: 'Target values on every surface',
    foregrounds: ['target'],
    backgrounds: SURFACE_COLORS,
    minimum: 4.5,
  },
  {
    name: 'Cuts and words on the ham diagrams',
    foregrounds: ['art-cut'],
    backgrounds: ['art-fat', 'doneness-medium'],
    minimum: 4.5,
  },
  {
    name: 'Drawing lines and heat on the drawing panel',
    foregrounds: ['art-ink', 'art-ink-soft', 'art-hot'],
    backgrounds: ['surface'],
    minimum: 3,
  },
];

/** Colours no contrast rule covers, and why none needs to. */
export const CONTRAST_EXEMPT: Readonly<Partial<Record<ColorToken, string>>> = {
  border: 'separates; it identifies nothing you act on',
  shadow: 'lifts the timer off the page; it identifies nothing',
  ...Object.fromEntries(
    (
      [
        'art-fill',
        'art-fill-strong',
        'art-wood',
        'art-water',
        'art-food',
        'art-mustard',
        'art-corn',
        'art-husk',
        'art-fat',
        'art-rind',
        'art-bone',
        'art-foil',
        'art-foil-back',
      ] as const
    ).map(token => [token, 'fills a shape the ink outlines and a label names'])
  ),
  ...Object.fromEntries(
    DONENESS_COLORS.map(token => [token, 'tints the doneness drawing; the slider says the doneness in words'])
  ),
};
