import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UiTextArea from './UiTextArea.vue'

const meta = {
  title: 'components/UiTextArea',
  component: UiTextArea,
  args: { label: '本文', modelValue: '' },
} satisfies Meta<typeof UiTextArea>
export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = {
  args: { modelValue: '1 行目\n2 行目\n3 行目' },
}
export const NoLabel: Story = { args: { label: undefined } }
export const Readonly: Story = {
  args: { modelValue: '送っています', readonly: true },
}
export const Disabled: Story = {
  args: { modelValue: '使えない', disabled: true },
}
