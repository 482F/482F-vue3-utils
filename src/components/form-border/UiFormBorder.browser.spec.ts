import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h } from 'vue'
import UiFormBorder from './UiFormBorder.vue'

function renderBorder(props: Record<string, unknown>) {
  return render(UiFormBorder, {
    props,
    slots: { default: () => h('input', { 'aria-label': '名前' }) },
  })
}

function frameOf(container: HTMLElement): HTMLElement {
  return container.querySelector('.ui-form-border__frame')!
}

describe('UiFormBorder', () => {
  test('中身を枠で囲み、error の message を枠の下に出す', async () => {
    const screen = await renderBorder({ error: { message: '入れてください' } })
    await expect.element(page.getByLabelText('名前')).toBeVisible()
    expect(
      frameOf(screen.container).contains(page.getByLabelText('名前').element())
    ).toBe(true)
    await expect.element(page.getByText('入れてください')).toBeVisible()
    expect(
      getComputedStyle(frameOf(screen.container), '::after').borderTopColor
    ).toBe('rgb(198, 40, 40)')
  })

  test('legend を枠の上の辺に載せる (CSS の content。引用符も逃がす)', async () => {
    const screen = await renderBorder({ legend: '"名前"' })
    expect(
      getComputedStyle(frameOf(screen.container), '::before').content
    ).toBe('"\\"名前\\""')
  })

  test('connection の辺に接する角は丸めない', async () => {
    const screen = await renderBorder({ connection: ['right'] })
    const style = getComputedStyle(frameOf(screen.container))
    expect(style.borderTopLeftRadius).toBe('4px')
    expect(style.borderTopRightRadius).toBe('0px')
    expect(style.borderBottomRightRadius).toBe('0px')
    expect(style.borderBottomLeftRadius).toBe('4px')
  })

  test('中に focus があると枠の線を太くする', async () => {
    const screen = await renderBorder({})
    const frame = frameOf(screen.container)
    expect(getComputedStyle(frame, '::after').borderTopWidth).toBe('1px')
    page.getByLabelText('名前').element().focus()
    expect(getComputedStyle(frame, '::after').borderTopWidth).toBe('2px')
  })

  test('borderless なら枠を描かず中身だけを出す', async () => {
    const screen = await renderBorder({ borderless: true, legend: '名前' })
    await expect.element(page.getByLabelText('名前')).toBeVisible()
    expect(screen.container.querySelector('.ui-form-border')).toBeNull()
  })
})
