<script setup lang="ts" generic="const Key extends string">
/**
 * UiFormBorder の枠を横に並べ、隣り合う辺をつないで 1 つの枠に見せる。formDefs の 1 つが 1 つの枠で、中身は key と同じ名前の slot に書く。
 * 重なった辺は、エラー・ポインタを載せた・中に focus がある・選んでいる枠の線が手前に出る
 */
import UiFormBorder from '../form-border/UiFormBorder.vue'

const props = defineProps<{
  formDefs: {
    key: Key
    legend?: string
    error?: { message?: string }
    selected?: boolean
  }[]
  noLegendMargin?: boolean
}>()
defineSlots<{ [key in Key]?: () => unknown }>()
</script>

<template>
  <div class="ui-form-border-connection">
    <div
      v-for="({ key, legend, error, selected }, i) of props.formDefs"
      :key="key"
      class="ui-form-border-connection__item"
      :class="{
        'ui-form-border-connection__item--error': error,
        'ui-form-border-connection__item--selected': selected,
      }"
    >
      <UiFormBorder
        :error="error"
        :selected="selected"
        :legend="legend"
        :no-legend-margin="noLegendMargin"
        :connection="[
          ...(i === 0 ? [] : (['left'] as const)),
          ...(i === props.formDefs.length - 1 ? [] : (['right'] as const)),
        ]"
      >
        <slot :name="key" />
      </UiFormBorder>
    </div>
  </div>
</template>

<style scoped>
@layer {
  @layer base, selected, error, hover, focus;

  .ui-form-border-connection {
    display: flex;
  }
  @layer base {
    .ui-form-border-connection__item {
      z-index: 0;
    }
  }
  @layer selected {
    .ui-form-border-connection__item--selected {
      z-index: 1;
    }
  }
  @layer error {
    .ui-form-border-connection__item--error {
      z-index: 2;
    }
  }
  @layer hover {
    .ui-form-border-connection__item:hover {
      z-index: 3;
    }
  }
  @layer focus {
    .ui-form-border-connection__item:has(:focus) {
      z-index: 4;
    }
  }
}
</style>
