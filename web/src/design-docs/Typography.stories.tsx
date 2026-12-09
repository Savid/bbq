import type { Meta, StoryObj } from '@storybook/react-vite';
import { TokenTable } from './blocks/TokenTable';
import { TypeScale } from './blocks/TypeScale';

const meta = {
  title: 'Foundations/Typography',
  tags: ['!autodocs', '!dev'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Families: Story = {
  render: () => (
    <TokenTable
      namespace="font"
      usage={name => `font-${name}`}
      notes={{
        sans: 'the default, set on body',
        display: 'headings and big numerals',
        hand: 'notes written on the drawings',
        mono: 'temperatures, times, counts, labels',
      }}
    />
  ),
};

export const Scale: Story = {
  render: () => <TypeScale sample="The quick brown fox jumps over the lazy dog" />,
};

export const Sizes: Story = {
  render: () => (
    <TokenTable
      namespace="text"
      usage={name => `text-${name}`}
      notes={{
        micro: 'mono labels over values',
        caption: 'secondary text, badges',
        body: 'running text and controls (the page default)',
        lead: 'a page summary, a step',
        title: 'card titles, handwritten notes',
        heading: 'section headings; the page heading on a phone',
        display: 'the page heading; step numerals',
        hero: 'the home page headline',
      }}
    />
  ),
};

export const Weights: Story = {
  render: () => (
    <TokenTable
      namespace="font-weight"
      usage={name => `font-${name}`}
      notes={{ semibold: 'labels and controls', bold: 'titles', black: 'headings' }}
    />
  ),
};
