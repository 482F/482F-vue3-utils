import { describe, expect, test } from 'vitest'
import { effectScope, ref } from 'vue'
import type { Ref } from 'vue'
import { useAsyncComputed } from './use-async-computed.ts'

/** 外から解決できる Promise と、その計算に渡された signal */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** 解決した Promise の then が走り終わるまで待つ */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('useAsyncComputed', () => {
  test('計算中は pending で、解決すると value に入る', async () => {
    const scope = effectScope()
    const d = deferred<number>()
    const result = scope.run(() => useAsyncComputed(() => d.promise))!
    expect(result.pending.value).toBe(true)
    expect(result.value.value).toBeUndefined()
    d.resolve(1)
    await flush()
    expect(result.pending.value).toBe(false)
    expect(result.value.value).toBe(1)
    scope.stop()
  })

  test('最初の await より前に読んだ値の変化で計算し直す', async () => {
    const scope = effectScope()
    const source = ref(1)
    const result = scope.run(() =>
      useAsyncComputed(async () => {
        const n = source.value
        await flush()
        return n * 2
      })
    )!
    await flush()
    await flush()
    expect(result.value.value).toBe(2)
    source.value = 5
    expect(result.pending.value).toBe(true)
    expect(result.value.value).toBe(2)
    await flush()
    await flush()
    expect(result.value.value).toBe(10)
    expect(result.pending.value).toBe(false)
    scope.stop()
  })

  test('依存が変わると前の計算の signal を abort し、後から解決しても結果を捨てる', async () => {
    const scope = effectScope()
    const source = ref(0)
    const runs: {
      d: ReturnType<typeof deferred<string>>
      signal: AbortSignal
    }[] = []
    const result = scope.run(() =>
      useAsyncComputed((signal) => {
        void source.value
        const d = deferred<string>()
        runs.push({ d, signal })
        return d.promise
      })
    )!
    source.value = 1
    expect(runs.map((r) => r.signal.aborted)).toEqual([true, false])
    runs[1]!.d.resolve('new')
    await flush()
    runs[0]!.d.resolve('old')
    await flush()
    expect(result.value.value).toBe('new')
    scope.stop()
  })

  test('失敗すると error に入り、計算し直すと undefined に戻る', async () => {
    const scope = effectScope()
    const fail = ref(true)
    const result = scope.run(() =>
      useAsyncComputed(async () => {
        if (fail.value) throw new Error('だめ')
        return 'ok'
      })
    )!
    await flush()
    expect(result.error.value).toEqual(new Error('だめ'))
    expect(result.pending.value).toBe(false)
    fail.value = false
    expect(result.error.value).toBeUndefined()
    await flush()
    expect(result.value.value).toBe('ok')
    scope.stop()
  })

  test('getter が同期で throw しても error に入る', async () => {
    const scope = effectScope()
    const result = scope.run(() =>
      useAsyncComputed((): Promise<number> => {
        throw new Error('同期')
      })
    )!
    await flush()
    expect(result.error.value).toEqual(new Error('同期'))
    scope.stop()
  })

  test('scope が終わると、計算中の signal を abort し、結果を受け取らない', async () => {
    const scope = effectScope()
    const d = deferred<number>()
    let signal: AbortSignal | undefined
    const result = scope.run(() =>
      useAsyncComputed((s) => {
        signal = s
        return d.promise
      })
    )!
    scope.stop()
    expect(signal?.aborted).toBe(true)
    d.resolve(1)
    await flush()
    expect(result.value.value).toBeUndefined()
  })

  test('返す ref は読むだけで、value の型は getter の値の型か undefined', () => {
    const scope = effectScope()
    const result = scope.run(() => useAsyncComputed(async () => 1))!
    const typed: Readonly<Ref<number | undefined>> = result.value
    // @ts-expect-error -- 返す ref は読むだけ
    result.value.value = 2
    expect(typed).toBe(result.value)
    scope.stop()
  })
})
