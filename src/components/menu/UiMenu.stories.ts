import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { expect, within } from 'storybook/test'
import UiButton from '../button/UiButton.vue'
import UiMenu from './UiMenu.vue'

const meta = {
  title: 'components/UiMenu',
  component: UiMenu,
  // 開いたメニューは起点の下に出るので、その分の高さのある枠の中に描く
  render: (args) => ({
    setup: () => () =>
      h('div', { style: 'width: 16em; height: 8em' }, [
        h(UiMenu, args, {
          activator: ({
            menuBaseEl,
            open,
          }: {
            menuBaseEl: (el: unknown) => void
            open: () => void
          }) =>
            h(UiButton, { ref: menuBaseEl, onClick: open }, () => '並べ替え'),
          menu: ({ close }: { close: () => void }) =>
            h('div', { style: 'display: flex; flex-direction: column' }, [
              h(
                UiButton,
                { variant: 'borderless', onClick: close },
                () => '新しい順'
              ),
              h(
                UiButton,
                { variant: 'borderless', onClick: close },
                () => '古い順'
              ),
            ]),
        }),
      ]),
  }),
} satisfies Meta<typeof UiMenu>
export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {}
export const Opened: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '並べ替え' }))
    // メニューは body の下に置かれる
    await expect(
      within(document.body).getByRole('button', { name: '新しい順' })
    ).toBeVisible()
  },
}
