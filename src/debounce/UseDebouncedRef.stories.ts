import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, ref } from 'vue'
import { useDebouncedRef } from './use-debounced-ref.ts'

/** 確認画面用: 入力した文字が、止めてから delayMs 後に下に出る */
const Demo = defineComponent({
  props: { delayMs: { type: Number, required: true } },
  setup(props) {
    const text = ref('')
    const debounced = useDebouncedRef(text, props.delayMs)
    return () =>
      h('div', [
        h('input', {
          'aria-label': '入力',
          'value': text.value,
          'onInput': (e: Event) => {
            text.value = (e.target as HTMLInputElement).value
          },
        }),
        h(
          'p',
          { 'data-testid': 'debounced' },
          `受け取った値: ${debounced.value}`
        ),
      ])
  },
})

const meta = {
  title: 'debounce/useDebouncedRef',
  component: Demo,
  args: { delayMs: 500 },
} satisfies Meta<typeof Demo>
export default meta

export const Default: StoryObj<typeof meta> = {}
