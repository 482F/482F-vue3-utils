import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, ref } from 'vue'
import { useResizableWidth } from './use-resizable-width.ts'

/** 確認画面用: 右の辺を掴んで幅を変えられる横の欄。今の幅を中に出す */
const Demo = defineComponent({
  setup() {
    const el = ref<HTMLElement | null>(null)
    const width = ref(240)
    useResizableWidth(el, {
      rightResize: true,
      onMove: (w) => (width.value = w),
      onEnd: (w) => (width.value = w),
    })
    return () =>
      h(
        'div',
        {
          ref: el,
          style:
            'width: 240px; height: 6em; padding: 0.5em; box-sizing: border-box; border-right: 4px solid #8a8f99; background: #f2f3f5',
        },
        `幅 ${width.value}px (右の辺を掴んで動かす)`
      )
  },
})

const meta = {
  title: 'composables/useResizableWidth',
  component: Demo,
} satisfies Meta<typeof Demo>
export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
