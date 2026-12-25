import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiCheckbox from './UiCheckbox.vue'

describe('UiCheckbox', () => {
  test('押すと update:modelValue を出し、label で探せる', async () => {
    const onUpdate = vi.fn()
    await render(UiCheckbox, {
      props: {
        'label': '取り寄せる',
        'modelValue': false,
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByLabelText('取り寄せる'))
    expect(onUpdate).toHaveBeenLastCalledWith(true)
  })

  test('modelValue を印に出す', async () => {
    await render(UiCheckbox, {
      props: { label: '取り寄せる', modelValue: true },
    })
    await expect.element(page.getByLabelText('取り寄せる')).toBeChecked()
  })

  test('name は input 要素に付く', async () => {
    const screen = await render(UiCheckbox, {
      props: { label: '取り寄せる' },
      attrs: { name: 'fetch' },
    })
    await expect
      .element(page.getByLabelText('取り寄せる'))
      .toHaveAttribute('name', 'fetch')
    expect(screen.container.querySelector('label[name]')).toBeNull()
  })

  test('disabled のときは押せない', async () => {
    await render(UiCheckbox, { props: { label: '取り寄せる', disabled: true } })
    await expect.element(page.getByLabelText('取り寄せる')).toBeDisabled()
  })
  test('使う側が値を変えなければ、印を modelValue に戻す', async () => {
    const onUpdate = vi.fn()
    await render(UiCheckbox, {
      props: {
        'label': '取り寄せる',
        'modelValue': false,
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByLabelText('取り寄せる'))
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    await expect.element(page.getByLabelText('取り寄せる')).not.toBeChecked()
  })

  test('v-model で使うと、押した印のままになる', async () => {
    await render({
      components: { UiCheckbox },
      data: () => ({ on: false }),
      template: `<UiCheckbox v-model="on" label="取り寄せる" /><output>{{ on }}</output>`,
    })
    await userEvent.click(page.getByLabelText('取り寄せる'))
    await expect.element(page.getByLabelText('取り寄せる')).toBeChecked()
    await expect.element(page.getByRole('status')).toHaveTextContent('true')
  })
})
