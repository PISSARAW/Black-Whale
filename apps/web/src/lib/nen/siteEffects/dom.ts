import { GALLERY_FAKE_CLASS } from '../hatsuInteractions'

type ElementSnapshot = {
  /** Inline declarations present before the Hatsu touched the element. */
  style: Map<string, string>
  /** The element's own transform, which Hatsu transforms compose with. */
  transform: string
  /** Classes the page already carried, which a Hatsu must never strip. */
  classNames: string[]
  hidden: boolean
  disabled?: boolean
  open?: boolean
  ariaLabel: string | null
  ariaDisabled: string | null
  ariaHidden: string | null
}

/** A per-mount ledger of changes owned by site techniques. */
export function createEffectDom() {
  const snapshots = new Map<HTMLElement, ElementSnapshot>()
  // Restore only properties the Hatsu wrote; leave the page's own state alone.

  const styleWrites = new Map<HTMLElement, Set<string>>()
  const observers: MutationObserver[] = []

  const effectTimers = new Set<ReturnType<typeof setTimeout>>()
  function schedule(callback: () => void, delay: number) {
    const timer = setTimeout(() => {
      effectTimers.delete(timer)
      callback()
      captureStyleWrites()
    }, delay)
    effectTimers.add(timer)
    return timer
  }

  function inlineStyleOf(element: HTMLElement) {
    const declarations = new Map<string, string>()
    for (const property of Array.from(element.style))
      declarations.set(property, element.style.getPropertyValue(property))
    return declarations
  }

  /**
   * Record every inline property whose value no longer matches the snapshot as
   * Hatsu-owned. Called synchronously after each batch of effects, before the
   * page can re-render, so a difference can only come from us.
   */
  function captureStyleWrites() {
    for (const [element, snapshot] of snapshots) {
      if (!element.isConnected) continue
      for (const property of Array.from(element.style)) {
        if (snapshot.style.get(property) === element.style.getPropertyValue(property)) continue

        const written = styleWrites.get(element) ?? new Set<string>()
        written.add(property)
        styleWrites.set(element, written)
      }
    }
  }

  /**
   * Compose with the element's own transform instead of replacing it. Map
   * markers centre themselves with `translate(-50%, -50%)`, which a bare
   * assignment would drop, shifting every marker by half its size.
   */
  function applyTransform(element: HTMLElement, transform: string) {
    const base = snapshots.get(element)?.transform ?? ''
    element.style.transform = base ? `${base} ${transform}` : transform
  }

  function restoreStyle(element: HTMLElement, snapshot: ElementSnapshot) {
    for (const property of styleWrites.get(element) ?? []) {
      const original = snapshot.style.get(property)
      if (original === undefined) element.style.removeProperty(property)
      else element.style.setProperty(property, original)
    }
    styleWrites.delete(element)
  }

  /**
   * Drop only the classes a Hatsu added. Restoring `className` wholesale used
   * to revert classes the page had toggled meanwhile, and the framework — which
   * diffs against its own last value — never put them back.
   */
  function restoreClasses(element: HTMLElement, snapshot: ElementSnapshot) {
    for (const name of Array.from(element.classList))
      if (name.startsWith('hatsu-') && !snapshot.classNames.includes(name))
        element.classList.remove(name)
  }

  function remember(element: HTMLElement) {
    if (!snapshots.has(element))
      snapshots.set(element, {
        style: inlineStyleOf(element),
        transform: element.style.transform,
        classNames: Array.from(element.classList),
        hidden: element.hidden,
        disabled: 'disabled' in element ? (element as HTMLButtonElement).disabled : undefined,
        open: element instanceof HTMLDetailsElement ? element.open : undefined,
        ariaLabel: element.getAttribute('aria-label'),
        ariaDisabled: element.getAttribute('aria-disabled'),
        ariaHidden: element.getAttribute('aria-hidden'),
      })
    return element
  }

  function restoreElement(element: HTMLElement) {
    const snapshot = snapshots.get(element)
    if (!snapshot || !element.isConnected) return
    restoreStyle(element, snapshot)
    restoreClasses(element, snapshot)
    element.hidden = snapshot.hidden
    if ('disabled' in element && snapshot.disabled !== undefined)
      (element as HTMLButtonElement).disabled = snapshot.disabled
    if (element instanceof HTMLDetailsElement && snapshot.open !== undefined)
      element.open = snapshot.open
    restoreAttribute(element, 'aria-label', snapshot.ariaLabel)
    restoreAttribute(element, 'aria-disabled', snapshot.ariaDisabled)
    restoreAttribute(element, 'aria-hidden', snapshot.ariaHidden)
    delete element.dataset.hatsuStored
    delete element.dataset.hatsuForgery
    snapshots.delete(element)
  }

  function moveByRects(first: HTMLElement, second: HTMLElement) {
    remember(first)
    remember(second)
    const a = first.getBoundingClientRect()
    const b = second.getBoundingClientRect()
    first.style.transition = second.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)'
    applyTransform(first, `translate(${b.left - a.left}px, ${b.top - a.top}px)`)
    applyTransform(second, `translate(${a.left - b.left}px, ${a.top - b.top}px)`)
    first.style.zIndex = second.style.zIndex = '30'
  }

  function restoreAttribute(element: HTMLElement, name: string, value: string | null) {
    if (value === null) element.removeAttribute(name)
    else element.setAttribute(name, value)
  }

  function clear() {
    for (const observer of observers) observer.disconnect()
    observers.length = 0
    for (const timer of effectTimers) clearTimeout(timer)
    effectTimers.clear()
    for (const element of snapshots.keys()) {
      if (!element.isConnected) continue
      restoreElement(element)
      delete element.dataset.hatsuLevel
    }
    snapshots.clear()
    styleWrites.clear()
    if (typeof document !== 'undefined') {
      for (const replica of document.querySelectorAll(`.${GALLERY_FAKE_CLASS}`)) replica.remove()
      document.body.classList.remove(
        'hatsu-haiku-weather',
        'hatsu-rhythm',
        'hatsu-melody',
        'hatsu-no-sight',
        'hatsu-no-hearing',
        'hatsu-no-speech',
        'hatsu-portal-exhausted',
      )
    }
  }

  return {
    observers,
    remember,
    restoreElement,
    applyTransform,
    moveByRects,
    schedule,
    captureStyleWrites,
    clear,
  }
}
