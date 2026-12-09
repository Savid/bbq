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
export const EFFECT_COLORS = ['shadow'] as const;
/** The dark drawing panel and the words on it. */
export const STAGE_COLORS = ['stage', 'stage-raised', 'stage-foreground', 'stage-muted'] as const;
/** Paint for the kettle drawings. */
export const ART_COLORS = [
  'art-ground',
  'art-cavity',
  'art-enamel-hi',
  'art-enamel-lo',
  'art-shine',
  'art-steel-hi',
  'art-steel-lo',
  'art-steel-line',
  'art-grate',
  'art-iron',
  'art-coal',
  'art-coal-line',
  'art-ash',
  'art-ash-line',
  'art-ember-core',
  'art-ember',
  'art-ember-deep',
  'art-flame-tip',
  'art-glow',
  'art-wood',
  'art-wood-line',
  'art-char',
  'art-water',
  'art-tray',
  'art-tray-line',
  'art-paper',
  'art-crust',
  'art-meat',
  'art-fat',
  'art-skin',
  'art-skin-line',
  'art-smoke',
  'art-paver',
  'art-needle',
  'art-air',
] as const;
/** A steak's centre, rare to well done. */
export const DONENESS_COLORS = [
  'doneness-blue',
  'doneness-rare',
  'doneness-medium-rare',
  'doneness-medium',
  'doneness-medium-well',
  'doneness-well',
] as const;

export const COLOR_TOKENS = [
  ...SURFACE_COLORS,
  ...BORDER_COLORS,
  ...TEXT_COLORS,
  ...ACCENT_COLORS,
  ...STATUS_COLORS,
  ...EFFECT_COLORS,
  ...STAGE_COLORS,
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
    name: 'Words on the drawing panel',
    foregrounds: ['stage-foreground', 'stage-muted', 'art-ember-core', 'art-flame-tip'],
    backgrounds: ['stage', 'stage-raised'],
    minimum: 4.5,
  },
  {
    name: 'Labels on the drawings',
    foregrounds: ['stage'],
    backgrounds: ['art-paper', 'art-flame-tip'],
    minimum: 4.5,
  },
];

const ART_REASON = 'paints the drawings, where shapes and their written labels carry the meaning';

/** Colours no contrast rule covers, and why none needs to. */
export const CONTRAST_EXEMPT: Readonly<Partial<Record<ColorToken, string>>> = {
  border: 'separates; it identifies nothing you act on',
  shadow: 'lifts a card off the page; it identifies nothing',
  ...Object.fromEntries(
    ART_COLORS.filter(token => !['art-ember-core', 'art-flame-tip', 'art-paper'].includes(token)).map(token => [
      token,
      ART_REASON,
    ])
  ),
  ...Object.fromEntries(
    DONENESS_COLORS.map(token => [token, 'tints the doneness drawing; the slider says the doneness in words'])
  ),
};
