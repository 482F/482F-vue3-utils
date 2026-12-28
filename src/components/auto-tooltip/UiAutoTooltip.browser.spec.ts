import { describe, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h } from 'vue'
import UiAutoTooltip from './UiAutoTooltip.vue'

function renderIn(width: string, body: string) {
  return render({
    setup: () => () =>
      h('div', { style: `width: ${width}` }, [h(UiAutoTooltip, { body })]),
  })
}

const long = 'とても長い文。'.repeat(10)

describe('UiAutoTooltip', () => {
  test('収まらない文は … で切り、ポインタを載せると全文を出し、離すと消す', async () => {
    const screen = await renderIn('8em', long)
    const main = screen.container.querySelector('.ui-auto-tooltip__main')!
    expect(main.scrollWidth).toBeGreaterThan(main.clientWidth)
    expect(getComputedStyle(main).textOverflow).toBe('ellipsis')
    const tooltip = page.elementLocator(
      document.querySelector('.ui-auto-tooltip__tooltip')!
    )
    await expect.element(tooltip).not.toBeVisible()
    await userEvent.hover(page.elementLocator(main))
    await expect.element(tooltip).toBeVisible()
    await expect.element(tooltip).toHaveTextContent(long)
    await userEvent.unhover(page.elementLocator(main))
    await expect.element(tooltip).not.toBeVisible()
  })

  test('収まる文では、ポインタを載せても全文を出さない', async () => {
    const screen = await renderIn('20em', '短い')
    await userEvent.hover(
      page.elementLocator(
        screen.container.querySelector('.ui-auto-tooltip__main')!
      )
    )
    const tooltip = document.querySelector('.ui-auto-tooltip__tooltip')!
    // 開いた (popover は open) が、収まっているので描かない
    await expect
      .poll(() =>
        screen.container
          .querySelector('.ui-menu__popover')
          ?.matches(':popover-open')
      )
      .toBe(true)
    await expect.element(page.elementLocator(tooltip)).not.toBeVisible()
  })

  test('tooltip の slot で出す中身を変えられる', async () => {
    const screen = await render({
      setup: () => () =>
        h('div', { style: 'width: 8em' }, [
          h(
            UiAutoTooltip,
            { body: long },
            { tooltip: () => h('p', { class: 'custom' }, '別の中身') }
          ),
        ]),
    })
    await userEvent.hover(
      page.elementLocator(
        screen.container.querySelector('.ui-auto-tooltip__main')!
      )
    )
    await expect.element(page.getByText('別の中身')).toBeVisible()
  })
})
