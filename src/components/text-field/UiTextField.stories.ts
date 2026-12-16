import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect } from 'storybook/test'
import UiTextField from './UiTextField.vue'

const meta = {
  title: 'components/UiTextField',
  component: UiTextField,
  args: { label: '名前', modelValue: '' },
} satisfies Meta<typeof UiTextField>
export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { modelValue: 'ナンバーワン' } }
export const Password: Story = {
  args: { label: 'パスワード', type: 'password', modelValue: 'secret' },
}
export const NoLabel: Story = {
  args: { label: undefined, placeholder: 'タグ' },
}
export const Readonly: Story = {
  args: { modelValue: '送っています', readonly: true },
}
export const Disabled: Story = {
  args: { modelValue: '使えない', disabled: true },
}
export const Typed: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('名前')
    await userEvent.type(input, 'ab')
    await expect(input).toHaveValue('ab')
  },
}
