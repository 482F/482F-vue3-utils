<script lang="ts">
import type { InjectionKey } from 'vue'

export const UI_BUTTON_SIZES = ['L', 'M', 'S', 'XS'] as const
export type UiButtonSize = (typeof UI_BUTTON_SIZES)[number]

/** ボタンをまとめる側 (1 つだけ選ぶボタンの組など) が provide すると、ボタンが押されたときに押された button 要素を受け取れる */
export type UiButtonGroupContext = {
  onButtonClick: (button: HTMLButtonElement | null) => void
}
export const UI_BUTTON_GROUP_KEY: InjectionKey<UiButtonGroupContext> =
  Symbol('UiButtonGroup')
</script>

<script setup lang="ts">
/**
 * 押せるボタン。見た目の種類 (variant) と、押せない状態 (disabled) を持つ。
 * form を送るボタンは type="submit" にする (既定は送らない "button")。class や aria-label などの属性は button 要素に付く。
 * 大きさは size (決まった高さと最小の幅) か、height・width など (数なら px、文字列なら CSS の長さ) で決める。両方あれば size が勝つ。
 * icon はアイコンだけのボタン (枠も余白も無く、size なら正方形)
 */
import { computed, inject, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    /**
     * primary: 主な操作、secondary: それ以外の操作、normal: 目立たない操作、warning: 取り消せない操作、
     * borderless: 枠の無いボタン (選んでいるときは文字が主な色になる)
     */
    variant?: 'primary' | 'secondary' | 'normal' | 'warning' | 'borderless'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    size?: UiButtonSize
    /** 文字の大きさ。無ければ周りと同じ */
    fontSize?: UiButtonSize
    icon?: boolean
    /** 選んでいる (押している間と同じ見た目にする) */
    selected?: boolean
    /** 背景を塗らず、枠と文字を variant の色にする */
    outlined?: boolean
    /** 角を丸めない */
    tile?: boolean
    /** 枠も角の丸めも無くす */
    borderless?: boolean
    /** 右の枠を消す (ボタンを横に並べて枠を 1 本にするとき。ポインタを載せた・押した・focus のときは出す) */
    removeRightBorder?: boolean
    topLeftRadius?: number | string
    topRightRadius?: number | string
    bottomRightRadius?: number | string
    bottomLeftRadius?: number | string
    height?: number | string
    width?: number | string
    minWidth?: number | string
    maxWidth?: number | string
    minHeight?: number | string
    maxHeight?: number | string
  }>(),
  {
    variant: 'primary',
    type: 'button',
    disabled: false,
    size: undefined,
    fontSize: undefined,
    icon: false,
    selected: false,
    outlined: false,
    tile: false,
    borderless: false,
    removeRightBorder: false,
    topLeftRadius: undefined,
    topRightRadius: undefined,
    bottomRightRadius: undefined,
    bottomLeftRadius: undefined,
    height: undefined,
    width: undefined,
    minWidth: undefined,
    maxWidth: undefined,
    minHeight: undefined,
    maxHeight: undefined,
  }
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default(): unknown }>()

const group = inject(UI_BUTTON_GROUP_KEY, null)
const button = ref<HTMLButtonElement | null>(null)

function length(value: number | string | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : value
}

const classes = computed(() => [
  `ui-button--${props.variant}`,
  {
    [`ui-button--size-${props.size}`]: props.size !== undefined,
    [`ui-button--font-${props.fontSize}`]: props.fontSize !== undefined,
    'ui-button--icon': props.icon,
    'ui-button--selected': props.selected,
    'ui-button--outlined': props.outlined,
    'ui-button--tile': props.tile,
    'ui-button--no-border': props.borderless,
    'ui-button--remove-right-border': props.removeRightBorder,
  },
])
const styles = computed(() => ({
  '--ui-button-top-left-radius': length(props.topLeftRadius),
  '--ui-button-top-right-radius': length(props.topRightRadius),
  '--ui-button-bottom-right-radius': length(props.bottomRightRadius),
  '--ui-button-bottom-left-radius': length(props.bottomLeftRadius),
  '--ui-button-height': length(props.height),
  '--ui-button-width': length(props.width),
  '--ui-button-min-width': length(props.minWidth),
  '--ui-button-max-width': length(props.maxWidth),
  '--ui-button-min-height': length(props.minHeight),
  '--ui-button-max-height': length(props.maxHeight),
}))

function onClick(event: MouseEvent) {
  emit('click', event)
  group?.onButtonClick(button.value)
}

defineExpose({ focus: () => button.value?.focus() })
</script>

