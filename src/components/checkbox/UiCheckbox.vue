<script setup lang="ts">
/**
 * チェックボックスと、その名前。v-model で真偽値を受け渡す。
 * name・@change などの属性は input 要素に付く (外側の label 要素には付かない)。
 * 印は modelValue に従う: 押しても、使う側が値を変えなければ (送って失敗したなど)、印を modelValue に戻す
 */
import { nextTick } from 'vue'

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<{ label: string; disabled?: boolean }>(), {
  disabled: false,
})
const model = defineModel<boolean>({ default: false })

async function toggle(event: Event) {
  const input = event.target as HTMLInputElement
  model.value = input.checked
  // ブラウザが変えた印を、更新の後の modelValue に合わせ直す (値が変わらなければ描き直されず、印が食い違うため)
  await nextTick()
  input.checked = model.value
}
</script>

<template>
  <label class="ui-checkbox">
    <input
      v-bind="$attrs"
      class="ui-checkbox__input"
      type="checkbox"
      :checked="model"
      :disabled="disabled"
      @change="toggle"
    />
    <span class="ui-checkbox__label">{{ label }}</span>
  </label>
</template>

<style scoped>
.ui-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
}
.ui-checkbox__input {
  margin: 0;
  width: 1em;
  height: 1em;
  accent-color: #3b6fd4;
}
.ui-checkbox__input:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
}
.ui-checkbox:has(.ui-checkbox__input:disabled) {
  opacity: 0.5;
}
</style>
