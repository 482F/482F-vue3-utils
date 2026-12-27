<script setup lang="ts">
/**
 * アイコン。path は 24×24 の座標の SVG の path の文字列 (Material Design Icons の @mdi/js の値など) で、文字の色 (currentColor) で塗る。
 * label を渡すと読み上げの名前にし (role="img")、無ければ飾りとして読み上げから外す。size は CSS の長さ
 */
withDefaults(defineProps<{ path: string; label?: string; size?: string }>(), {
  label: undefined,
  size: '1.5em',
})
</script>

<template>
  <svg
    class="ui-icon"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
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
