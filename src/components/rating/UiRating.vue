<script setup lang="ts">
/**
 * 星の数で付ける評価。v-model で 0〜max の整数を受け渡す (0 は付けていない)。星を押すとその数にし、今と同じ数の星を押すと 0 に戻す。
 * radio の組として読み上げ、左右の矢印キーで 1 つずつ増減する。label は組の読み上げの名前。readonly なら表示だけ
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    max?: number
    readonly?: boolean
    /** 星の大きさ (CSS の長さ) */
    size?: string
  }>(),
  { max: 5, readonly: false, size: '1em' }
)
const model = defineModel<number>({ default: 0 })

const stars = computed(() => Array.from({ length: props.max }, (_, i) => i + 1))

// @mdi/js の star と star-outline の path (24×24)
const starPath =
  'M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z'
const outlinePath =
  'M12,15.39L8.24,17.66L9.23,13.38L5.91,10.5L10.29,10.13L12,6.09L13.71,10.13L18.09,10.5L14.77,13.38L15.76,17.66M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z'

function choose(value: number) {
  if (props.readonly) {
    return
  }
  model.value = model.value === value ? 0 : value
}

function onKeydown(event: KeyboardEvent) {
  if (props.readonly) {
    return
  }
  const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[
    event.key
  ]
  if (step === undefined) {
    return
  }
  event.preventDefault()
  model.value = Math.min(props.max, Math.max(0, model.value + step))
}
</script>

<template>
  <span
    class="ui-rating"
    :class="{ 'ui-rating--readonly': readonly }"
    role="radiogroup"
    :aria-label="label"
    :aria-readonly="readonly || undefined"
    :style="{ '--ui-rating-size': size }"
    @keydown="onKeydown"
  >
    <span
      v-for="star of stars"
      :key="star"
      class="ui-rating__star"
      :class="{ 'ui-rating__star--on': star <= model }"
      role="radio"
      :aria-checked="star === model"
      :aria-label="`${star}`"
      :tabindex="readonly ? -1 : star === (model || 1) ? 0 : -1"
      @click="choose(star)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path :d="star <= model ? starPath : outlinePath" />
      </svg>
    </span>
  </span>
</template>

<style scoped>
.ui-rating {
  --ui-rating-color: #e0a000;
  display: inline-flex;
  align-items: center;
}
.ui-rating__star {
  display: inline-flex;
  width: var(--ui-rating-size);
  height: var(--ui-rating-size);
  color: #9aa0a8;
  cursor: pointer;
}
.ui-rating__star--on {
  color: var(--ui-rating-color);
}
.ui-rating--readonly .ui-rating__star {
  cursor: default;
}
.ui-rating__star svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}
.ui-rating__star:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
  border-radius: 2px;
}
</style>
