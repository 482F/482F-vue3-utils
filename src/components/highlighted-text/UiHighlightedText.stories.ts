import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiHighlightedText from './UiHighlightedText.vue'

const meta = {
  title: 'components/UiHighlightedText',
  component: UiHighlightedText,
  args: {
    text: '会議の資料と議事録',
    ranges: [
      { start: 0, end: 2 },
      { start: 3, end: 5 },
    ],
  },
} satisfies Meta<typeof UiHighlightedText>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const NoRanges: Story = { args: { ranges: [] } }
export const MultiLine: Story = {
  args: {
    text: '1 行目の会議\n2 行目の資料',
    ranges: [
      { start: 5, end: 7 },
      { start: 13, end: 15 },
    ],
  },
  decorators: [
    (story) => ({
      setup: () => () =>
        h('div', { style: { whiteSpace: 'pre-wrap' } }, [h(story())]),
    }),
  ],
}
