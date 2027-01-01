import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import UiComboBox, { type ComboBoxOption } from './UiComboBox.vue'

const options: ComboBoxOption[] = [
  { key: 'a', label: 'apple', detail: '3' },
  { key: 'b', label: 'banana' },
  { key: 'c', label: 'cherry' },
]

/** form の中に置いた欄。送信・選び・渡された鍵・値・caret を記録する */
async function renderInForm(
  props: Record<string, unknown> = {},
  initial = ''
) {
  const onSubmit = vi.fn()
  const onSelect = vi.fn()
  const onKeydown = vi.fn()
  const text = ref(initial)
  const caret = ref(0)
  const shown = ref<ComboBoxOption[]>(options)
  const screen = await render({
    setup: () => () =>
      h(
        'form',
        {
          onSubmit: (e: Event) => {
            e.preventDefault()
            onSubmit()
          },
        },
        [
          h(UiComboBox, {
            'options': shown.value,
            'placeholder': '果物',
            'name': 'fruit',
            'modelValue': text.value,
            'onUpdate:modelValue': (v: string) => {
              text.value = v
            },
            'caret': caret.value,
            'onUpdate:caret': (v: number) => {
              caret.value = v
            },
            onSelect,
            onKeydown,
            ...props,
          }),
          h('button', { type: 'submit' }, '送る'),
        ]
      ),
  })
  return { screen, onSubmit, onSelect, onKeydown, text, caret, shown }
}

const input = () => page.getByPlaceholder('果物')
const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')!
const isOpen = () => listbox().style.display !== 'none'

describe('UiComboBox', () => {
  test('フォーカスがあり候補があるときだけ一覧が開き、combobox の属性が付く', async () => {
    await renderInForm()
    expect(isOpen()).toBe(false)
    await input().click()
    expect(isOpen()).toBe(true)
    await expect.element(input()).toHaveAttribute('role', 'combobox')
    await expect.element(input()).toHaveAttribute('aria-expanded', 'true')
    await expect.element(input()).toHaveAttribute('name', 'fruit')
    await expect
      .element(page.getByRole('option', { name: /apple/u }))
      .toHaveTextContent('apple3')
    ;(document.activeElement as HTMLElement).blur()
    await expect.poll(isOpen).toBe(false)
  })

  test('選ばずに Enter を押すと keydown に渡し、form の既定の送信も止めない', async () => {
    const { onSubmit, onSelect, onKeydown } = await renderInForm()
    await input().click()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).not.toHaveBeenCalled()
    expect(onKeydown).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('↓↑ で選びを動かし (端で回る)、Enter で選ぶ。使った鍵は渡さず、form も送らない', async () => {
    const { onSubmit, onSelect, onKeydown } = await renderInForm()
    await input().click()
    await userEvent.keyboard('{ArrowDown}')
    await expect
      .element(page.getByRole('option', { selected: true }))
      .toHaveTextContent('apple')
    const selectedId = document
      .querySelector('[aria-selected="true"]')!
      .getAttribute('id')
    await expect
      .element(input())
      .toHaveAttribute('aria-activedescendant', selectedId!)
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    await expect
      .element(page.getByRole('option', { selected: true }))
      .toHaveTextContent('banana')
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('b')
    expect(onKeydown).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('Ctrl+Enter は選んでいても使わずに渡す', async () => {
    const { onSelect, onKeydown } = await renderInForm()
    await input().click()
    await userEvent.keyboard('{ArrowDown}{Control>}{Enter}{/Control}')
    expect(onSelect).not.toHaveBeenCalled()
    expect(onKeydown).toHaveBeenCalled()
  })

  test('押して選ぶとフォーカスは欄に残る', async () => {
    const { onSelect } = await renderInForm()
    await input().click()
    await page.getByRole('option', { name: /cherry/u }).click()
    expect(onSelect).toHaveBeenCalledWith('c')
    expect(document.activeElement).toBe(input().element())
  })

  test('Esc で閉じて search の欄の値を消さず、打つとまた開く', async () => {
    const { onKeydown, text } = await renderInForm({ type: 'search' }, 'ap')
    await input().click()
    await userEvent.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
    expect(onKeydown).not.toHaveBeenCalled()
    await expect.element(input()).toHaveValue('ap')
    await userEvent.keyboard('p')
    expect(isOpen()).toBe(true)
    expect(text.value).toBe('app')
  })

  test('候補が替わると選びを外す', async () => {
    const { shown } = await renderInForm()
    await input().click()
    await userEvent.keyboard('{ArrowDown}')
    shown.value = [options[2]!, options[0]!]
    await expect.poll(() => document.querySelector('[aria-selected="true"]')).toBeNull()
  })

  test('caret を出し、使う側が変えると caret を動かす', async () => {
    const { caret, text } = await renderInForm()
    await input().click()
    await userEvent.keyboard('abc{ArrowLeft}')
    expect(caret.value).toBe(2)
    text.value = 'abcdef'
    caret.value = 5
    await expect
      .poll(() => (input().element() as HTMLInputElement).selectionStart)
      .toBe(5)
  })

  test('readonly のときは開かず、鍵をすべて渡す', async () => {
    const { onKeydown } = await renderInForm({ readonly: true })
    await input().click()
    expect(isOpen()).toBe(false)
    await userEvent.keyboard('{ArrowDown}')
    expect(onKeydown).toHaveBeenCalled()
  })
})
