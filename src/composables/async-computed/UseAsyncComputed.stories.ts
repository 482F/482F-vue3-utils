import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, ref } from 'vue'
import type { PropType } from 'vue'
import { useAsyncComputed } from './use-async-computed.ts'

/** 確認画面用: 入れた数の 2 倍を、delayMs 後に返す計算。outcome で、失敗させたり、終わらなくしたりする */
const Demo = defineComponent({
  props: {
    initial: { type: Number, required: true },
    delayMs: { type: Number, required: true },
    outcome: {
      type: String as PropType<'resolve' | 'reject' | 'never'>,
      required: true,
    },
  },
  setup(props) {
    const input = ref(props.initial)
    const doubled = useAsyncComputed(async (signal) => {
      const n = input.value
      const { delayMs, outcome } = props
      await new Promise<void>((resolve) => {
        if (outcome === 'never') return
        const timer = setTimeout(resolve, delayMs)
        signal.addEventListener('abort', () => clearTimeout(timer))
      })
      if (outcome === 'reject') throw new Error('計算に失敗しました')
      return n * 2
    })
    return () =>
      h('div', [
        h('input', {
          'type': 'number',
          'aria-label': '数',
          'value': input.value,
          'onInput': (e: Event) => {
            input.value = Number((e.target as HTMLInputElement).value)
          },
        }),
        h(
          'p',
          doubled.error.value !== undefined
            ? `失敗: ${String(doubled.error.value)}`
            : doubled.pending.value
              ? '計算中…'
              : `2 倍: ${doubled.value.value}`
        ),
      ])
  },
})

const meta = {
  title: 'composables/useAsyncComputed',
  component: Demo,
  args: { initial: 21, delayMs: 300, outcome: 'resolve' },
} satisfies Meta<typeof Demo>
export default meta

type Story = StoryObj<typeof meta>

export const Resolved: Story = {
  play: async ({ canvas }) => {
    await canvas.findByText('2 倍: 42')
  },
}
export const Pending: Story = {
  args: { outcome: 'never' },
}
export const Failed: Story = {
  args: { outcome: 'reject' },
  play: async ({ canvas }) => {
    await canvas.findByText('失敗: Error: 計算に失敗しました')
  },
}
