<script setup lang="ts">
/**
 * 押せるボタン。見た目の種類 (variant) と、押せない状態 (disabled) を持つ。
 * form を送るボタンは type="submit" にする (既定は送らない "button")。class や aria-label などの属性は button 要素に付く
 */
withDefaults(
  defineProps<{
    /** primary: 主な操作、secondary: それ以外の操作 */
    variant?: 'primary' | 'secondary'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  { variant: 'primary', type: 'button', disabled: false }
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default(): unknown }>()
</script>

<template>
  <button
    :type="type"
    class="ui-button"
    :class="`ui-button--${variant}`"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.ui-button {
  font: inherit;
  padding: 0.4em 1em;
  border-radius: 6px;
  border: 1px solid #3b6fd4;
  cursor: pointer;
}
.ui-button--primary {
  background: #3b6fd4;
  color: #fff;
}
.ui-button--secondary {
  background: #fff;
  color: #3b6fd4;
}
.ui-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
