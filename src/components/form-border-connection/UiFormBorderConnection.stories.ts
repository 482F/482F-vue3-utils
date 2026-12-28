import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiFormBorderConnection from './UiFormBorderConnection.vue'

const field = (label: string, value: string) =>
  h('input', {
    'aria-label': label,
    value,
    'style':
      'border: none; outline: none; font: inherit; padding: 0 0.5em; width: 6em; height: 2em; background: transparent',
  })

const meta = {
  title: 'components/UiFormBorderConnection',
  component: UiFormBorderConnection,
  args: {
    formDefs: [
      { key: 'year', legend: '年' },
      { key: 'month', legend: '月' },
      { key: 'day', legend: '日' },
    ],
  },
  render: (args) => ({
    setup: () => () =>
      h(UiFormBorderConnection, args, {
        year: () => field('年', '2026'),
        month: () => field('月', '12'),
        day: () => field('日', '28'),
      }),
  }),
} satisfies Meta<typeof UiFormBorderConnection>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const MiddleError: Story = {
  args: {
    formDefs: [
      { key: 'year', legend: '年' },
      { key: 'month', legend: '月', error: { message: '1 から 12' } },
      { key: 'day', legend: '日' },
    ],
  },
}
