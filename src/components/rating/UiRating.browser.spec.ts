import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiRating from './UiRating.vue'

describe('UiRating', () => {
  test('星を押すとその数にし、同じ数の星を押すと 0 に戻す', async () => {
    const onUpdate = vi.fn()
    await render(UiRating, {
      props: {
        'label': '評価',
        'modelValue': 2,
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByRole('radio', { name: '4' }))
    expect(onUpdate).toHaveBeenLastCalledWith(4)
    await userEvent.click(page.getByRole('radio', { name: '2' }))
    expect(onUpdate).toHaveBeenLastCalledWith(0)
  })

  test('今の数の星を選んだ印にし、組を label で探せる', async () => {
    await render(UiRating, { props: { label: '評価', modelValue: 3, max: 4 } })
    await expect
      .element(page.getByRole('radiogroup', { name: '評価' }))
      .toBeVisible()
    expect(page.getByRole('radio').all()).toHaveLength(4)
    await expect
      .element(page.getByRole('radio', { name: '3' }))
      .toHaveAttribute('aria-checked', 'true')
  })

  test('矢印キーで 1 つずつ増減し、0 と max で止まる', async () => {
    await render({
      components: { UiRating },
      data: () => ({ value: 4 }),
      template: `<UiRating v-model="value" label="評価" /><output>{{ value }}</output>`,
    })
    await userEvent.click(page.getByRole('radio', { name: '4' }))
    // 押した星と同じ数なので 0 に戻る
    await expect.element(page.getByRole('status')).toHaveTextContent('0')
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect.element(page.getByRole('status')).toHaveTextContent('2')
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    await expect.element(page.getByRole('status')).toHaveTextContent('0')
    await userEvent.keyboard('{ArrowRight}'.repeat(7))
    await expect.element(page.getByRole('status')).toHaveTextContent('5')
  })

  test('readonly のときは押しても変わらない', async () => {
    const onUpdate = vi.fn()
    await render(UiRating, {
      props: {
        'label': '評価',
        'modelValue': 1,
        'readonly': true,
        'onUpdate:modelValue': onUpdate,
      },
    })
    await userEvent.click(page.getByRole('radio', { name: '3' }))
    expect(onUpdate).not.toHaveBeenCalled()
  })
})
