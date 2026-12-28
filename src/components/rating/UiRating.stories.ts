import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect } from 'storybook/test'
import UiRating from './UiRating.vue'

const meta = {
  title: 'components/UiRating',
  component: UiRating,
  args: { label: '評価', modelValue: 3 },
} satisfies Meta<typeof UiRating>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Empty: Story = { args: { modelValue: 0 } }
export const Large: Story = { args: { size: '32px', modelValue: 4 } }
export const Readonly: Story = { args: { readonly: true, modelValue: 2 } }
export const Clicked: Story = {
  args: { modelValue: 0 },
  play: async ({ canvas, userEvent }) => {
    const star = canvas.getByRole('radio', { name: '4' })
    await userEvent.click(star)
    await expect(star).toHaveAttribute('aria-checked', 'true')
  },
}
