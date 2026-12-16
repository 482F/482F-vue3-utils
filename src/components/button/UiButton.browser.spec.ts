import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h } from 'vue'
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

  test('type="submit" なら form を送り、既定の type では送らない', async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    await render({
      render: () =>
        h('form', { onSubmit }, [
          h(UiButton, null, () => '押すだけ'),
          h(UiButton, { type: 'submit' }, () => '送る'),
        ]),
    })
    await page.getByRole('button', { name: '押すだけ' }).click()
    expect(onSubmit).not.toHaveBeenCalled()
    await page.getByRole('button', { name: '送る' }).click()
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('class や aria-label は button 要素に付く', async () => {
    await render(UiButton, {
      attrs: { 'class': 'remove', 'aria-label': '外す' },
      slots: { default: '×' },
    })
    const button = page.getByRole('button', { name: '外す' })
    await expect.element(button).toHaveClass('remove')
  })
})
