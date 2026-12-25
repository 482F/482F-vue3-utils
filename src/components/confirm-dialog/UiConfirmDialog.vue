<script setup lang="ts">
import UiButton from '../button/UiButton.vue'

/**
 * 取り消せない操作の前に確かめるダイアログ。本文 (default slot) と、確かめるボタンとやめるボタンを持つ。
 * 開いている間だけ描く (使う側が v-if で出し入れする)。モーダルにせず、`open` 属性で開く。
 * class や aria-label などの属性は dialog 要素に付く
 */
withDefaults(
  defineProps<{
    /** 確かめるボタンの文言 */
    confirmLabel: string
    /** やめるボタンの文言 */
    cancelLabel?: string
    /** 確かめた後の処理の間など、ボタンを押せない状態 */
    busy?: boolean
  }>(),
  { cancelLabel: 'やめる', busy: false }
)
const emit = defineEmits<{ confirm: []; cancel: [] }>()
defineSlots<{ default(): unknown }>()
</script>

<template>
  <dialog class="ui-confirm-dialog" open>
    <div class="ui-confirm-dialog__body"><slot /></div>
    <div class="ui-confirm-dialog__actions">
      <UiButton :disabled="busy" @click="emit('confirm')">
        {{ confirmLabel }}
      </UiButton>
      <UiButton variant="secondary" :disabled="busy" @click="emit('cancel')">
        {{ cancelLabel }}
      </UiButton>
    </div>
  </dialog>
</template>

<style scoped>
/* open 属性で開く (モーダルにしない) ダイアログは、後に並ぶ位置指定のある要素の下に隠れるので、手前に出す */
.ui-confirm-dialog {
  z-index: 1;
  max-width: 32em;
  border: 1px solid #c8d3ea;
  border-radius: 8px;
  padding: 1em;
}
.ui-confirm-dialog__actions {
  display: flex;
  gap: 0.5em;
  margin-top: 1em;
}
</style>
