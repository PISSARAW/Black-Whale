// The controls float above the drawing. Keep its size constant throughout
// a gesture so the point under the user's finger never jumps.
export function exploreMap(root: HTMLElement) {
  const controller = new AbortController()
  const options = { capture: true, passive: true, signal: controller.signal }
  const narrow = matchMedia('(max-width: 760px)')
  let start: PointerEvent | null = null
  let timer: ReturnType<typeof setTimeout>
  function show() {
    clearTimeout(timer)
    root.removeAttribute('data-exploring')
  }
  function hide() {
    if (!narrow.matches || root.matches('.panel-open, :has(.location-panel, dialog[open])')) return
    root.setAttribute('data-exploring', '')
    clearTimeout(timer)
    timer = setTimeout(show, 2000)
  }
  root.addEventListener(
    'pointerdown',
    (e) => {
      show()
      start = e.target instanceof Element && e.target.closest('.drawing') ? e : null
    },
    options,
  )
  root.addEventListener(
    'pointermove',
    (e) => {
      if (!start || e.pointerId !== start.pointerId || !e.buttons) return
      if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 7) hide()
    },
    options,
  )
  root.addEventListener(
    'touchmove',
    (e) => {
      if (e.target instanceof Element && e.target.closest('.drawing')) hide()
    },
    options,
  )
  root.addEventListener('keydown', show, options)
  root.addEventListener('focusin', show, options)
  return {
    destroy() {
      controller.abort()
      show()
    },
  }
}
