<script setup lang="ts">
/**
 * タブの並び。選んでいるタブ (v-model の id) を強調し、タブを押すと選ぶ。
 * 左右の矢印キーで隣のタブを選ぶ (選んだタブに focus を移す)。
 * タブに closeLabel があれば閉じるボタン (×) を添え、押すと close を出す (閉じた後にどれを選ぶかは使う側が決める)。
 * addLabel を渡すと、末尾に足すボタン (+) を置き、押すと add を出す。
 * label と closeLabel・addLabel は読み上げの名前にもなる
 */
import { nextTick, useTemplateRef } from 'vue'

export type UiTab = {
  id: string
  label: string
  /** 閉じるボタンの読み上げの名前。無ければ閉じるボタンを出さない */
  closeLabel?: string
}

const props = withDefaults(
  defineProps<{ tabs: readonly UiTab[]; addLabel?: string }>(),
  { addLabel: undefined }
)
const selected = defineModel<string>({ required: true })
const emit = defineEmits<{ close: [id: string]; add: [] }>()

const tabButtons = useTemplateRef<HTMLButtonElement[]>('tabButtons')

function select(id: string) {
  selected.value = id
}

/** 左右の矢印キーで、選んでいるタブの隣 (端では反対の端) を選び、focus を移す */
async function moveBy(step: number) {
  const index = props.tabs.findIndex((tab) => tab.id === selected.value)
  if (index < 0 || props.tabs.length === 0) {
    return
  }
  const next = (index + step + props.tabs.length) % props.tabs.length
  const tab = props.tabs[next]
  if (!tab) {
    return
  }
  select(tab.id)
  await nextTick()
  tabButtons.value?.[next]?.focus()
}
</script>

<template>
  <div class="ui-tab-bar">
    <div
      class="ui-tab-bar__list"
      role="tablist"
      @keydown.left.prevent="moveBy(-1)"
      @keydown.right.prevent="moveBy(1)"
    >
      <span
        v-for="tab in tabs"
        :key="tab.id"
        class="ui-tab-bar__tab"
        :class="{ 'ui-tab-bar__tab--selected': tab.id === selected }"
      >
        <button
          ref="tabButtons"
          type="button"
          role="tab"
          class="ui-tab-bar__select"
          :aria-selected="tab.id === selected"
          :tabindex="tab.id === selected ? 0 : -1"
          :data-tab-id="tab.id"
          @click="select(tab.id)"
        >
          {{ tab.label }}
        </button>
        <button
          v-if="tab.closeLabel !== undefined"
          type="button"
          class="ui-tab-bar__close"
          :aria-label="tab.closeLabel"
          tabindex="-1"
          @click="emit('close', tab.id)"
        >
          ×
        </button>
      </span>
    </div>
    <button
      v-if="addLabel !== undefined"
      type="button"
      class="ui-tab-bar__add"
      :aria-label="addLabel"
      @click="emit('add')"
    >
      +
    </button>
  </div>
</template>

<style scoped>
.ui-tab-bar {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid #c8cfdb;
  overflow-x: auto;
}
.ui-tab-bar__list {
  display: flex;
  align-items: stretch;
}
.ui-tab-bar__tab {
  display: inline-flex;
  align-items: center;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 6px 6px 0 0;
  max-width: 14em;
}
.ui-tab-bar__tab--selected {
  border-color: #c8cfdb;
  background: #fff;
  margin-bottom: -1px;
}
.ui-tab-bar__select,
.ui-tab-bar__close,
.ui-tab-bar__add {
  font: inherit;
  color: inherit;
  background: transparent;
  border: none;
  cursor: pointer;
}
.ui-tab-bar__select {
  padding: 0.4em 0.8em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #555;
}
.ui-tab-bar__tab--selected .ui-tab-bar__select {
  color: #1f3f86;
  font-weight: bold;
}
.ui-tab-bar__close {
  padding: 0 0.5em 0 0;
}
.ui-tab-bar__add {
  padding: 0 0.8em;
}
</style>
