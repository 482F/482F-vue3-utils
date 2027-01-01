import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, h, ref } from 'vue'
import { expect, within } from 'storybook/test'
import UiComboBox from './UiComboBox.vue'

const fruits = ['apple', 'apricot', 'banana', 'blueberry', 'cherry']

/** 打った文字で始まる果物を候補に出し、選ぶと欄をその名前にするデモ */
const meta = {
  title: 'components/UiComboBox',
  component: UiComboBox,
  args: { options: [], placeholder: '果物', placement: 'bottom' },
  render: (args) => ({
    setup: () => {
      const text = ref('')
      const options = computed(() =>
        text.value === ''
          ? []
          : fruits
              .filter((name) => name.startsWith(text.value))
              .map((name) => ({ key: name, label: name, detail: `${name.length}` }))
      )
      return () =>
        h(
          'div',
          {
            style: `height: 10em; display: flex; align-items: ${
              args.placement === 'top' ? 'flex-end' : 'flex-start'
            }`,
          },
          [
            h(UiComboBox, {
              ...args,
              'options': options.value,
              'modelValue': text.value,
              'onUpdate:modelValue': (value: string) => {
                text.value = value
              },
              'onSelect': (key: string) => {
                text.value = key
              },
            }),
          ]
        )
    },
  }),
} satisfies Meta<typeof UiComboBox>
export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {}
export const Opened: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('果物'), 'a')
    await expect(canvas.getByRole('option', { name: /apricot/u })).toBeVisible()
  },
}
export const Active: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('果物'), 'b')
    await userEvent.keyboard('{ArrowDown}')
    await expect(
      within(canvas.getByRole('listbox')).getByRole('option', {
        selected: true,
      })
    ).toHaveTextContent('banana')
  },
}
export const Top: Story = {
  args: { placement: 'top' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('果物'), 'a')
    await expect(canvas.getByRole('option', { name: /apple/u })).toBeVisible()
  },
}
