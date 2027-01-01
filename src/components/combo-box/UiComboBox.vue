<script setup lang="ts">
/**
 * 候補の一覧を持つ 1 行の入力欄 (ARIA の combobox)。候補 (`options`) の出し入れは使う側が決め、選んだ候補は `select` で受け取る。
 *
 * - 一覧は、欄にフォーカスがあり、候補が 1 つ以上あり、Esc で閉じていないときに、欄の下 (`placement` が `top` なら上) に出る。文字を打つと Esc の閉じを解く
 * - ↓↑ で選びを動かし (端で回る)、選んでいるときの修飾キーの無い Enter か、候補を押すと `select` を出す。開いているときの Esc で閉じる。
 *   使った鍵は既定の動作を止め (form の送信・search の欄の消去・caret の移動を起こさない)、`keydown` には出さない。変換中の鍵は使わない
 * - 既定では何も選ばない (Enter は使う側に渡る)。候補が替わると選びを外す
 * - `v-model` は変換中の文字も入れる (input の出来事ごとに出す)。`v-model:caret` は caret の位置で、使う側が変えると描いた後で caret をそこへ動かす
 * - name・placeholder・aria-label などの属性は input 要素に付く
 */
import { computed, nextTick, shallowRef, useId, watch } from 'vue'

export type ComboBoxOption = {
  /** `select` で渡す値。一覧の中で重ならない */
  key: string
  /** 候補の見出し */
  label: string
  /** 見出しの後ろに添える補足 */
  detail?: string
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    options: readonly ComboBoxOption[]
    /** 一覧を欄の下に出すか上に出すか */
    placement?: 'bottom' | 'top'
    label?: string
    type?: 'text' | 'search'
    placeholder?: string
    /** 見せるが書き換えさせない (送っている間など) */
    readonly?: boolean
    disabled?: boolean
  }>(),
  {
    placement: 'bottom',
    label: undefined,
    type: 'text',
    placeholder: undefined,
    readonly: false,
    disabled: false,
  }
)
const emit = defineEmits<{
  select: [key: string]
  /** 部品が使わなかった鍵 */
  keydown: [event: KeyboardEvent]
}>()
const model = defineModel<string>({ default: '' })
const caret = defineModel<number>('caret', { default: 0 })

const id = useId()
const listId = `${id}-list`
const optionId = (index: number) => `${id}-option-${index}`

const input = shallowRef<HTMLInputElement | null>(null)
const focused = shallowRef(false)
const dismissed = shallowRef(false)
const active = shallowRef(-1)

const open = computed(
  () =>
    focused.value &&
    !dismissed.value &&
    !props.disabled &&
    !props.readonly &&
    props.options.length > 0
)

watch(
  () => props.options.map(({ key }) => key).join('\n'),
  () => {
    active.value = -1
  }
)

/** caret を読み直す (文字の入力・鍵・押す・フォーカス・選びの変化のあと) */
function readCaret() {
  const el = input.value
  if (el && el.selectionStart !== null && caret.value !== el.selectionStart) {
    caret.value = el.selectionStart
  }
}

// 使う側が caret を変えたら、描いた後で動かす (値も同時に変わることがあるので、描いた後に合わせる)
watch(caret, async (value) => {
  await nextTick()
  const el = input.value
  if (el && el.selectionStart !== value && document.activeElement === el) {
    el.setSelectionRange(value, value)
  }
})

function onInput(event: Event) {
  dismissed.value = false
  model.value = (event.target as HTMLInputElement).value
  readCaret()
}

function choose(index: number) {
  const option = props.options[index]
  if (option) {
    active.value = -1
    emit('select', option.key)
  }
}

function onKeydown(event: KeyboardEvent) {
  const composing = event.isComposing || event.keyCode === 229
  const count = props.options.length
  const plain = !event.ctrlKey && !event.metaKey && !event.altKey
  if (!composing && plain && count > 0 && !props.readonly && !props.disabled) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open.value) {
        dismissed.value = false
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      active.value =
        active.value < 0
          ? step > 0
            ? 0
            : count - 1
          : (active.value + step + count) % count
      return
    }
    if (event.key === 'Enter' && !event.shiftKey && open.value && active.value >= 0) {
      event.preventDefault()
      choose(active.value)
      return
    }
    if (event.key === 'Escape' && open.value) {
      event.preventDefault()
      dismissed.value = true
      active.value = -1
      return
    }
  }
  emit('keydown', event)
}

function onFocus() {
  focused.value = true
  readCaret()
}

function onBlur() {
  focused.value = false
  active.value = -1
}

defineExpose({
  /** 欄にフォーカスを移す */
  focus: () => input.value?.focus(),
})
</script>

<template>
  <div class="ui-combo-box">
    <label class="ui-combo-box__field">
      <span v-if="label !== undefined" class="ui-combo-box__label">
        {{ label }}
      </span>
      <input
        v-bind="$attrs"
        ref="input"
        class="ui-combo-box__input"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="listId"
        :aria-activedescendant="
          open && active >= 0 ? optionId(active) : undefined
        "
        :type="type"
        :value="model"
        :placeholder="placeholder"
        :readonly="readonly"
        :disabled="disabled"
        @input="onInput"
        @keydown="onKeydown"
        @keyup="readCaret"
        @click="readCaret"
        @select="readCaret"
        @focus="onFocus"
        @blur="onBlur"
      />
    </label>
    <ul
      v-show="open"
      :id="listId"
      class="ui-combo-box__list"
      :class="`ui-combo-box__list--${placement}`"
      role="listbox"
    >
      <li
        v-for="(option, index) in options"
        :id="optionId(index)"
        :key="option.key"
        class="ui-combo-box__option"
        role="option"
        :aria-selected="index === active"
        @mousedown.prevent
        @click="choose(index)"
      >
        <span class="ui-combo-box__option-label">{{ option.label }}</span>
        <span v-if="option.detail !== undefined" class="ui-combo-box__detail">
          {{ option.detail }}
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ui-combo-box {
  position: relative;
  display: inline-flex;
}
.ui-combo-box__field {
  display: inline-flex;
  flex-direction: column;
  gap: 0.25em;
  flex: 1;
}
.ui-combo-box__input {
  font: inherit;
  color: inherit;
  background: transparent;
  padding: 0.3em 0.5em;
  border: 1px solid #8a8f99;
  border-radius: 6px;
}
.ui-combo-box__input:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
}
.ui-combo-box__input:read-only {
  border-style: dashed;
}
.ui-combo-box__input:disabled {
  opacity: 0.5;
}
.ui-combo-box__list {
  position: absolute;
  left: 0;
  z-index: 1;
  min-width: 100%;
  max-height: 16em;
  overflow-y: auto;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  background: Canvas;
  color: CanvasText;
  border-radius: 4px;
  box-shadow: 0 3px 6px 2px rgba(0, 0, 0, 0.3);
}
.ui-combo-box__list--bottom {
  top: calc(100% + 2px);
}
.ui-combo-box__list--top {
  bottom: calc(100% + 2px);
}
.ui-combo-box__option {
  display: flex;
  justify-content: space-between;
  gap: 1em;
  padding: 0.2em 0.6em;
  cursor: pointer;
  white-space: nowrap;
}
.ui-combo-box__option:hover {
  background: rgba(138, 143, 153, 0.2);
}
.ui-combo-box__option[aria-selected='true'] {
  background: rgba(59, 111, 212, 0.25);
}
.ui-combo-box__detail {
  opacity: 0.7;
}
</style>
