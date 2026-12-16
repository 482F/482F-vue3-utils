import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiChip from './UiChip.vue'

describe('UiChip', () => {
  test('removeLabel が無ければ外すボタンを出さない', async () => {
    const screen = await render(UiChip, { slots: { default: '#読書' } })
    await expect.element(page.getByText('#読書')).toBeInTheDocument()
    expect(screen.container.querySelector('button')).toBeNull()
  })

  test('外すボタンを押すと remove を出す', async () => {
    const onRemove = vi.fn()
    await render(UiChip, {
      props: { removeLabel: '#読書 を外す', onRemove },
      slots: { default: '#読書' },
    })
    await page.getByRole('button', { name: '#読書 を外す' }).click()
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  test('disabled なら外すボタンを押せない', async () => {
    const onRemove = vi.fn()
    await render(UiChip, {
      props: { removeLabel: '#読書 を外す', disabled: true, onRemove },
      slots: { default: '#読書' },
    })
    const button = page.getByRole('button', { name: '#読書 を外す' })
    await expect.element(button).toBeDisabled()
    await button.click({ force: true })
    expect(onRemove).not.toHaveBeenCalled()
  })
})
