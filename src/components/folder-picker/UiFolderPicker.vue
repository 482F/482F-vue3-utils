<script setup lang="ts">
import { useTemplateRef } from 'vue'
import UiButton from '../button/UiButton.vue'

/**
 * フォルダを選ぶボタン。押すとブラウザのフォルダの選択を開き、選んだフォルダの中のファイル (下のフォルダを含む。
 * `File.webkitRelativePath` が `<フォルダ>/<パス>`) を `pick` で出す。やめたら何も出さない。
 * 同じフォルダを続けて選び直しても `pick` を出す (選び終えたら入力を空にする)
 */
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary'
    disabled?: boolean
  }>(),
  { variant: 'primary', disabled: false }
)
const emit = defineEmits<{ pick: [files: File[]] }>()
defineSlots<{ default(): unknown }>()

const input = useTemplateRef<HTMLInputElement>('input')

function open() {
  input.value?.click()
}

function change() {
  const element = input.value
  if (element === null) {
    return
  }
  const files = [...(element.files ?? [])]
  element.value = ''
  if (files.length > 0) {
    emit('pick', files)
  }
}
</script>

<template>
  <span class="ui-folder-picker">
    <UiButton :variant="variant" :disabled="disabled" @click="open">
      <slot />
    </UiButton>
    <input
      ref="input"
      class="ui-folder-picker__input"
      type="file"
      webkitdirectory
      hidden
      @change="change"
    />
  </span>
</template>
