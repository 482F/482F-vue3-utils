import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h, provide, ref } from 'vue'
import UiButton, { UI_BUTTON_GROUP_KEY } from './UiButton.vue'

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

  test('まとめる側が provide すると、押された button 要素を受け取る', async () => {
    const onButtonClick = vi.fn()
    await render({
      setup() {
        provide(UI_BUTTON_GROUP_KEY, { onButtonClick })
        return () => h(UiButton, null, () => '左')
      },
    })
    const button = page.getByRole('button', { name: '左' })
    await button.click()
    expect(onButtonClick).toHaveBeenCalledWith(button.element())
  })

  test('height・width などは、数なら px、文字列ならそのまま大きさにする', async () => {
    await render(UiButton, {
      props: { height: 40, width: '10em' },
      slots: { default: '保存する' },
      attrs: { style: 'font-size: 10px' },
    })
    const rect = page
      .getByRole('button', { name: '保存する' })
      .element()
      .getBoundingClientRect()
    expect(rect.height).toBe(40)
    expect(rect.width).toBe(100)
  })

  test('size は height より勝ち、icon と組むと正方形にする', async () => {
    await render(UiButton, {
      props: { size: 'S', icon: true, height: 50 },
      attrs: { 'aria-label': '栞' },
      slots: { default: '' },
    })
    const rect = page
      .getByRole('button', { name: '栞' })
      .element()
      .getBoundingClientRect()
    expect([rect.width, rect.height]).toEqual([28, 28])
  })

  test('variant の borderless と、枠を消す borderless は別のもの', async () => {
    await render({
      render: () => [
        h(UiButton, { variant: 'borderless' }, () => '種類'),
        h(UiButton, { borderless: true, tile: false }, () => '枠なし'),
      ],
    })
    const kind = getComputedStyle(
      page.getByRole('button', { name: '種類' }).element()
    )
    expect(kind.borderTopStyle).toBe('solid')
    expect(kind.borderTopColor).toBe('rgba(0, 0, 0, 0)')
    const plain = getComputedStyle(
      page.getByRole('button', { name: '枠なし' }).element()
    )
    expect(plain.borderTopStyle).toBe('none')
    expect(plain.borderTopLeftRadius).toBe('0px')
    expect(plain.backgroundColor).toBe('rgb(59, 111, 212)')
  })

  test('ref の focus で button に focus を移す', async () => {
    const button = ref<InstanceType<typeof UiButton> | null>(null)
    await render({
      setup: () => () => h(UiButton, { ref: button }, () => '保存する'),
    })
    button.value?.focus()
    await expect
      .element(page.getByRole('button', { name: '保存する' }))
      .toHaveFocus()
  })
})
