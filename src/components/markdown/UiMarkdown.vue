<script setup lang="ts">
import { computed } from 'vue'
import { renderMarkdown } from './render-markdown.ts'

/**
 * Markdown の文字列を描く。書き方と、リンク・画像・HTML の扱いは render-markdown.ts。
 * 文字列から HTML を作って入れるのではなく、要素を 1 つずつ作るので、本文の中の HTML やスクリプトは要素にならない
 */
const props = defineProps<{
  source: string
  /** 渡すと、リンクを押したときに新しいタブで開く代わりにこれを呼ぶ (開き方を使う側が決める) */
  openLink?: (url: string) => void
}>()
const nodes = computed(() =>
  renderMarkdown(
    props.source,
    props.openLink === undefined ? {} : { openLink: props.openLink }
  )
)
const Body = () => nodes.value
</script>

<template>
  <div class="ui-markdown"><Body /></div>
</template>

<style scoped>
.ui-markdown {
  overflow-wrap: anywhere;
}
.ui-markdown > :deep(:first-child) {
  margin-top: 0;
}
.ui-markdown > :deep(:last-child) {
  margin-bottom: 0;
}
.ui-markdown :deep(p),
.ui-markdown :deep(ul),
.ui-markdown :deep(ol),
.ui-markdown :deep(blockquote),
.ui-markdown :deep(pre),
.ui-markdown :deep(table) {
  margin: 0.5em 0;
}
.ui-markdown :deep(h1),
.ui-markdown :deep(h2),
.ui-markdown :deep(h3),
.ui-markdown :deep(h4),
.ui-markdown :deep(h5),
.ui-markdown :deep(h6) {
  margin: 0.75em 0 0.25em;
  line-height: 1.3;
}
.ui-markdown :deep(h1) {
  font-size: 1.4em;
}
.ui-markdown :deep(h2) {
  font-size: 1.25em;
}
.ui-markdown :deep(h3) {
  font-size: 1.1em;
}
.ui-markdown :deep(h4),
.ui-markdown :deep(h5),
.ui-markdown :deep(h6) {
  font-size: 1em;
}
.ui-markdown :deep(ul),
.ui-markdown :deep(ol) {
  padding-left: 1.5em;
}
.ui-markdown :deep(blockquote) {
  padding-left: 0.75em;
  border-left: 3px solid color-mix(in srgb, currentColor 30%, transparent);
  opacity: 0.85;
}
.ui-markdown :deep(code) {
  font-family: monospace;
  font-size: 0.95em;
  padding: 0 0.2em;
  border-radius: 0.2em;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.ui-markdown :deep(pre) {
  padding: 0.5em;
  overflow-x: auto;
  border-radius: 0.25em;
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.ui-markdown :deep(pre code) {
  padding: 0;
  background: transparent;
  overflow-wrap: normal;
}
.ui-markdown :deep(table) {
  border-collapse: collapse;
  display: block;
  overflow-x: auto;
}
.ui-markdown :deep(th),
.ui-markdown :deep(td) {
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  padding: 0.2em 0.5em;
}
.ui-markdown :deep(hr) {
  border: none;
  border-top: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
</style>
