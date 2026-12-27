import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiTabBar from './UiTabBar.vue'

const tabs = [
  { id: 'a', label: '一覧' },
  { id: 'b', label: '読書メモ', closeLabel: '読書メモ を閉じる' },
  { id: 'c', label: '買い物', closeLabel: '買い物 を閉じる' },
]

describe('UiTabBar', () => {
  test('選んでいるタブだけが aria-selected', async () => {
    await render(UiTabBar, { props: { tabs, modelValue: 'b' } })
    await expect
      .element(page.getByRole('tab', { name: '読書メモ' }))
      .toHaveAttribute('aria-selected', 'true')
    await expect
      .element(page.getByRole('tab', { name: '一覧' }))
      .toHaveAttribute('aria-selected', 'false')
  })

  test('タブを押すと update:modelValue を出す', async () => {
    const onUpdate = vi.fn()
    await render(UiTabBar, {
      props: { tabs, 'modelValue': 'a', 'onUpdate:modelValue': onUpdate },
    })
    await page.getByRole('tab', { name: '買い物' }).click()
    expect(onUpdate).toHaveBeenCalledWith('c')
  })

  test('closeLabel のあるタブだけに閉じるボタンを出し、押すと close を出す', async () => {
    const onClose = vi.fn()
    const screen = await render(UiTabBar, {
      props: { tabs, modelValue: 'a', onClose },
    })
    expect(
      screen.container.querySelectorAll('.ui-tab-bar__close')
    ).toHaveLength(2)
    await page.getByRole('button', { name: '買い物 を閉じる' }).click()
    expect(onClose).toHaveBeenCalledWith('c')
  })

  test('addLabel があれば足すボタンを出し、押すと add を出す', async () => {
    const onAdd = vi.fn()
    await render(UiTabBar, {
      props: { tabs, modelValue: 'a', addLabel: 'タブを足す', onAdd },
    })
    await page.getByRole('button', { name: 'タブを足す' }).click()
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  test('addLabel が無ければ足すボタンを出さない', async () => {
    const screen = await render(UiTabBar, { props: { tabs, modelValue: 'a' } })
    expect(screen.container.querySelector('.ui-tab-bar__add')).toBeNull()
  })

  test('左右の矢印キーで隣を選び、端では反対の端に回る', async () => {
    const onUpdate = vi.fn()
    const screen = await render(UiTabBar, {
      props: { tabs, 'modelValue': 'a', 'onUpdate:modelValue': onUpdate },
    })
    await page.getByRole('tab', { name: '一覧' }).click()
    await userEvent.keyboard('{ArrowLeft}')
    expect(onUpdate).toHaveBeenLastCalledWith('c')
    await screen.rerender({ modelValue: 'c' })
    await userEvent.keyboard('{ArrowRight}')
    expect(onUpdate).toHaveBeenLastCalledWith('a')
  })
})
