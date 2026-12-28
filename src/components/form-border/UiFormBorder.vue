<script setup lang="ts">
/**
 * 入力欄などを囲む枠。legend を渡すと枠の上の辺に見出しを載せ、error を渡すと枠を赤くして、message を枠の下に出す。
 * connection に書いた辺は、隣の枠とつなげるために角を丸めない。borderless なら枠を描かずに中身だけを出す
 */
import { computed } from 'vue'

const props = defineProps<{
  error?: { message?: string }
  selected?: boolean
  borderless?: boolean
  connection?: readonly ('top' | 'right' | 'bottom' | 'left')[]
  legend?: string
  /** 見出しの分だけ上を空けない */
  noLegendMargin?: boolean
}>()
defineSlots<{ default(): unknown }>()

const borderRadius = computed(() => {
  const connected = new Set(props.connection ?? [])
  return (
    [
      ['top', 'left'],
      ['top', 'right'],
      ['bottom', 'right'],
      ['bottom', 'left'],
    ] as const
  )
    .map(([a, b]) => (connected.has(a) || connected.has(b) ? '0' : '4px'))
    .join(' ')
})
// CSS の content に渡す文字列。引用符と \ は CSS の文字列の中で特別なので逃がす
const legendContent = computed(() =>
  props.legend ? `"${props.legend.replace(/["\\]/g, '\\$&')}"` : '""'
)
const legendMargin = computed(() => (props.noLegendMargin ? '0' : '0.375em'))
</script>

<template>
  <slot v-if="borderless" />
  <div v-else class="ui-form-border">
    <div
      class="ui-form-border__frame"
      :class="{
        'ui-form-border__frame--has-legend': Boolean(legend),
        'ui-form-border__frame--error': Boolean(error),
        'ui-form-border__frame--selected': Boolean(selected),
      }"
    >
      <div class="ui-form-border__inner">
        <slot />
      </div>
    </div>
    <div v-if="error" class="ui-form-border__error-message">
      {{ error.message }}
    </div>
  </div>
</template>

<style scoped>
@layer {
  @layer plain, selected, hover, focus, error;

  .ui-form-border {
    display: contents;
  }
  .ui-form-border__frame {
    height: inherit;
    width: inherit;
    border-radius: v-bind('borderRadius');
    position: relative;
    z-index: 0;
  }
  .ui-form-border__inner {
    height: inherit;
    width: inherit;
    border-radius: inherit;
    overflow: hidden;
    display: flex;
  }
  .ui-form-border__frame--has-legend {
    margin-top: v-bind('legendMargin');
  }
  /* 見出しは枠の線の上に載せ、線の太さの分だけ背景の色で線を隠す */
  .ui-form-border__frame--has-legend::before {
    background-image: linear-gradient(
      transparent calc(50% - 1px),
      var(--ui-form-border-legend-background, #fff) calc(50% - 1px),
      calc(50% + var(--border-width) - 0.5px),
      transparent calc(50% + var(--border-width) - 0.5px)
    );
    content: v-bind('legendContent');
    position: absolute;
    transform: translateY(-50%);
    left: 0.4em;
    z-index: 1;
    font-size: 0.75em;
    pointer-events: none;
  }
  .ui-form-border__frame::after {
    content: '';
    position: absolute;
    height: calc(100% + 1px);
    width: calc(100% + 1px);
    top: -0.5px;
    left: -0.5px;
    margin: auto;
    border-radius: inherit;
    box-sizing: border-box;
    pointer-events: none;
  }

  @layer plain {
    .ui-form-border__frame {
      --border-width: 1px;
    }
    .ui-form-border__frame::after {
      border: var(--border-width) solid #8a8f99;
    }
  }
  @layer selected {
    .ui-form-border__frame--selected::after {
      border-color: #3b6fd4;
    }
  }
  @layer hover {
    .ui-form-border__frame:hover::after {
      border-color: #2f5bb0;
    }
  }
  @layer focus {
    .ui-form-border__frame:focus,
    .ui-form-border__frame:has(:focus) {
      --border-width: 2px;
    }
    .ui-form-border__frame:focus::after,
    .ui-form-border__frame:has(:focus)::after {
      border-color: #3b6fd4;
    }
  }
  @layer error {
    .ui-form-border__frame--error::before {
      color: #c62828;
    }
    .ui-form-border__frame--error::after {
      border-color: #c62828;
    }
  }

  .ui-form-border__error-message {
    width: 0;
    min-width: 100%;
    color: #c62828;
    font-size: 0.8em;
  }
}
</style>
