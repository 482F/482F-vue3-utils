import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiTextField from './UiTextField.vue'

describe('UiTextField', () => {
  test('入力すると update:modelValue を出し、label で欄を探せる', async () => {
    const onUpdate = vi.fn()
    await render(UiTextField, {
      props: {
        'label': '名前',
        'modelValue': '',
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.type(page.getByLabelText('名前'), 'a')
    expect(onUpdate).toHaveBeenLastCalledWith('a')
  })

  test('modelValue を欄に出す', async () => {
    await render(UiTextField, { props: { label: '名前', modelValue: '初め' } })
    await expect.element(page.getByLabelText('名前')).toHaveValue('初め')
  })

  test('name や @keydown は input 要素に付く', async () => {
    const onKeydown = vi.fn()
    const screen = await render(UiTextField, {
      props: { placeholder: 'タグ' },
      attrs: { name: 'tag', onKeydown },
    })
    const input = page.getByPlaceholder('タグ')
    await expect.element(input).toHaveAttribute('name', 'tag')
    expect(screen.container.querySelector('label[name]')).toBeNull()
    await userEvent.type(input, 'x')
    expect(onKeydown).toHaveBeenCalled()
  })

  test('type="password" の欄にする', async () => {
    await render(UiTextField, { props: { label: '合言葉', type: 'password' } })
    await expect
      .element(page.getByLabelText('合言葉'))
      .toHaveAttribute('type', 'password')
  })

  test('disabled の欄には入れられない', async () => {
    await render(UiTextField, { props: { label: '名前', disabled: true } })
    await expect.element(page.getByLabelText('名前')).toBeDisabled()
  })
})
