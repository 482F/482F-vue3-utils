<script setup lang="ts">
import { computed } from 'vue'
import { splitByRanges, type TextRange } from './split-by-ranges.ts'

/**
 * 文字列のうち、範囲 (UTF-16 の位置。始まりの順で重ならないもの) の部分を強調して描く (`mark`)。
 * 改行などの空白の扱いは、使う側が外側の要素の white-space で決める
 */
const props = defineProps<{ text: string; ranges: readonly TextRange[] }>()
const segments = computed(() => splitByRanges(props.text, props.ranges))
</script>

<template>
  <span class="ui-highlighted-text"
    ><template v-for="(segment, i) in segments" :key="i"
      ><mark v-if="segment.highlighted" class="ui-highlighted-text__mark">{{
        segment.text
      }}</mark
      ><template v-else>{{ segment.text }}</template></template
    ></span
  >
</template>

<style scoped>
.ui-highlighted-text__mark {
  background: Mark;
  color: MarkText;
  border-radius: 0.15em;
}
</style>
