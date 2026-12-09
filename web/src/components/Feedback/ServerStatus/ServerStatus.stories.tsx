import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { healthHandlers } from '@/test-utils/handlers';
import { NOW_MS } from '@/test-utils/time';
import { ServerStatus } from './ServerStatus';

const meta = {
  title: 'Components/Feedback/ServerStatus',
  component: ServerStatus,
  parameters: { layout: 'padded', msw: { handlers: [healthHandlers.ok] } },
  args: { now: NOW_MS, connection: 'live' },
} satisfies Meta<typeof ServerStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('0.1.0')).toBeInTheDocument();
    await expect(canvas.getByText('live')).toHaveAttribute('data-tone', 'ok');
  },
};

export const Loading: Story = {
  parameters: { msw: { handlers: [healthHandlers.pending] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent("Loading the server's health…");
  },
};

export const Unreachable: Story = {
  parameters: { msw: { handlers: [healthHandlers.down] } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Could not reach the server.');
  },
};
