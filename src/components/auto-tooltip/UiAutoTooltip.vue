<script setup lang="ts">
/**
 * 1 行に収まらない文を … で切って出し、ポインタを載せたときだけ全文を手前に出す (収まっているときは出さない)。
 * 文は body で渡すか、body の slot に書く (全文にも同じものを出す)。全文の代わりに出す中身を変えるときは tooltip の slot に書く
 */
import { ref } from 'vue'
import UiMenu from '../menu/UiMenu.vue'

defineProps<{ body?: string }>()
defineSlots<{ body?(): unknown; tooltip?(): unknown }>()

const menu = ref<InstanceType<typeof UiMenu> | null>(null)

// 全文を出す場所は、見えない写し (ghost)。写しが横にあふれる (scroll-state で scrollable: right) ときだけ、中の全文を見せる
function ghostOf(el: HTMLElement | null): HTMLElement | null {
  return (
    el?.parentElement?.querySelector(':scope > .ui-auto-tooltip__ghost') ?? null
  )
}
</script>

<template>
  <div
    class="ui-auto-tooltip"
    @mouseenter="menu?.open()"
    @mouseleave="menu?.close()"
  >
    <UiMenu ref="menu" :menu-attach-target="ghostOf">
      <template #activator="{ menuBaseEl }">
        <div :ref="menuBaseEl" class="ui-auto-tooltip__main">
          <slot name="body">{{ body }}</slot>
        </div>
      </template>
      <template #menu>
        <slot name="tooltip">
          <div class="ui-auto-tooltip__tooltip">
            <slot name="body">{{ body }}</slot>
          </div>
        </slot>
      </template>
    </UiMenu>
    <div class="ui-auto-tooltip__ghost">
      <slot name="body">{{ body }}</slot>
    </div>
  </div>
</template>

<style scoped>
.ui-auto-tooltip {
  display: block;
  overflow: hidden;
}
.ui-auto-tooltip > .ui-auto-tooltip__main,
.ui-auto-tooltip > .ui-auto-tooltip__ghost {
  width: 100%;
  display: block;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-auto-tooltip > .ui-auto-tooltip__main {
  overflow: hidden;
}
.ui-auto-tooltip > .ui-auto-tooltip__ghost {
  overflow: auto;
  scrollbar-width: none;
  visibility: hidden;
  height: 0;
  container: ui-auto-tooltip / inline-size scroll-state;
}
.ui-auto-tooltip__ghost::-webkit-scrollbar {
  display: none;
}
.ui-auto-tooltip__ghost :deep([popover]) {
  visibility: visible;
}
.ui-auto-tooltip__tooltip {
  line-break: anywhere;
  white-space: pre-wrap;
  max-width: 40vw;
  max-height: 40vh;
  overflow-y: auto;
}
@container ui-auto-tooltip not scroll-state(scrollable: right) {
  .ui-auto-tooltip__ghost :deep([popover]) {
    display: none;
  }
}
</style>
