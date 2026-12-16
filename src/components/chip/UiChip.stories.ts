import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiChip from './UiChip.vue'

const meta = {
  title: 'components/UiChip',
  component: UiChip,
  args: { default: '#読書' },
} satisfies Meta<typeof UiChip>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Removable: Story = { args: { removeLabel: '#読書 を外す' } }
export const RemoveDisabled: Story = {
  args: { removeLabel: '#読書 を外す', disabled: true },
}
export const LongText: Story = {
  args: {
    default: '#とても長い名前の札がどこで折り返されるかを見るための札',
    removeLabel: '外す',
  },
  decorators: [
    (story) => ({
      setup: () => () => h('div', { style: { width: '12em' } }, [h(story())]),
    }),
  ],
}
