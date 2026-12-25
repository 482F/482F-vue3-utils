import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiConfirmDialog from './UiConfirmDialog.vue'

const meta = {
  title: 'components/UiConfirmDialog',
  component: UiConfirmDialog,
  args: {
    confirmLabel: '作り直す',
    default: '作り直すと、保存した設定は元に戻せません。',
  },
  // ダイアログは位置を指定して手前に出るので、大きさのある枠の中に描く (枠が無いと、描いた範囲が空になる)
  render: (args) => ({
    setup: () => () =>
      h('div', { style: 'position: relative; width: 30em; height: 9em' }, [
        h(UiConfirmDialog, args, { default: () => args.default }),
      ]),
  }),
} satisfies Meta<typeof UiConfirmDialog>
export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Busy: Story = { args: { busy: true } }
