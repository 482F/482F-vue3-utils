<script setup lang="ts">
/**
 * 起点の要素 (activator) の下に開くメニュー。popover (auto) で手前に出し、外を押すか Esc で閉じる。
 * activator の slot の menuBaseEl を起点の要素 (かコンポーネント) の ref に渡すと、メニューはその要素の下 (入らなければ上) に出る。
 * 開け閉めは slot の open・close か、ref から呼ぶ open・close で行い、変わるたびに toggle を出す
 */
import { computed, ref, watch } from 'vue'
import type { StyleValue } from 'vue'
import { useElementRef } from '../../composables/element-ref/use-element-ref.ts'

const props = defineProps<{
  /** メニューを置く場所 (Teleport の to)。関数なら起点の要素から決める。無ければ body */
  menuAttachTarget?:
    | string
    | HTMLElement
    | ((el: HTMLElement | null) => HTMLElement | undefined | null)
  popoverStyles?: StyleValue
}>()
const emit = defineEmits<{ toggle: [isOpen: boolean] }>()
defineSlots<{
  activator(props: {
    menuBaseEl: (el: unknown) => void
    open: () => void
    close: () => void
  }): unknown
  menu(props: { open: () => void; close: () => void }): unknown
}>()

const [popoverEl, setPopoverEl] = useElementRef()
const [activatorEl, setElement] = useElementRef()
// 起点はコンポーネント (UiButton など) でもよい。そのときは、その根の要素を起点にする
function setActivatorEl(el: unknown) {
  setElement(el !== null && typeof el === 'object' && '$el' in el ? el.$el : el)
}

const attachTarget = computed(() => {
  const target = props.menuAttachTarget
  if (typeof target === 'function') return target(activatorEl.value) ?? 'body'
  return target ?? 'body'
})

const localIsOpen = ref(false)
const isOpen = computed({
  get: () => localIsOpen.value,
  set: (v) => {
    if (localIsOpen.value === v) return
    localIsOpen.value = v
    emit('toggle', v)
  },
})

// 外を押す・Esc など、popover が自分で閉じたときも、開いているかを合わせる
watch(popoverEl, (el, _, onCleanup) => {
  if (el === null) return
  const onToggle = (e: Event) => {
    if (!(e instanceof ToggleEvent)) return
    isOpen.value = e.newState === 'open'
  }
  el.addEventListener('toggle', onToggle)
  onCleanup(() => el.removeEventListener('toggle', onToggle))
})

watch(isOpen, (open) => {
  // source は開いたメニューの位置の起点になる (anchor)。TypeScript の DOM の型は、まだ引数に options を受け取らない
  ;(
    popoverEl.value as
      | (HTMLElement & {
          togglePopover(options: {
            force: boolean
            source?: HTMLElement
          }): boolean
        })
      | null
  )?.togglePopover({ force: open, source: activatorEl.value ?? undefined })
})

function open() {
  isOpen.value = true
}
function close() {
  isOpen.value = false
}
defineExpose({ open, close })
</script>

<template>
  <!-- defer: 起点の要素が ref に入ってから置き場所を決める (先に body に置いてから移すと、開いたメニューが閉じる) -->
  <Teleport defer :to="attachTarget">
    <div
      :ref="setPopoverEl"
      :style="popoverStyles ?? {}"
      class="ui-menu__popover"
      popover="auto"
    >
      <div class="ui-menu__content">
        <slot name="menu" :open="open" :close="close" />
      </div>
    </div>
  </Teleport>
  <slot
    name="activator"
    :menu-base-el="setActivatorEl"
    :open="open"
    :close="close"
  />
</template>

<style scoped>
.ui-menu__popover {
  position-area: bottom span-right;
  position-try-fallbacks: flip-block;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 4px;
  box-shadow: 0 3px 6px 2px rgba(0, 0, 0, 0.3);
  overflow-x: hidden;
  overflow-y: auto;
}
.ui-menu__content {
  padding: 4px 8px;
}
</style>
