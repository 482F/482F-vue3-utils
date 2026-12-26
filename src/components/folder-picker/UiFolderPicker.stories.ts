import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UiFolderPicker from './UiFolderPicker.vue'

const meta = {
  title: 'components/UiFolderPicker',
  component: UiFolderPicker,
  args: { default: 'フォルダを選ぶ' },
} satisfies Meta<typeof UiFolderPicker>
export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Disabled: Story = { args: { disabled: true } }
