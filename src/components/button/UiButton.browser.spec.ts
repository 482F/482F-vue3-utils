import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiButton from './UiButton.vue'

describe('UiButton', () => {
  test('押すと click を出す', async () => {
    const onClick = vi.fn()
    await render(UiButton, {
      props: { onClick },
      slots: { default: '保存する' },
    })
    await page.getByRole('button', { name: '保存する' }).click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('disabled のときは押せず、click を出さない', async () => {
    const onClick = vi.fn()
    await render(UiButton, {
      props: { onClick, disabled: true },
      slots: { default: '保存する' },
    })
    const button = page.getByRole('button', { name: '保存する' })
    await expect.element(button).toBeDisabled()
    await button.click({ force: true })
    expect(onClick).not.toHaveBeenCalled()
  })
})
