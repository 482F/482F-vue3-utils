<script setup lang="ts">
/**
 * 1 行の入力欄。v-model で文字列を受け渡す。label を渡すと、欄の前に見出しを出して欄と結び付ける。
 * name・placeholder・readonly・autocomplete・@keydown などの属性は input 要素に付く (外側の label 要素には付かない)
 */
defineOptions({ inheritAttrs: false })
withDefaults(
  defineProps<{
    label?: string
    type?: 'text' | 'password' | 'search' | 'email' | 'url' | 'tel'
    placeholder?: string
    /** 見せるが書き換えさせない (送っている間など) */
    readonly?: boolean
    disabled?: boolean
  }>(),
  {
    label: undefined,
    type: 'text',
    placeholder: undefined,
    readonly: false,
    disabled: false,
  }
)
const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="ui-text-field">
    <span v-if="label !== undefined" class="ui-text-field__label">
      {{ label }}
    </span>
    <input
      v-bind="$attrs"
      v-model="model"
      class="ui-text-field__input"
      :type="type"
      :placeholder="placeholder"
      :readonly="readonly"
      :disabled="disabled"
    />
  </label>
</template>

<style scoped>
.ui-text-field {
  display: inline-flex;
  flex-direction: column;
  gap: 0.25em;
}
.ui-text-field__input {
  font: inherit;
  color: inherit;
  background: transparent;
  padding: 0.3em 0.5em;
  border: 1px solid #8a8f99;
  border-radius: 6px;
}
.ui-text-field__input:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
}
.ui-text-field__input:read-only {
  border-style: dashed;
}
.ui-text-field__input:disabled {
  opacity: 0.5;
}
</style>
