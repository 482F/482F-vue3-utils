<script setup lang="ts" generic="T extends string">
/**
 * 1 つだけ選ぶ選択肢の組。v-model で選んだ値を受け渡す。
 * label は組の見出し (fieldset の legend) にする。選択肢の description は、名前の下に小さく添える。
 * 属性は外側の fieldset 要素に付く (選択肢は複数あり、中心の要素が 1 つでないため)。各 input の name は組ごとに自動で決める。
 * 印は modelValue に従う: 選んでも、使う側が値を変えなければ (送って失敗したなど)、印を modelValue の選択肢に戻す
 */
import { nextTick, useId, useTemplateRef } from 'vue'

withDefaults(
  defineProps<{
    label: string
    options: readonly { value: T; label: string; description?: string }[]
    disabled?: boolean
  }>(),
  { disabled: false }
)
const model = defineModel<T>({ required: true })
const name = useId()
const group = useTemplateRef<HTMLFieldSetElement>('group')

async function choose(value: T) {
  model.value = value
  // ブラウザが変えた印を、更新の後の modelValue に合わせ直す (値が変わらなければ描き直されず、印が食い違うため)
  await nextTick()
  for (const input of group.value?.querySelectorAll('input') ?? [])
    input.checked = input.value === model.value
}
</script>

<template>
  <fieldset ref="group" class="ui-radio-group" :disabled="disabled">
    <legend class="ui-radio-group__legend">{{ label }}</legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="ui-radio-group__option"
    >
      <input
        class="ui-radio-group__input"
        type="radio"
        :name="name"
        :value="option.value"
        :checked="option.value === model"
        @change="choose(option.value)"
      />
      <span class="ui-radio-group__text">
        <span>{{ option.label }}</span>
        <span
          v-if="option.description !== undefined"
          class="ui-radio-group__description"
        >
          {{ option.description }}
        </span>
      </span>
    </label>
  </fieldset>
</template>

<style scoped>
.ui-radio-group {
  display: flex;
  flex-direction: column;
  gap: 0.4em;
  margin: 0;
  padding: 0;
  border: none;
}
.ui-radio-group__legend {
  padding: 0;
  margin-bottom: 0.25em;
}
.ui-radio-group__option {
  display: flex;
  align-items: flex-start;
  gap: 0.4em;
}
.ui-radio-group__input {
  margin: 0.2em 0 0;
  accent-color: #3b6fd4;
}
.ui-radio-group__input:focus-visible {
  outline: 2px solid #3b6fd4;
  outline-offset: 1px;
}
.ui-radio-group__text {
  display: flex;
  flex-direction: column;
}
.ui-radio-group__description {
  font-size: 0.85em;
  opacity: 0.75;
}
.ui-radio-group:disabled {
  opacity: 0.5;
}
</style>
