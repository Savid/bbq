import type { Meta, StoryObj } from '@storybook/react-vite';
import { LogoMark } from './LogoMark';

const meta = {
  title: 'Components/Graphics/LogoMark',
  component: LogoMark,
} satisfies Meta<typeof LogoMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Header: Story = {};

export const Large: Story = { args: { className: 'size-48' } };
