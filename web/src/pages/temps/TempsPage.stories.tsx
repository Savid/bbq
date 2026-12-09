import type { Meta, StoryObj } from '@storybook/react-vite';
import { TempsPage } from './TempsPage';

const meta = {
  title: 'Pages/Temps/TempsPage',
  component: TempsPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TempsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
