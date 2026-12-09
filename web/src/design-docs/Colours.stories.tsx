import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  ACCENT_COLORS,
  ART_COLORS,
  BORDER_COLORS,
  DONENESS_COLORS,
  EFFECT_COLORS,
  STATUS_EXTRA_COLORS,
  CONTRAST_EXEMPT,
  CONTRAST_RULES,
  STATUS_COLORS,
  SURFACE_COLORS,
  TEXT_COLORS,
} from '@/styles/tokens';
import { ColorSwatches } from './blocks/ColorSwatches';
import { ContrastTable } from './blocks/ContrastTable';
import { Table } from './blocks/Table';

const meta = {
  title: 'Foundations/Colours',
  tags: ['!autodocs', '!dev'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Surfaces: Story = {
  render: () => (
    <ColorSwatches
      tokens={SURFACE_COLORS}
      notes={{ background: 'bg-background: the page', surface: 'bg-surface: cards, panels, the header' }}
    />
  ),
};

export const Lines: Story = {
  render: () => (
    <ColorSwatches
      tokens={BORDER_COLORS}
      notes={{ border: 'border-border: separators', 'border-strong': 'border-border-strong: control outlines' }}
    />
  ),
};

export const Text: Story = {
  render: () => (
    <ColorSwatches
      tokens={TEXT_COLORS}
      notes={{ foreground: 'text-foreground: content', muted: 'text-muted: labels, hints, secondary text' }}
    />
  ),
};

export const Accent: Story = {
  render: () => (
    <ColorSwatches
      tokens={ACCENT_COLORS}
      notes={{
        accent: 'text-accent: links and the product name; the selection',
        'accent-foreground': 'text-accent-foreground: text on bg-accent',
        focus: 'outline-focus: the focus ring',
      }}
    />
  ),
};

export const Status: Story = {
  render: () => (
    <ColorSwatches
      tokens={STATUS_COLORS}
      notes={{
        ok: 'text-ok: healthy, done',
        warn: 'text-warn: degraded, needs attention',
        danger: 'text-danger: failed',
      }}
    />
  ),
};

export const Effects: Story = {
  render: () => <ColorSwatches tokens={EFFECT_COLORS} notes={{ shadow: 'shadow-float: under the floating timer' }} />,
};

export const Target: Story = {
  render: () => (
    <ColorSwatches
      tokens={STATUS_EXTRA_COLORS}
      notes={{ target: 'text-target: a value to aim for, such as take-off temperatures' }}
    />
  ),
};

export const Art: Story = {
  render: () => (
    <ColorSwatches
      tokens={ART_COLORS}
      notes={{
        'art-ink': 'visible edges',
        'art-ink-soft': 'leaders, dimensions, centre and hidden lines',
        'art-hot': 'burning coals: the one colour of heat',
      }}
    />
  ),
};

export const Doneness: Story = {
  render: () => <ColorSwatches tokens={DONENESS_COLORS} notes={{}} />,
};

export const Contrast: Story = {
  render: () => (
    <>
      {CONTRAST_RULES.map(rule => (
        <ContrastTable key={rule.name} rule={rule} />
      ))}
    </>
  ),
};

export const Exempt: Story = {
  render: () => (
    <Table
      head={['token', 'needs no contrast rule because it']}
      rows={Object.entries(CONTRAST_EXEMPT).map(([token, reason]) => ({ key: token, cells: [token, reason] }))}
    />
  ),
};
