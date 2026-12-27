import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiIcon from './UiIcon.vue'

/** 栞の形 (24×24 の座標) */
const bookmark = 'M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z'

const meta = {
  title: 'components/UiIcon',
  component: UiIcon,
  args: { path: bookmark },
} satisfies Meta<typeof UiIcon>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Large: Story = { args: { size: '48px' } }
export const InheritsColor: Story = {
  decorators: [
    (story) => ({
      setup: () => () =>
        h('span', { style: { color: 'crimson', fontSize: '24px' } }, [
          h(story()),
          '栞',
        ]),
    }),
  ],
}
