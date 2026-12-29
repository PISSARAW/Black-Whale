const TAB_STOPS = 'a[href], button, input, select, textarea, [tabindex], summary'

function isTabStop(element: HTMLElement): boolean {
  return (
    element.tabIndex >= 0 &&
    !element.matches(':disabled') &&
    !element.closest('[inert]') &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible'
  )
}

/** Keep Tab inside the modal even on browsers that can tab into browser chrome. */
export function cycleNavigationFocus(event: KeyboardEvent, dialog: HTMLDialogElement): void {
  // Closing an overlay must not dismiss a map panel or exit an immersive view underneath.
  if (event.key === 'Escape') event.stopPropagation()
  if (event.key !== 'Tab' || event.defaultPrevented) return
  const elements = [...dialog.querySelectorAll<HTMLElement>(TAB_STOPS)].filter(isTabStop)
  const active = document.activeElement
  const edge = event.shiftKey ? elements.at(0) : elements.at(-1)
  const isInside = elements.some((element) => element === active)
  if (active !== edge && isInside) return
  const next = event.shiftKey ? elements.at(-1) : elements[0]
  if (!next) return
  event.preventDefault()
  next.focus()
}
