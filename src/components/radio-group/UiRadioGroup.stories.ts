import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect } from 'storybook/test'
import UiRadioGroup from './UiRadioGroup.vue'

const options = [
  { value: 'small', label: '小' },
  { value: 'medium', label: '中', description: 'ふつうの大きさ' },
  { value: 'large', label: '大', description: '画面が広いとき向け' },
] as const

const meta = {
  title: 'components/UiRadioGroup',
  component: UiRadioGroup,
  args: { label: '文字の大きさ', options, modelValue: 'medium' },
} satisfies Meta<typeof UiRadioGroup<'small' | 'medium' | 'large'>>
export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Disabled: Story = { args: { disabled: true } }
export const Chosen: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('radio', { name: /^大/ })
    await userEvent.click(input)
    await expect(input).toBeChecked()
  },
}
