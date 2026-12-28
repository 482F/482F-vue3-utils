<script lang="ts">
/** size に名前で渡せる大きさ (px) */
export const UI_ICON_SIZES = {
  THUMBS: 80,
  XXL: 36,
  XL: 32,
  L: 28,
  M: 24,
  S: 20,
  XS: 16,
  XXS: 12,
} as const
export type UiIconSize = keyof typeof UI_ICON_SIZES
</script>

<script setup lang="ts">
/**
 * アイコン。path は 24×24 の座標の SVG の path の文字列 (Material Design Icons の @mdi/js の値など) で、文字の色 (currentColor) で塗る。
 * label を渡すと読み上げの名前にし (role="img")、無ければ飾りとして読み上げから外す。
 * size は大きさの名前 (UI_ICON_SIZES。XXL は 36px) か CSS の長さ
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    path: string
    label?: string
    // 名前の候補を補完に出しつつ、ほかの文字列 (CSS の長さ) も受け取る
    size?: UiIconSize | (string & {})
  }>(),
  { label: undefined, size: '1.5em' }
)

const length = computed(() =>
  Object.prototype.hasOwnProperty.call(UI_ICON_SIZES, props.size)
    ? `${UI_ICON_SIZES[props.size as UiIconSize]}px`
    : props.size
)
</script>

<template>
  <svg
    class="ui-icon"
    viewBox="0 0 24 24"
    :width="length"
    :height="length"
    :role="label === undefined ? undefined : 'img'"
    :aria-label="label"
    :aria-hidden="label === undefined ? 'true' : undefined"
    focusable="false"
  >
    <path :d="path" fill="currentColor" />
  </svg>
</template>

<style scoped>
.ui-icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
