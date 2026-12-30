// Touch gestures start on the sheet header so the contents scroll independently.
export function swipeDown(header: HTMLElement, dismiss: () => void) {
  const sheet = header.parentElement!
  const phone = window.matchMedia('(max-width: 700px)')
  let start: PointerEvent | undefined
  function begin(e: PointerEvent) {
    if (!phone.matches || !e.isPrimary || e.pointerType !== 'touch') return
    start = e
  }
  function drag(e: PointerEvent) {
    if (e.pointerId !== start?.pointerId) return
    const delta = Math.max(0, e.clientY - start.clientY)
    if (delta > 8) header.setPointerCapture(e.pointerId)
    sheet.style.translate = '0 ' + delta + 'px'
  }
  function finish(e: PointerEvent) {
    if (e.pointerId !== start?.pointerId) return
    const close = e.type === 'pointerup' && e.clientY - start.clientY > 60
    start = undefined
    sheet.style.removeProperty('translate')
    if (close) dismiss()
  }
  const controller = new AbortController()
  const options = { signal: controller.signal }
  header.addEventListener('pointerdown', begin, options)
  header.addEventListener('pointermove', drag, options)
  header.addEventListener('pointerup', finish, options)
  header.addEventListener('pointercancel', finish, options)
  return { destroy: () => controller.abort() }
}
