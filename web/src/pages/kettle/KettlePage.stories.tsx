import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { KettlePage } from './KettlePage';

const meta = {
  title: 'Pages/Kettle/KettlePage',
  component: KettlePage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof KettlePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '14. Bottom vents' }));
    await expect(canvas.getByRole('heading', { level: 2, name: 'Bottom vents' })).toBeInTheDocument();
  },
};
