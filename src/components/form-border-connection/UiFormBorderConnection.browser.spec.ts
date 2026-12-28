import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h } from 'vue'
import UiFormBorderConnection from './UiFormBorderConnection.vue'

const formDefs = [
  { key: 'a', legend: '一' },
  { key: 'b', legend: '二', error: { message: '違う' } },
  { key: 'c', legend: '三' },
] as const

async function renderConnection() {
  return render({
    setup: () => () =>
      h(
        UiFormBorderConnection,
        { formDefs: [...formDefs] },
        {
          a: () => h('input', { 'aria-label': 'a' }),
          b: () => h('input', { 'aria-label': 'b' }),
          c: () => h('input', { 'aria-label': 'c' }),
        }
      ),
  })
}

describe('UiFormBorderConnection', () => {
  test('formDefs の順に、key と同じ名前の slot を枠に入れて並べる', async () => {
    const screen = await renderConnection()
    const inputs = [...screen.container.querySelectorAll('input')]
    expect(inputs.map((i) => i.getAttribute('aria-label'))).toEqual([
      'a',
      'b',
      'c',
    ])
    await expect.element(page.getByText('違う')).toBeVisible()
  })

  test('隣り合う辺の角は丸めない (両端の外側の角だけ丸める)', async () => {
    const screen = await renderConnection()
    const radii = [
      ...screen.container.querySelectorAll<HTMLElement>(
        '.ui-form-border__frame'
      ),
    ].map((frame) => getComputedStyle(frame).borderRadius)
    expect(radii).toEqual(['4px 0px 0px 4px', '0px', '0px 4px 4px 0px'])
  })

  test('重なった辺は、エラーの枠が手前、focus のある枠はさらに手前', async () => {
    const screen = await renderConnection()
    const items = [
      ...screen.container.querySelectorAll<HTMLElement>(
        '.ui-form-border-connection__item'
      ),
    ]
    expect(items.map((item) => getComputedStyle(item).zIndex)).toEqual([
      '0',
      '2',
      '0',
    ])
    page.getByLabelText('c').element().focus()
    expect(getComputedStyle(items[2]!).zIndex).toBe('4')
  })
})
