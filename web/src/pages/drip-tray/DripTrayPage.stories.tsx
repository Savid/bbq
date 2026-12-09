import type { Meta, StoryObj } from '@storybook/react-vite';
import { DripTrayPage } from './DripTrayPage';

const meta = {
  title: 'Pages/DripTray/DripTrayPage',
  component: DripTrayPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DripTrayPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
