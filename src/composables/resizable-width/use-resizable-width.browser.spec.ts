import { describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import type { ResizableWidthOptions } from './use-resizable-width.ts'
import { useResizableWidth } from './use-resizable-width.ts'

async function renderPanel(
  options: Omit<ResizableWidthOptions, 'onMove' | 'onEnd'>
) {
  const onMove = vi.fn()
  const onEnd = vi.fn()
  const screen = await render({
    setup() {
      const el = ref<HTMLElement | null>(null)
      useResizableWidth(el, { onMove, onEnd, ...options })
      return () =>
        h('div', { style: 'display: flex; width: 800px' }, [
          h('div', {
            ref: el,
            class: 'panel',
            style: 'width: 300px; height: 50px; background: #ddd',
          }),
          h('div', { class: 'rest', style: 'flex: 1; height: 50px' }),
        ])
    },
  })
  const panel = screen.container.querySelector<HTMLElement>('.panel')!
  return { panel, onMove, onEnd }
}

/** panel の x の位置 (左から) を掴んで、dx だけ横に動かして放す */
async function drag(panel: HTMLElement, x: number, dx: number) {
  const rect = panel.getBoundingClientRect()
  await userEvent.dragAndDrop(
    page.elementLocator(panel),
    page.elementLocator(document.body),
    {
      sourcePosition: { x, y: 25 },
      targetPosition: { x: rect.left + x + dx, y: rect.top + 25 },
    } as never
  )
}

describe('useResizableWidth', () => {
  test('右の辺を掴んで動かすと幅が変わり、放すと onEnd に幅を渡す', async () => {
    const onStart = vi.fn()
    const { panel, onMove, onEnd } = await renderPanel({
      rightResize: true,
      onStart,
    })
    await drag(panel, 295, 50)
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onMove).toHaveBeenLastCalledWith(350)
    expect(onEnd).toHaveBeenCalledWith(350)
    expect(panel.style.width).toBe('350px')
    expect(panel.classList.contains('resizing')).toBe(false)
  })

  test('幅は minWidth と maxWidth の間に収める', async () => {
    const { panel, onEnd } = await renderPanel({
      rightResize: true,
      minWidth: 250,
      maxWidth: 320,
    })
    await drag(panel, 295, 200)
    expect(onEnd).toHaveBeenLastCalledWith(320)
    await drag(panel, 315, -200)
    expect(onEnd).toHaveBeenLastCalledWith(250)
  })

  test('左の辺は、左へ動かすと広がる', async () => {
    const { panel, onEnd } = await renderPanel({ leftResize: true })
    await drag(panel, 5, -40)
    expect(onEnd).toHaveBeenCalledWith(340)
  })

  test('掴める辺の外 (中ほどや、許していない辺) を動かしても幅は変わらない', async () => {
    const { panel, onMove, onEnd } = await renderPanel({ rightResize: true })
    await drag(panel, 150, 50)
    await drag(panel, 5, -50)
    expect(onMove).not.toHaveBeenCalled()
    expect(onEnd).not.toHaveBeenCalled()
    expect(panel.style.width).toBe('300px')
  })
})
