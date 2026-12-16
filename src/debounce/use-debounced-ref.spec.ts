import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { effectScope, ref } from 'vue'
import type { Ref } from 'vue'
import { useDebouncedRef } from './use-debounced-ref.ts'

describe('useDebouncedRef', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('最初の値はすぐに入る', () => {
    const scope = effectScope()
    const source = ref('a')
    const debounced = scope.run(() => useDebouncedRef(source, 100))!
    expect(debounced.value).toBe('a')
    scope.stop()
  })

  test('最後に変わってから delayMs 経つまで、値は変わらない', () => {
    const scope = effectScope()
    const source = ref('a')
    const debounced = scope.run(() => useDebouncedRef(source, 100))!
    source.value = 'b'
    vi.advanceTimersByTime(60)
    source.value = 'c'
    vi.advanceTimersByTime(99)
    expect(debounced.value).toBe('a')
    vi.advanceTimersByTime(1)
    expect(debounced.value).toBe('c')
    scope.stop()
  })

  test('getter も受け取れる', () => {
    const scope = effectScope()
    const source = ref(1)
    const debounced = scope.run(() =>
      useDebouncedRef(() => source.value * 2, 10)
    )!
    source.value = 2
    vi.advanceTimersByTime(10)
    expect(debounced.value).toBe(4)
    scope.stop()
  })

  test('scope が終わると、待っている値は捨てる', () => {
    const scope = effectScope()
    const source = ref('a')
    const debounced = scope.run(() => useDebouncedRef(source, 100))!
    source.value = 'b'
    scope.stop()
    vi.advanceTimersByTime(100)
    expect(debounced.value).toBe('a')
    expect(vi.getTimerCount()).toBe(0)
  })

  test('返す ref は読むだけで、型は source の値の型', () => {
    const scope = effectScope()
    const debounced = scope.run(() => useDebouncedRef(ref(1), 10))!
    const typed: Readonly<Ref<number>> = debounced
    // @ts-expect-error -- 返す ref は読むだけ
    debounced.value = 2
    expect(typed.value).toBe(1)
    scope.stop()
  })
})
