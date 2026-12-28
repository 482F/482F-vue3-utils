import { describe, expect, test } from 'vitest'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useElementRef } from './use-element-ref.ts'

describe('useElementRef', () => {
  test('関数の ref に渡した要素を持ち、外れると null にする', async () => {
    const shown = ref(true)
    let held: ReturnType<typeof useElementRef>[0] | undefined
    await render({
      setup() {
        const [el, setEl] = useElementRef()
        held = el
        return () => (shown.value ? h('p', { ref: setEl }, '中身') : null)
      },
    })
    expect(held?.value).toBeInstanceOf(HTMLParagraphElement)
    shown.value = false
    await nextTick()
    expect(held?.value).toBeNull()
  })

  test('HTML の要素でないもの (コンポーネントのインスタンス) は null にする', async () => {
    const Child = defineComponent({ render: () => h('span', '子') })
    let held: ReturnType<typeof useElementRef>[0] | undefined
    await render({
      setup() {
        const [el, setEl] = useElementRef()
        held = el
        return () => h(Child, { ref: setEl })
      },
    })
    expect(held?.value).toBeNull()
  })
})
