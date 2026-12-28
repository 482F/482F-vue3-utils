import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect } from 'storybook/test'
import UiSlider from './UiSlider.vue'

const meta = {
  title: 'components/UiSlider',
  component: UiSlider,
  args: { modelValue: 30, label: '音量' },
} satisfies Meta<typeof UiSlider>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Full: Story = { args: { modelValue: 100 } }
export const Disabled: Story = { args: { disabled: true } }
export const Focused: Story = {
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByLabelText('音量')
    await userEvent.tab()
    await expect(slider).toHaveFocus()
  },
}
