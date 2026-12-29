// Collapse only on deliberate reading gestures. Anchor jumps should not change their own offset.
export function mobileReading(root: HTMLElement, swipe: (next: boolean) => void) {
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  const narrow = matchMedia('(max-width: 760px) and (min-height: 561px)')
  let start: Touch | undefined
  let lastY = 0
  let amount = 0
  function reveal() {
    amount = 0
    root.classList.remove('reading-down')
  }
  function scroll(delta: number) {
    if (!narrow.matches || document.querySelector('dialog[open]')) return
    if (Math.sign(amount) !== Math.sign(delta)) amount = 0
    amount += delta
    if (amount < -12) reveal()
    if (amount > 24 && scrollY + amount > 160) root.classList.add('reading-down')
  }
  function begin(e: TouchEvent) {
    start = undefined
    if (e.touches.length !== 1 || !(e.target instanceof Element)) return
    if (!e.target.closest('.reading-list')) return
    start = e.touches[0]
    lastY = start!.clientY
  }
  function move(e: TouchEvent) {
    const point = e.touches[0]
    if (e.touches.length !== 1) start = undefined
    if (!start || !point) return
    if (Math.abs(point.clientY - start.clientY) > Math.abs(point.clientX - start.clientX))
      scroll(lastY - point.clientY)
    lastY = point.clientY
  }
  function end(e: TouchEvent) {
    const to = e.changedTouches[0]
    const from = start
    start = undefined
    if (!narrow.matches || !from || !to) return
    const dx = to.clientX - from.clientX
    if (Math.abs(dx) > Math.max(62, Math.abs(to.clientY - from.clientY) * 2)) swipe(dx < 0)
  }
  root.addEventListener('touchstart', begin, options)
  root.addEventListener('touchmove', move, options)
  root.addEventListener('touchend', end, options)
  root.addEventListener('touchcancel', () => (start = undefined), options)
  window.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey) scroll(e.deltaY)
    },
    options,
  )
  window.addEventListener(
    'scroll',
    () => {
      if (scrollY < 96) reveal()
    },
    options,
  )
  root.querySelector('.timeline-tools')?.addEventListener('focusin', reveal, options)
  narrow.addEventListener('change', reveal, options)
  return { destroy: () => events.abort() }
}
