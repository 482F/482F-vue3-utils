import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { expect, waitFor } from 'storybook/test'
import UiAutoTooltip from './UiAutoTooltip.vue'

const long =
  '読みかけの本の感想と、次に読む本の候補をまとめておく。図書館の返却日は来週の金曜日。'

const meta = {
  title: 'components/UiAutoTooltip',
  component: UiAutoTooltip,
  args: { body: long },
  // 幅の決まった枠の中に描く (枠より長い文が … で切れる)。全文はポインタを載せると下に出るので、その分の高さもとる
  render: (args) => ({
    setup: () => () =>
      h('div', { style: 'width: 12em; height: 9em' }, [
        h(UiAutoTooltip, { body: args.body }),
      ]),
  }),
} satisfies Meta<typeof UiAutoTooltip>
export default meta

type Story = StoryObj<typeof meta>

export const Overflowing: Story = {}
export const Fits: Story = { args: { body: '読書メモ' } }
export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(
      canvas.getByText(long, { selector: '.ui-auto-tooltip__main' })
    )
    // 全文は、この story の中の見えない写し (visibility: hidden) の中に置かれ、自分だけ visible にして見せる。
    // toBeVisible は祖先の visibility も見て見えないと判断するので、ブラウザの checkVisibility で確かめる
    await waitFor(() =>
      expect(
        canvas
          .getByText(long, { selector: '.ui-auto-tooltip__tooltip' })
          .checkVisibility({ visibilityProperty: true })
      ).toBe(true)
    )
  },
}
