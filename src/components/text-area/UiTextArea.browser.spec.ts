import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiTextArea from './UiTextArea.vue'

describe('UiTextArea', () => {
  test('Enter は改行として入り、update:modelValue を出す', async () => {
    const onUpdate = vi.fn()
    await render(UiTextArea, {
      props: {
        'label': '本文',
        'modelValue': '',
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.type(page.getByLabelText('本文'), 'a{Enter}b')
    expect(onUpdate).toHaveBeenLastCalledWith('a\nb')
  })

  test('readonly なら書き換えず、name や @keydown は textarea 要素に付く', async () => {
    const onKeydown = vi.fn()
    const screen = await render(UiTextArea, {
      props: { modelValue: '送っています', readonly: true },
      attrs: { name: 'text', onKeydown },
    })
    const textarea = screen.container.querySelector('textarea')
    expect(textarea?.getAttribute('name')).toBe('text')
    expect(textarea?.readOnly).toBe(true)
    await userEvent.type(page.getByRole('textbox'), 'x')
    expect(onKeydown).toHaveBeenCalled()
    await expect.element(page.getByRole('textbox')).toHaveValue('送っています')
  })
})
