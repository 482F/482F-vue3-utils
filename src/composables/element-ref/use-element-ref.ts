import { ref } from 'vue'
import type { Ref } from 'vue'

/**
 * テンプレートの関数の ref (`:ref="set"`) で受け取った要素を持つ ref と、その関数の組。
 * 受け取ったものが HTML の要素でなければ (外れたときの null や、コンポーネントのインスタンス) null にする
 */
export function useElementRef(): readonly [
  Readonly<Ref<HTMLElement | null>>,
  (el: unknown) => void,
] {
  const elRef = ref<HTMLElement | null>(null)
  return [
    elRef,
    (el: unknown) => {
      elRef.value = el instanceof HTMLElement ? el : null
    },
  ] as const
}
