import { onScopeDispose, readonly, shallowRef, watch } from 'vue'
import type { Ref, WatchSource } from 'vue'

/**
 * source の値を、最後に変わってから delayMs のあいだ変わらなかったときにだけ受け取る ref を返す。
 * 最初の値はすぐに入る。呼んだ effect scope (コンポーネントの setup など) が終わると、待っている値は捨てる
 */
export function useDebouncedRef<T>(
  source: WatchSource<T>,
  delayMs: number
): Readonly<Ref<T>> {
  const read = typeof source === 'function' ? source : () => source.value
  const debounced = shallowRef<T>(read())
  let timer: ReturnType<typeof setTimeout> | undefined
  const cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }
  watch(
    source,
    (value) => {
      cancel()
      timer = setTimeout(() => {
        timer = undefined
        debounced.value = value
      }, delayMs)
    },
    { flush: 'sync' }
  )
  onScopeDispose(cancel)
  return readonly(debounced) as Readonly<Ref<T>>
}
