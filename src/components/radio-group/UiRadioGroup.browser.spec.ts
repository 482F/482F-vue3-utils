import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiRadioGroup from './UiRadioGroup.vue'

const options = [
  { value: 'a', label: '甲' },
  { value: 'b', label: '乙', description: '二番目' },
] as const

describe('UiRadioGroup', () => {
  test('選ぶと update:modelValue を出す', async () => {
    const onUpdate = vi.fn()
    await render(UiRadioGroup, {
      props: {
        'label': '組',
        options,
        'modelValue': 'a',
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByRole('radio', { name: /乙/ }))
    expect(onUpdate).toHaveBeenLastCalledWith('b')
  })

  test('modelValue の選択肢に印を付け、見出しを組の名前にする', async () => {
    await render(UiRadioGroup, {
      props: { label: '組', options, modelValue: 'b' },
    })
    await expect.element(page.getByRole('radio', { name: /乙/ })).toBeChecked()
    await expect
      .element(page.getByRole('radio', { name: /甲/ }))
      .not.toBeChecked()
    await expect.element(page.getByRole('group', { name: '組' })).toBeVisible()
  })

  test('組ごとに別の name を付ける', async () => {
    const screen = await render({
      components: { UiRadioGroup },
      setup: () => ({ options }),
      template: `<UiRadioGroup label="一" :options="options" model-value="a" />
        <UiRadioGroup label="二" :options="options" model-value="b" />`,
    })
    const names = new Set(
      [...screen.container.querySelectorAll('input')].map((i) => i.name)
    )
    expect(names.size).toBe(2)
  })

  test('disabled のときは選べない', async () => {
    await render(UiRadioGroup, {
      props: { label: '組', options, modelValue: 'a', disabled: true },
    })
    await expect.element(page.getByRole('radio', { name: /乙/ })).toBeDisabled()
  })
  test('使う側が値を変えなければ、印を modelValue の選択肢に戻す', async () => {
    const onUpdate = vi.fn()
    await render(UiRadioGroup, {
      props: {
        'label': '組',
        options,
        'modelValue': 'a',
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByRole('radio', { name: /乙/ }))
    expect(onUpdate).toHaveBeenLastCalledWith('b')
    await expect.element(page.getByRole('radio', { name: /甲/ })).toBeChecked()
    await expect
      .element(page.getByRole('radio', { name: /乙/ }))
      .not.toBeChecked()
  })

  test('v-model で使うと、選んだ印のままになる', async () => {
    await render({
      components: { UiRadioGroup },
      setup: () => ({ options }),
      data: () => ({ chosen: 'a' }),
      template: `<UiRadioGroup v-model="chosen" label="組" :options="options" /><output>{{ chosen }}</output>`,
    })
    await userEvent.click(page.getByRole('radio', { name: /乙/ }))
    await expect.element(page.getByRole('radio', { name: /乙/ })).toBeChecked()
    await expect.element(page.getByRole('status')).toHaveTextContent('b')
  })
})
