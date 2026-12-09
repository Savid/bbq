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
        mono: 'temperatures, times, counts, step numbers',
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
        micro: 'part numbers, step numbers',
        caption: 'labels over values, table headers',
        secondary: 'tables, lists, controls',
        body: 'running text (the page default)',
        title: 'section headings, the open step',
        heading: 'labels on the drawings (in drawing units)',
        display: 'the page heading; big readouts',
      }}
    />
  ),
};

export const Weights: Story = {
  render: () => (
    <TokenTable
      namespace="font-weight"
      usage={name => `font-${name}`}
      notes={{ normal: 'text', medium: 'labels and controls', semibold: 'headings' }}
    />
  ),
};
