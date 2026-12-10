export function ignoreGameKey(event: KeyboardEvent) {
  return event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey
}

export function isEditing(target: EventTarget | null) {
  return (
    target instanceof Element &&
    Boolean(target.closest('input, select, textarea, [contenteditable]'))
  )
}
