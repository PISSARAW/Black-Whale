export function panelFocus(node: HTMLElement, initial: boolean) {
  let opener: HTMLElement | null = null,
    active = false
  function update(open: boolean) {
    if (open === active) return
    active = open
    if (open) {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
      queueMicrotask(() => {
        if (active && node.isConnected) node.querySelector('button')?.focus({ preventScroll: true })
      })
    } else if (node.contains(document.activeElement) || document.activeElement === document.body) {
      opener?.focus({ preventScroll: true })
    }
  }
  update(initial)
  return {
    update,
    destroy() {
      active = false
      opener = null
    },
  }
}
