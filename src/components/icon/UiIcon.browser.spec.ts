import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiIcon from './UiIcon.vue'

const path = 'M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z'

describe('UiIcon', () => {
  test('label を渡すと、その名前の画像として読み上げる', async () => {
    await render(UiIcon, { props: { path, label: '栞' } })
    await expect.element(page.getByRole('img', { name: '栞' })).toBeVisible()
  })

  test('label が無ければ読み上げから外す', async () => {
    const screen = await render(UiIcon, { props: { path } })
    const svg = screen.container.querySelector('svg')
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
    expect(svg?.getAttribute('role')).toBeNull()
  })

  test('path を文字の色で塗り、size の大きさにする', async () => {
    const screen = await render(UiIcon, {
      props: {
        path,
        size: '40px',
        class: 'mark',
        style: 'color: rgb(255, 0, 0)',
      },
    })
    const svg = screen.container.querySelector('svg.mark')
    expect(svg?.getBoundingClientRect().width).toBe(40)
    const drawn = svg?.querySelector('path')
    expect(drawn?.getAttribute('d')).toBe(path)
    expect(getComputedStyle(drawn!).fill).toBe('rgb(255, 0, 0)')
  })

  test('size に名前を渡すと、その名前の大きさ (px) にする', async () => {
    const screen = await render(UiIcon, { props: { path, size: 'XXL' } })
    const svg = screen.container.querySelector('svg')
    expect(svg?.getBoundingClientRect().width).toBe(36)
    expect(svg?.getBoundingClientRect().height).toBe(36)
  })

  test('size の型は、名前の候補とほかの文字列を受け取る', () => {
    // 型だけを確かめる (描かない)
    const sizes: InstanceType<typeof UiIcon>['$props']['size'][] = ['S', '2em']
    expect(sizes).toHaveLength(2)
    expect(() =>
      render(UiIcon, {
        props: {
          path,
          // @ts-expect-error -- 大きさは文字列で、数は受け取らない
          size: 20,
        },
      })
    ).toBeDefined()
  })
})
