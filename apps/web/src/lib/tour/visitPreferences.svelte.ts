export const VISIT_MODES = ['open', 'street', 'museum', 'minimal', 'cinema'] as const
export type VisitMode = (typeof VISIT_MODES)[number]
const KEY = 'black-whale:tour-visit-v1'

interface Preferences {
  mode: VisitMode
  arrows: boolean | null
  labels: boolean
  autoHide: boolean
}

export function readPreferences(storage: Pick<Storage, 'getItem'>): Preferences | null {
  try {
    const data = JSON.parse(storage.getItem(KEY) ?? 'null')
    if (!data || !VISIT_MODES.includes(data.mode)) return null
    return {
      mode: data.mode,
      arrows: typeof data.arrows === 'boolean' ? data.arrows : null,
      labels: data.labels !== false,
      autoHide: data.autoHide !== false,
    }
  } catch {
    return null
  }
}

// Keep the wake button under the pointer until the click has completed.
// Otherwise moving towards it can expose the fullscreen control underneath.
function pressingWake(event: Event) {
  return (
    event.type !== 'click' &&
    typeof Element !== 'undefined' &&
    event.target instanceof Element &&
    !!event.target.closest('.wake')
  )
}

export class VisitPreferences {
  mode = $state<VisitMode>('open')
  arrows = $state<boolean | null>(null)
  labels = $state(true)
  autoHide = $state(true)
  split = $state(false)
  idle = $state(false)
  waking = false
  ready = $state(false)
  first = $state(false)
  open = $derived(this.mode === 'open')
  minimal = $derived(this.mode === 'minimal')

  get guides() {
    return this.arrows ?? (this.open || this.mode === 'street')
  }

  restore(offer = false) {
    try {
      const prefs = readPreferences(localStorage)
      if (prefs) Object.assign(this, prefs)
      else this.first = offer
    } catch {
      this.first = offer
    }
    this.ready = true
  }

  save() {
    if (!this.ready || this.first) return
    const { mode, arrows, labels, autoHide } = this
    try {
      localStorage.setItem(KEY, JSON.stringify({ mode, arrows, labels, autoHide }))
    } catch {
      /* The choices still work until the visitor leaves. */
    }
  }

  watchIdle(host: HTMLElement) {
    this.idle = false
    if (!this.autoHide) return
    let timeout: ReturnType<typeof setTimeout>
    const held = new Set<number>()
    const sleep = () => {
      if (
        held.size ||
        document.querySelector('dialog[open],[data-hatsu-ui] [aria-expanded="true"]') ||
        // The concert can stay expanded inside the closed scene tools.
        host.querySelector(
          '.tour-toolbar details[open],.tour-toolbar .more[aria-expanded="true"],.scene-tools[open],.quick-controls[open],button:focus-visible,select:focus-visible,[role="menu"]',
        )
      ) {
        timeout = setTimeout(sleep, 1500)
        return
      }
      this.idle = true
    }
    const wake = (event: Event) => {
      if (this.idle && pressingWake(event)) return
      if (event.type === 'pointerdown') {
        held.add((event as PointerEvent).pointerId)
        if (this.idle && event.target instanceof HTMLCanvasElement) this.waking = true
      }
      if (event.type === 'pointerup' || event.type === 'pointercancel') {
        held.delete((event as PointerEvent).pointerId)
        this.waking = false
      }
      this.idle = false
      clearTimeout(timeout)
      timeout = setTimeout(sleep, 5000)
    }
    const events = [
      'pointermove',
      'pointerdown',
      'pointerup',
      'pointercancel',
      'keydown',
      'focusin',
      'wheel',
      'touchstart',
      'click',
    ]
    for (const event of events)
      document.addEventListener(event, wake, { passive: true, capture: true })
    timeout = setTimeout(sleep, 5000)
    return () => {
      this.waking = false
      clearTimeout(timeout)
      for (const event of events) document.removeEventListener(event, wake, true)
    }
  }
}
