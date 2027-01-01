import { describe, expect, test } from 'vitest'
import { render } from 'vitest-browser-vue'
import type { TextRange } from './split-by-ranges.ts'
import UiHighlightedText from './UiHighlightedText.vue'

describe('UiHighlightedText', () => {
  test('範囲の部分を mark で描き、文字列は元のまま', async () => {
    const screen = await render(UiHighlightedText, {
      props: {
        text: '会議の資料',
        ranges: [
          { start: 0, end: 2 },
          { start: 3, end: 5 },
        ],
      },
    })
    const marks = [...screen.container.querySelectorAll('mark')]
    expect(marks.map((mark) => mark.textContent)).toStrictEqual([
      '会議',
      '資料',
    ])
    expect(screen.container.textContent).toBe('会議の資料')
  })

  test('範囲が変われば描き直す', async () => {
    const screen = await render(UiHighlightedText, {
      props: { text: 'abc', ranges: [] as TextRange[] },
    })
    expect(screen.container.querySelectorAll('mark')).toHaveLength(0)
    await screen.rerender({ text: 'abc', ranges: [{ start: 1, end: 2 }] })
    expect(
      [...screen.container.querySelectorAll('mark')].map((m) => m.textContent)
    ).toStrictEqual(['b'])
  })
})
