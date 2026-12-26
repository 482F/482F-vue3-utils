import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiFolderPicker from './UiFolderPicker.vue'

/** 入力にファイルを入れて change を出す (ブラウザのフォルダの選択の替わり) */
function choose(input: HTMLInputElement, files: File[]) {
  const transfer = new DataTransfer()
  for (const file of files) {
    transfer.items.add(file)
  }
  input.files = transfer.files
  input.dispatchEvent(new Event('change'))
}

describe('UiFolderPicker', () => {
  test('ボタンはフォルダを選ぶ入力を開く', async () => {
    await render(UiFolderPicker, { slots: { default: 'フォルダを選ぶ' } })
    const input =
      document.querySelector<HTMLInputElement>('input[type="file"]')!
    expect(input.webkitdirectory).toBe(true)
    const click = vi.spyOn(input, 'click').mockImplementation(() => {})
    await page.getByRole('button', { name: 'フォルダを選ぶ' }).click()
    expect(click).toHaveBeenCalledTimes(1)
  })

  test('選んだファイルを pick で出し、入力を空にする', async () => {
    const onPick = vi.fn()
    await render(UiFolderPicker, {
      props: { onPick },
      slots: { default: 'フォルダを選ぶ' },
    })
    const input =
      document.querySelector<HTMLInputElement>('input[type="file"]')!
    const file = new File(['{}'], 'nomie-plugin.json')
    choose(input, [file])
    expect(onPick).toHaveBeenCalledWith([file])
    expect(input.value).toBe('')
  })

  test('ファイルが無ければ pick を出さない', async () => {
    const onPick = vi.fn()
    await render(UiFolderPicker, {
      props: { onPick },
      slots: { default: 'フォルダを選ぶ' },
    })
    const input =
      document.querySelector<HTMLInputElement>('input[type="file"]')!
    choose(input, [])
    expect(onPick).not.toHaveBeenCalled()
  })

  test('disabled のときは押せない', async () => {
    await render(UiFolderPicker, {
      props: { disabled: true },
      slots: { default: 'フォルダを選ぶ' },
    })
    await expect
      .element(page.getByRole('button', { name: 'フォルダを選ぶ' }))
      .toBeDisabled()
  })
})
