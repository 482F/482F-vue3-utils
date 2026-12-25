import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiConfirmDialog from './UiConfirmDialog.vue'

describe('UiConfirmDialog', () => {
  test('本文を描き、確かめるボタンで confirm、やめるボタンで cancel を出す', async () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    await render(UiConfirmDialog, {
      props: { confirmLabel: '消す', onConfirm, onCancel },
      slots: { default: '消すと戻せません' },
    })
    await expect.element(page.getByText('消すと戻せません')).toBeVisible()
    await page.getByRole('button', { name: '消す' }).click()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await page.getByRole('button', { name: 'やめる' }).click()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('busy のときは、どちらのボタンも押せない', async () => {
    const onConfirm = vi.fn()
    await render(UiConfirmDialog, {
      props: {
        confirmLabel: '消す',
        cancelLabel: '戻る',
        busy: true,
        onConfirm,
      },
    })
    await expect
      .element(page.getByRole('button', { name: '消す' }))
      .toBeDisabled()
    await expect
      .element(page.getByRole('button', { name: '戻る' }))
      .toBeDisabled()
  })

  test('使う側の属性は dialog 要素に付く', async () => {
    await render(UiConfirmDialog, {
      props: { confirmLabel: '消す' },
      attrs: { 'aria-label': '確かめ', 'class': 'extra' },
    })
    const dialog = page.getByRole('dialog', { name: '確かめ' })
    await expect.element(dialog).toHaveClass('extra')
  })
})
