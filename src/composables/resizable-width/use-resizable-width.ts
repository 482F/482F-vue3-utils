import { watch } from 'vue'
import type { Ref } from 'vue'

export type ResizableWidthOptions = {
  /** 掴み始めたとき */
  onStart?: () => void
  /** 動かしている間、幅が変わるたびに (min と max の間に収めた幅) */
  onMove: (width: number) => void
  /** 動かして放したとき (動かさずに放したときは呼ばない) */
  onEnd: (width: number) => void
  /** 左の辺を掴めるか */
  leftResize?: boolean
  /** 右の辺を掴めるか */
  rightResize?: boolean
  minWidth?: number
  maxWidth?: number
  /** 辺から内側の何 px までを掴める範囲にするか */
  edgeMargin?: number
}

/**
 * 要素の左右の辺をポインタで掴んで、幅を変えられるようにする。動かしている間は要素に resizing の class を付け、style の width を書き換える。
 * target が別の要素に替わるか、コンポーネントが外れると、付けた手当てを外す
 */
export function useResizableWidth(
  target: Readonly<Ref<HTMLElement | null>>,
  {
    onStart,
    onMove,
    onEnd,
    leftResize = false,
    rightResize = false,
    minWidth = 200,
    maxWidth = 400,
    edgeMargin = 15,
  }: ResizableWidthOptions
): void {
  function clamp(width: number): number {
    return Math.min(Math.max(width, minWidth), maxWidth)
  }

  watch(
    target,
    (el, _, onCleanup) => {
      if (el === null) return
      const element = el
      let drag: {
        pointerId: number
        edge: 'left' | 'right'
        startX: number
        startWidth: number
        width: number
      } | null = null
      const cursorBefore = element.style.cursor

      function edgeAt(e: PointerEvent): 'left' | 'right' | null {
        const rect = element.getBoundingClientRect()
        if (rightResize && e.clientX >= rect.right - edgeMargin) return 'right'
        if (leftResize && e.clientX <= rect.left + edgeMargin) return 'left'
        return null
      }

      function onPointerDown(e: PointerEvent) {
        if (drag !== null || e.button !== 0) return
        const edge = edgeAt(e)
        if (edge === null) return
        e.preventDefault()
        element.setPointerCapture(e.pointerId)
        const startWidth = element.getBoundingClientRect().width
        drag = {
          pointerId: e.pointerId,
          edge,
          startX: e.clientX,
          startWidth,
          width: clamp(startWidth),
        }
        onStart?.()
      }

      function onPointerMove(e: PointerEvent) {
        if (drag === null) {
          element.style.cursor = edgeAt(e) === null ? cursorBefore : 'ew-resize'
          return
        }
        if (e.pointerId !== drag.pointerId) return
        const dx = e.clientX - drag.startX
        drag.width = clamp(drag.startWidth + (drag.edge === 'right' ? dx : -dx))
        element.classList.add('resizing')
        element.style.width = `${drag.width}px`
        onMove(drag.width)
      }

      function onPointerUp(e: PointerEvent) {
        if (drag === null || e.pointerId !== drag.pointerId) return
        const { width } = drag
        drag = null
        if (element.hasPointerCapture(e.pointerId)) {
          element.releasePointerCapture(e.pointerId)
        }
        if (element.classList.contains('resizing')) {
          element.classList.remove('resizing')
          element.style.width = `${width}px`
          onEnd(width)
        }
      }

      element.addEventListener('pointerdown', onPointerDown)
      element.addEventListener('pointermove', onPointerMove)
      element.addEventListener('pointerup', onPointerUp)
      element.addEventListener('pointercancel', onPointerUp)
      onCleanup(() => {
        element.removeEventListener('pointerdown', onPointerDown)
        element.removeEventListener('pointermove', onPointerMove)
        element.removeEventListener('pointerup', onPointerUp)
        element.removeEventListener('pointercancel', onPointerUp)
        element.style.cursor = cursorBefore
      })
    },
    { immediate: true }
  )
}
