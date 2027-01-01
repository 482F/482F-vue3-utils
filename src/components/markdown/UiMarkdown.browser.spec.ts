import { describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick } from 'vue'
import UiMarkdown from './UiMarkdown.vue'

describe('UiMarkdown', () => {
  test('書き方を要素にして描く', async () => {
    const screen = await render(UiMarkdown, {
      props: { source: '# 題\n\n**太字** [先](https://example.com/)' },
    })
    await expect
      .element(page.getByRole('heading', { level: 1, name: '題' }))
      .toBeInTheDocument()
    expect(screen.container.querySelector('strong')?.textContent).toBe('太字')
    const link = page.getByRole('link', { name: '先' })
    await expect.element(link).toHaveAttribute('href', 'https://example.com/')
    await expect.element(link).toHaveAttribute('target', '_blank')
    await expect.element(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('本文の中の HTML はスクリプトにも要素にもならない', async () => {
    const win = window as { markdownInjected?: boolean }
    win.markdownInjected = false
    const screen = await render(UiMarkdown, {
      props: {
        source:
          '<img src="x" onerror="window.markdownInjected = true"> <script>window.markdownInjected = true</script>',
      },
    })
    await expect
      .element(
        page.getByText('<script>window.markdownInjected', { exact: false })
      )
      .toBeInTheDocument()
    expect(screen.container.querySelector('img')).toBeNull()
    expect(screen.container.querySelector('script')).toBeNull()
    // img が作られていれば onerror は読み込みの失敗ですぐに走る。少し待っても走っていないこと
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(win.markdownInjected).toBe(false)
  })

  test('画像は読み込まない', async () => {
    const screen = await render(UiMarkdown, {
      props: { source: '![猫](https://example.com/cat.png)' },
    })
    await expect
      .element(page.getByRole('link', { name: '画像: 猫' }))
      .toHaveAttribute('href', 'https://example.com/cat.png')
    expect(screen.container.querySelector('img')).toBeNull()
  })

  test('source が変われば描き直す', async () => {
    const screen = await render(UiMarkdown, { props: { source: '*一*' } })
    await expect.element(page.getByText('一')).toBeInTheDocument()
    await screen.rerender({ source: '*二*' })
    await nextTick()
    await expect.element(page.getByText('二')).toBeInTheDocument()
    expect(screen.container.querySelector('em')?.textContent).toBe('二')
  })

  test('openLink を渡すと、リンクを押したときに開かずにそれを呼ぶ', async () => {
    const openLink = vi.fn()
    await render(UiMarkdown, {
      props: { source: '[先](https://example.com/)', openLink },
    })
    await page.getByRole('link', { name: '先' }).click()
    expect(openLink).toHaveBeenCalledWith('https://example.com/')
  })
})
