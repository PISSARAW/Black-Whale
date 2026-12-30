export function panning(node: HTMLElement, zoom: (amount: number) => void) {
  let start: { x: number; y: number; left: number; top: number } | undefined
  let dragged = false
  function down(e: PointerEvent) {
    if (e.button !== 0 || e.pointerType !== 'mouse' || !(e.target as Element).closest('.film'))
      return
    start = { x: e.clientX, y: e.clientY, left: node.scrollLeft, top: node.scrollTop }
    dragged = false
  }
  function move(e: PointerEvent) {
    if (!start) return
    const x = start.x - e.clientX,
      y = start.y - e.clientY
    if (!dragged && Math.abs(x) + Math.abs(y) < 6) return
    dragged = true
    node.setPointerCapture(e.pointerId)
    node.scrollTo(start.left + x, start.top + y)
  }
  function click(e: MouseEvent) {
    if (dragged && e.detail) {
      e.preventDefault()
      e.stopPropagation()
    }
    dragged = false
  }
  function end() {
    start = undefined
    if (dragged) setTimeout(() => (dragged = false), 0)
  }
  function horizontal(e: WheelEvent) {
    return (
      !e.deltaX &&
      !e.shiftKey &&
      node.scrollHeight <= node.clientHeight &&
      node.scrollWidth > node.clientWidth
    )
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      zoom(e.deltaY > 0 ? -0.08 : 0.08)
      return
    }
    if (!horizontal(e)) return
    const atEnd = node.scrollLeft + node.clientWidth >= node.scrollWidth - 1
    if ((atEnd && e.deltaY > 0) || (!node.scrollLeft && e.deltaY < 0)) return
    e.preventDefault()
    node.scrollLeft += e.deltaY
  }
  node.addEventListener('wheel', wheel, { passive: false })
  node.addEventListener('pointerdown', down)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  node.addEventListener('click', click, true)
  return {
    destroy() {
      node.removeEventListener('wheel', wheel)
      node.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      node.removeEventListener('click', click, true)
    },
  }
}
