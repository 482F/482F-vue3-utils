import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiSlider from './UiSlider.vue'

describe('UiSlider', () => {
  test('矢印キーで刻みの分だけ動かし、update:modelValue を出す', async () => {
    const onUpdate = vi.fn()
    await render(UiSlider, {
      props: {
        'label': '音量',
        'modelValue': 50,
        'step': 5,
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByLabelText('音量'))
    onUpdate.mockClear()
    await userEvent.keyboard('{ArrowRight}')
    expect(onUpdate).toHaveBeenLastCalledWith(expect.any(Number))
    const value = onUpdate.mock.lastCall![0] as number
    expect(value % 5).toBe(0)
  })

  test('min・max と今の値を input に出し、属性は input に付く', async () => {
    await render(UiSlider, {
      props: { label: '位置', modelValue: 3, min: 1, max: 9 },
      attrs: { name: 'seek' },
    })
    const slider = page.getByLabelText('位置')
    await expect.element(slider).toHaveValue('3')
    await expect.element(slider).toHaveAttribute('min', '1')
    await expect.element(slider).toHaveAttribute('max', '9')
    await expect.element(slider).toHaveAttribute('name', 'seek')
  })

  test('v-model で使うと値が変わる', async () => {
    await render({
      components: { UiSlider },
      data: () => ({ value: 10 }),
      template: `<UiSlider v-model="value" label="音量" /><output>{{ value }}</output>`,
    })
    await userEvent.click(page.getByLabelText('音量'))
    await userEvent.keyboard('{Home}')
    await expect.element(page.getByRole('status')).toHaveTextContent('0')
  })

  test('disabled のときは動かせない', async () => {
    await render(UiSlider, {
      props: { label: '音量', disabled: true },
    })
    await expect.element(page.getByLabelText('音量')).toBeDisabled()
  })
})
