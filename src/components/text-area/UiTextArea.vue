<script setup lang="ts">
/**
 * 複数行の入力欄。v-model で文字列を受け渡す。label を渡すと、欄の前に見出しを出して欄と結び付ける。
 * Enter は textarea の既定のまま改行する。name・readonly・@keydown などの属性は textarea 要素に付く
 */
defineOptions({ inheritAttrs: false })
withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    /** 見せるが書き換えさせない (送っている間など) */
    readonly?: boolean
    disabled?: boolean
  }>(),
  { label: undefined, placeholder: undefined, readonly: false, disabled: false }
)
const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="ui-text-area">
    <span v-if="label !== undefined" class="ui-text-area__label">
      {{ label }}
    </span>
    <textarea
      v-bind="$attrs"
      v-model="model"
      class="ui-text-area__input"
      :placeholder="placeholder"
      :readonly="readonly"
      :disabled="disabled"
    />
  </label>
</template>

<style scoped>
.ui-text-area {
  display: inline-flex;
  flex-direction: column;
  gap: 0.25em;
}
.ui-text-area__input {
  font: inherit;
  color: inherit;
  background: transparent;
  padding: 0.3em 0.5em;
  border: 1px solid #8a8f99;
  border-radius: 6px;
  resize: vertical;
}
.ui-text-area__input:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
}
.ui-text-area__input:read-only {
  border-style: dashed;
}
.ui-text-area__input:disabled {
  opacity: 0.5;
}
</style>
