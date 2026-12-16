import { computed, shallowRef, watchEffect } from 'vue'
import type { Ref } from 'vue'

export type AsyncComputed<T> = {
  /** 最後に解決した値。まだ 1 度も解決していなければ undefined */
  value: Readonly<Ref<T | undefined>>
  /** 今の依存での計算が終わっていなければ true */
  pending: Readonly<Ref<boolean>>
  /** 今の依存での計算が失敗したときの理由。計算を始め直すと undefined に戻る */
  error: Readonly<Ref<unknown>>
}

/**
 * Promise を返す getter から、computed のように依存に追従する値を作る。
 *
 * - 依存として追うのは、getter の最初の await より前に読んだ reactive な値だけ (watchEffect と同じ)
 * - 依存が変わると、前の計算の signal を abort し、その結果は捨てる (最後に始めた計算の結果だけが入る)。
 *   新しい計算が終わるまで、value は前の値のまま
 * - 呼んだ effect scope (コンポーネントの setup など) が終わると、計算中の signal を abort する
 */
export function useAsyncComputed<T>(
  getter: (signal: AbortSignal) => Promise<T>
): AsyncComputed<T> {
  const value = shallowRef<T>()
  const pending = shallowRef(true)
  const error = shallowRef<unknown>()

  watchEffect(
    (onCleanup) => {
      const controller = new AbortController()
      onCleanup(() => controller.abort())
      pending.value = true
      error.value = undefined
      // getter が同期で throw しても、失敗として受け取る (reactive な値は、この同期の呼び出しの中で読まれて依存になる)
      new Promise<T>((resolve) => resolve(getter(controller.signal))).then(
        (result) => {
          if (controller.signal.aborted) return
          value.value = result
          pending.value = false
        },
        (reason: unknown) => {
          if (controller.signal.aborted) return
          error.value = reason
          pending.value = false
        }
      )
    },
    { flush: 'sync' }
  )

  return {
    value: computed(() => value.value),
    pending: computed(() => pending.value),
    error: computed(() => error.value),
  }
}
