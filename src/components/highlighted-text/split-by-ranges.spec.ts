import { describe, expect, test } from 'vitest'
import { splitByRanges } from './split-by-ranges.ts'

describe('splitByRanges', () => {
  test('範囲の中と外に分け、つなぐと元に戻る', () => {
    const text = '会議の資料と議事録'
    const segments = splitByRanges(text, [
      { start: 0, end: 2 },
      { start: 3, end: 5 },
    ])
    expect(segments).toStrictEqual([
      { text: '会議', highlighted: true },
      { text: 'の', highlighted: false },
      { text: '資料', highlighted: true },
      { text: 'と議事録', highlighted: false },
    ])
    expect(segments.map((s) => s.text).join('')).toBe(text)
  })

  test('範囲が無ければ全体を 1 つの外の区切りにする', () => {
    expect(splitByRanges('abc', [])).toStrictEqual([
      { text: 'abc', highlighted: false },
    ])
    expect(splitByRanges('', [])).toStrictEqual([
      { text: '', highlighted: false },
    ])
  })

  test('重なる範囲・外に出る部分・空の範囲は捨てる', () => {
    expect(
      splitByRanges('abcdef', [
        { start: 1, end: 3 },
        { start: 2, end: 4 },
        { start: 4, end: 4 },
        { start: 5, end: 99 },
      ])
    ).toStrictEqual([
      { text: 'a', highlighted: false },
      { text: 'bc', highlighted: true },
      { text: 'de', highlighted: false },
      { text: 'f', highlighted: true },
    ])
  })
})
