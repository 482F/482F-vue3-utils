<script setup lang="ts">
/**
 * 小さな札。中身はスロットに入れる。removeLabel を渡すと、外すボタン (×) を添え、押すと remove を出す。
 * removeLabel は外すボタンの読み上げの名前にする (× だけでは何を外すか分からないため)
 */
withDefaults(defineProps<{ removeLabel?: string; disabled?: boolean }>(), {
  removeLabel: undefined,
  disabled: false,
})
const emit = defineEmits<{ remove: [] }>()
defineSlots<{ default(): unknown }>()
</script>

<template>
  <span class="ui-chip">
    <span class="ui-chip__body"><slot /></span>
    <button
      v-if="removeLabel !== undefined"
      type="button"
      class="ui-chip__remove"
      :aria-label="removeLabel"
      :disabled="disabled"
      @click="emit('remove')"
    >
      ×
    </button>
  </span>
</template>

<style scoped>
.ui-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
  border: 1px solid currentColor;
  border-radius: 0.25em;
  padding: 0 0.25em;
  overflow-wrap: anywhere;
}
.ui-chip__remove {
  font: inherit;
  color: inherit;
  background: transparent;
  border: none;
  padding: 0 0.2em;
  cursor: pointer;
}
.ui-chip__remove:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
