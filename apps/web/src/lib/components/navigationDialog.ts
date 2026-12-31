const TAB_STOPS = 'a[href], button, input, select, textarea, [tabindex], summary'

/** WebKit leaves tapped buttons unfocused. showModal() needs the opener focused to restore it. */
export function dialogTrigger(open: () => void) {
  return (event: MouseEvent & { currentTarget: HTMLButtonElement }) => {
    event.currentTarget.focus({ preventScroll: true })
    open()
  }
}

function isTabStop(element: HTMLElement): boolean {
  return (
    element.tabIndex >= 0 &&
    !element.matches(':disabled') &&
    !element.closest('[inert]') &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible'
  )
}

// WebKit can skip every link and button between the current control and the dialog.
function nextTabStop(elements: HTMLElement[], backwards: boolean) {
  const index = elements.findIndex((element) => element === document.activeElement)
  if (index < 0) return backwards ? elements.at(-1) : elements[0]
  return backwards ? elements.at(index - 1) : (elements[index + 1] ?? elements[0])
}

/** Keep Tab inside the modal even on browsers that can tab into browser chrome. */
export function cycleNavigationFocus(event: KeyboardEvent, dialog: HTMLDialogElement): void {
  // Closing an overlay must not dismiss a map panel or exit an immersive view underneath.
  if (event.key === 'Escape') event.stopPropagation()
  if (
    event.key !== 'Tab' ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return
  const elements = [...dialog.querySelectorAll<HTMLElement>(TAB_STOPS)].filter(isTabStop)
  const next = nextTabStop(elements, event.shiftKey)
  if (!next) return
  event.preventDefault()
  next.focus()
}