<template>
  <button
    ref="button"
    :type="type"
    class="ui-button"
    :class="classes"
    :style="styles"
    :disabled="disabled"
    @click="onClick"
  >
    <slot />
  </button>
</template>

<style scoped>
/* 大きさ・形の指定の無いときの見た目は、variant の色だけで決まる (指定の CSS 変数が無ければ、その宣言は効かない) */
.ui-button {
  font: inherit;
  padding: 0.4em 1em;
  border: 1px solid #3b6fd4;
  cursor: pointer;
  border-radius: var(--ui-button-top-left-radius, 6px)
    var(--ui-button-top-right-radius, 6px)
    var(--ui-button-bottom-right-radius, 6px)
    var(--ui-button-bottom-left-radius, 6px);
  height: var(--ui-button-height);
  width: var(--ui-button-width);
  min-width: var(--ui-button-min-width);
  max-width: var(--ui-button-max-width);
  min-height: var(--ui-button-min-height);
  max-height: var(--ui-button-max-height);
}
.ui-button:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
}
.ui-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.ui-button--font-L {
  font-size: 1.125em;
}
.ui-button--font-M {
  font-size: 1em;
}
.ui-button--font-S {
  font-size: 0.875em;
}
.ui-button--font-XS {
  font-size: 0.75em;
}

.ui-button--size-L {
  height: 32px;
  min-width: 240px;
  padding: 0 16px;
}
.ui-button--size-M {
  height: 32px;
  min-width: 144px;
  padding: 0 16px;
}
.ui-button--size-S {
  height: 24px;
  min-width: 64px;
  padding: 0 8px;
}
.ui-button--size-XS {
  height: 24px;
  min-width: 32px;
  padding: 0 8px;
}

.ui-button.ui-button--icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  padding: 0;
  min-width: fit-content;
  min-height: fit-content;
}
.ui-button--icon.ui-button--size-L {
  height: 36px;
  width: 36px;
}
.ui-button--icon.ui-button--size-M {
  height: 32px;
  width: 32px;
}
.ui-button--icon.ui-button--size-S {
  height: 28px;
  width: 28px;
}
.ui-button--icon.ui-button--size-XS {
  height: 24px;
  width: 24px;
}

.ui-button--primary {
  background: #3b6fd4;
  color: #fff;
}
.ui-button--primary:hover:not(:disabled) {
  background: #2f5bb0;
  border-color: #2f5bb0;
}
.ui-button--primary:active:not(:disabled),
.ui-button--primary.ui-button--selected {
  background: #24478c;
  border-color: #24478c;
}

.ui-button--secondary {
  background: #fff;
  color: #3b6fd4;
}
.ui-button--secondary:hover:not(:disabled) {
  background: #eef2fa;
}
.ui-button--secondary:active:not(:disabled),
.ui-button--secondary.ui-button--selected {
  background: #dce5f6;
}

.ui-button--normal {
  background: #fff;
  color: #222;
  border-color: #8a8f99;
}
.ui-button--normal:hover:not(:disabled) {
  background: #f2f3f5;
}
.ui-button--normal:active:not(:disabled),
.ui-button--normal.ui-button--selected {
  background: #e4e6ea;
}

.ui-button--warning {
  background: #c62828;
  color: #fff;
  border-color: #c62828;
}
.ui-button--warning:hover:not(:disabled) {
  background: #a91f1f;
  border-color: #a91f1f;
}
.ui-button--warning:active:not(:disabled),
.ui-button--warning.ui-button--selected {
  background: #8c1a1a;
  border-color: #8c1a1a;
}

.ui-button--borderless {
  background: transparent;
  color: inherit;
  border-color: transparent;
}
.ui-button--borderless:hover:not(:disabled) {
  background: rgba(59, 111, 212, 0.08);
}
.ui-button--borderless:active:not(:disabled),
.ui-button--borderless.ui-button--selected {
  color: #3b6fd4;
}

/* 背景を塗らず、文字を variant の色にする (枠は variant の色のまま) */
.ui-button.ui-button--outlined {
  background: transparent;
}
.ui-button--outlined.ui-button--primary {
  color: #3b6fd4;
}
.ui-button--outlined.ui-button--warning {
  color: #c62828;
}
.ui-button--outlined:hover:not(:disabled) {
  background: rgba(59, 111, 212, 0.08);
}

.ui-button.ui-button--tile {
  border-radius: 0;
}
.ui-button--remove-right-border:not(:hover):not(:active):not(:focus) {
  border-right: none;
}
.ui-button.ui-button--no-border {
  border: none;
  border-radius: 0;
}
</style>
