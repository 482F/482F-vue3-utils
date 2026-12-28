import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import UiMenu from './UiMenu.vue'

type ActivatorProps = {
  menuBaseEl: (el: unknown) => void
  open: () => void
  close: () => void
}

function renderMenu(props: Record<string, unknown> = {}) {
  const menu = ref<InstanceType<typeof UiMenu> | null>(null)
  const screen = render({
    setup: () => () =>
      h(
        UiMenu,
        { ref: menu, ...props },
        {
          activator: ({ menuBaseEl, open }: ActivatorProps) =>
            h('button', { ref: menuBaseEl, onClick: open }, '開く'),
          menu: ({ close }: { close: () => void }) =>
            h('button', { onClick: close }, '項目'),
        }
      ),
  })
  return { screen, menu }
}

/** 開いているか (閉じた popover の中身は、役割で探せない) */
function isOpen(): boolean | undefined {
  return document.querySelector('.ui-menu__popover')?.matches(':popover-open')
}

describe('UiMenu', () => {
  test('初めは閉じていて、slot の open で開き、close で閉じる', async () => {
    const onToggle = vi.fn()
    await renderMenu({ onToggle }).screen
    expect(isOpen()).toBe(false)
    await page.getByRole('button', { name: '開く' }).click()
    const item = page.getByRole('button', { name: '項目' })
    await expect.element(item).toBeVisible()
    expect(onToggle).toHaveBeenLastCalledWith(true)
    await item.click()
    await expect.poll(isOpen).toBe(false)
    expect(onToggle).toHaveBeenLastCalledWith(false)
    expect(onToggle).toHaveBeenCalledTimes(2)
  })

  test('Esc で閉じても toggle で閉じたことを出す', async () => {
    const onToggle = vi.fn()
    await renderMenu({ onToggle }).screen
    await page.getByRole('button', { name: '開く' }).click()
    await expect
      .element(page.getByRole('button', { name: '項目' }))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(isOpen).toBe(false)
    expect(onToggle).toHaveBeenLastCalledWith(false)
  })

  test('ref の open・close で開け閉めできる', async () => {
    const { screen, menu } = renderMenu()
    await screen
    menu.value?.open()
    await expect
      .element(page.getByRole('button', { name: '項目' }))
      .toBeVisible()
    menu.value?.close()
    await expect.poll(isOpen).toBe(false)
  })

  test('開いたメニューは起点の要素の下に出る', async () => {
    await renderMenu().screen
    const activator = page.getByRole('button', { name: '開く' })
    await activator.click()
    const item = page.getByRole('button', { name: '項目' })
    await expect.element(item).toBeVisible()
    const a = activator.element().getBoundingClientRect()
    const m = item.element().getBoundingClientRect()
    expect(m.top).toBeGreaterThanOrEqual(a.bottom)
    expect(m.left).toBeGreaterThanOrEqual(a.left - 1)
  })

  test('menuAttachTarget の関数は起点の要素を受け取り、返した要素の中にメニューを置く', async () => {
    const place = document.createElement('div')
    place.className = 'place'
    document.body.append(place)
    const attach = vi.fn(() => place)
    await renderMenu({ menuAttachTarget: attach }).screen
    await expect
      .poll(() => (attach.mock.lastCall as unknown[] | undefined)?.[0])
      .toBe(page.getByRole('button', { name: '開く' }).element())
    expect(place.querySelector('.ui-menu__popover')).not.toBeNull()
    place.remove()
  })
})
