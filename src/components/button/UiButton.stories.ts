import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiIcon from '../icon/UiIcon.vue'
import UiButton from './UiButton.vue'

const meta = {
  title: 'components/UiButton',
  component: UiButton,
  args: { default: '保存する' },
} satisfies Meta<typeof UiButton>
export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Disabled: Story = { args: { disabled: true } }
export const Normal: Story = { args: { variant: 'normal' } }
export const Warning: Story = {
  args: { variant: 'warning', default: '消す' },
}
export const Borderless: Story = { args: { variant: 'borderless' } }
export const Outlined: Story = { args: { outlined: true } }
export const Selected: Story = { args: { variant: 'normal', selected: true } }
export const SizeS: Story = { args: { variant: 'normal', size: 'S' } }
export const Tile: Story = { args: { tile: true } }
export const Icon: Story = {
  args: {
    variant: 'borderless',
    icon: true,
    size: 'M',
  },
  render: (args) => ({
    setup: () => () =>
      h(UiButton, { ...args, 'aria-label': '栞' }, () =>
        h(UiIcon, {
          path: 'M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z',
        })
      ),
  }),
}
