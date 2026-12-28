import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import UiTabBar from './UiTabBar.vue'

const meta = {
  title: 'components/UiTabBar',
  component: UiTabBar,
  args: {
    tabs: [
      { id: 'a', label: '一覧' },
      { id: 'b', label: '読書メモ', closeLabel: '読書メモ を閉じる' },
      { id: 'c', label: '買い物', closeLabel: '買い物 を閉じる' },
    ],
    modelValue: 'b',
  },
} satisfies Meta<typeof UiTabBar>
export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const WithAdd: Story = { args: { addLabel: 'タブを足す' } }
export const LongLabels: Story = {
  args: {
    tabs: [
      {
        id: 'a',
        label: 'とても長い名前のタブがどこで切られるかを見るためのタブ',
        closeLabel: '閉じる',
      },
      { id: 'b', label: '短い', closeLabel: '閉じる' },
    ],
    modelValue: 'a',
    addLabel: 'タブを足す',
  },
  decorators: [
    (story) => ({
      setup: () => () => h('div', { style: { width: '20em' } }, [h(story())]),
    }),
  ],
}
/** 選ぶ・閉じる・足すを試せる (選んだタブを v-model で持つ) */
export const Interactive: Story = {
  render: () => ({
    setup() {
      let next = 3
      const tabs = ref([
        { id: 't1', label: 'タブ 1', closeLabel: 'タブ 1 を閉じる' },
        { id: 't2', label: 'タブ 2', closeLabel: 'タブ 2 を閉じる' },
      ])
      const selected = ref('t1')
      return () =>
        h(UiTabBar, {
          'tabs': tabs.value,
          'modelValue': selected.value,
          'addLabel': 'タブを足す',
          'onUpdate:modelValue': (id: string) => (selected.value = id),
          'onAdd': () => {
            const id = `t${next}`
            tabs.value = [
              ...tabs.value,
              {
                id,
                label: `タブ ${next}`,
                closeLabel: `タブ ${next} を閉じる`,
              },
            ]
            next += 1
            selected.value = id
          },
          'onClose': (id: string) => {
            tabs.value = tabs.value.filter((tab) => tab.id !== id)
            if (selected.value === id) {
              selected.value = tabs.value[0]?.id ?? ''
            }
          },
        })
    },
  }),
}
