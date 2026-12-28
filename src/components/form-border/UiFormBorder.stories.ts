import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiFormBorder from './UiFormBorder.vue'

const meta = {
  title: 'components/UiFormBorder',
  component: UiFormBorder,
  // 枠の中身は、枠を持たない入力欄
  render: (args) => ({
    setup: () => () =>
      h('div', { style: 'width: 14em' }, [
        h(UiFormBorder, args, {
          default: () =>
            h('input', {
              'aria-label': '名前',
              'value': '山田',
              'style':
                'border: none; outline: none; font: inherit; padding: 0 0.5em; width: 100%; height: 2em; background: transparent',
            }),
        }),
      ]),
  }),
} satisfies Meta<typeof UiFormBorder>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Legend: Story = { args: { legend: '名前' } }
export const Selected: Story = { args: { legend: '名前', selected: true } }
export const Error: Story = {
  args: { legend: '名前', error: { message: '名前を入れてください' } },
}
export const Connected: Story = { args: { connection: ['right'] } }
