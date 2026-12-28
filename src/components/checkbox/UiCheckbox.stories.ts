import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect } from 'storybook/test'
import UiCheckbox from './UiCheckbox.vue'

const meta = {
  title: 'components/UiCheckbox',
  component: UiCheckbox,
  args: { label: '画像も取り寄せる', modelValue: false },
} satisfies Meta<typeof UiCheckbox>
export default meta

type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}
export const Checked: Story = { args: { modelValue: true } }
export const Disabled: Story = { args: { modelValue: true, disabled: true } }
export const Clicked: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('画像も取り寄せる')
    await userEvent.click(input)
    await expect(input).toBeChecked()
  },
}
