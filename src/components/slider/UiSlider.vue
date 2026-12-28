<script setup lang="ts">
/**
 * 範囲の中の数を選ぶつまみ (input type="range")。v-model で数を受け渡す。左から今の値までを主な色で塗る。
 * min・max・step で範囲と刻みを決める。label は読み上げの名前 (input の aria-label)。name・@change などの属性は input 要素に付く。
 * 動かしている間も update:modelValue を出す (動かし終えたときだけ知りたければ @change を使う)
 */
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    label?: string
    min?: number
    max?: number
    step?: number | 'any'
    disabled?: boolean
  }>(),
  { label: undefined, min: 0, max: 100, step: 1, disabled: false }
)
const model = defineModel<number>({ default: 0 })

/** 塗る割合 (0〜100) */
const filled = computed(() => {
  const span = props.max - props.min
  if (span <= 0) {
    return 0
  }
  return Math.min(100, Math.max(0, ((model.value - props.min) / span) * 100))
})

function update(event: Event) {
  model.value = (event.target as HTMLInputElement).valueAsNumber
}
</script>

<template>
  <input
    v-bind="$attrs"
    class="ui-slider"
    type="range"
    :aria-label="label"
    :min="min"
    :max="max"
    :step="step"
    :value="model"
    :disabled="disabled"
    :style="{ '--ui-slider-filled': `${filled}%` }"
    @input="update"
  />
</template>

<style scoped>
.ui-slider {
  --ui-slider-color: #3b6fd4;
  --ui-slider-track: #d0d4dc;
  appearance: none;
  width: 100%;
  height: 6px;
  margin: 6px 0;
  border-radius: 3px;
  background: linear-gradient(
    to right,
    var(--ui-slider-color) var(--ui-slider-filled),
    var(--ui-slider-track) var(--ui-slider-filled)
  );
  outline: none;
  cursor: pointer;
}
.ui-slider::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--ui-slider-color);
}
.ui-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: none;
  border-radius: 50%;
  background: var(--ui-slider-color);
}
.ui-slider:focus-visible {
  outline: 2px solid var(--ui-slider-color);
  outline-offset: 2px;
}
.ui-slider:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
