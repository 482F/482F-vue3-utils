/** 文字列の範囲 (UTF-16 の位置。`start` 以上 `end` 未満) */
export type TextRange = { readonly start: number; readonly end: number }

/** 文字列の区切り。`highlighted` は範囲の中か */
export type TextSegment = { text: string; highlighted: boolean }

/**
 * 文字列を、範囲の中と外の区切りに分ける。範囲は始まりの順で重ならないものとし、前の範囲と重なる範囲・文字列の外に出る部分・空の範囲は捨てる。
 * 区切りをつなぐと元の文字列になる
 */
export function splitByRanges(
  text: string,
  ranges: readonly TextRange[]
): TextSegment[] {
  const segments: TextSegment[] = []
  let position = 0
  for (const range of ranges) {
    const start = Math.max(range.start, position)
    const end = Math.min(range.end, text.length)
    if (end <= start || range.start < position) {
      continue
    }
    if (position < start) {
      segments.push({ text: text.slice(position, start), highlighted: false })
    }
    segments.push({ text: text.slice(start, end), highlighted: true })
    position = end
  }
  if (position < text.length || segments.length <= 0) {
    segments.push({ text: text.slice(position), highlighted: false })
  }
  return segments.filter(
    (segment) => segment.text !== '' || segments.length === 1
  )
}
