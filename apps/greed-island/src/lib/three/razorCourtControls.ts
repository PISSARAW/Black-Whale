import type { CourtThrow } from '../cards/razorGymMatch'
import type { RazorSession } from '../cards/razorWorldSession'

const directions: Record<string, string> = {
  w: 'up',
  z: 'up',
  arrowup: 'up',
  s: 'down',
  arrowdown: 'down',
  a: 'left',
  q: 'left',
  arrowleft: 'left',
  d: 'right',
  arrowright: 'right',
}
const charges: Record<string, CourtThrow> = { j: 'direct', k: 'pass', v: 'jajanken' }

export function attachRazorControls(
  canvas: HTMLCanvasElement,
  session: RazorSession,
  aim: (event?: MouseEvent) => void,
) {
  const lifecycle = new AbortController()
  const options = { signal: lifecycle.signal }
  const { play, held } = session
  let charging: string | undefined
  let pointer: MouseEvent | undefined
  const locked = () => document.pointerLockElement === canvas
  const enabled = () => !session.paused && !session.match.winner

  function press(key: string, kind: CourtThrow) {
    const { phase } = play.view()
    if (kind === 'jajanken' && (phase === 'pirate' || phase === 'return')) {
      session.defend(true)
    } else if (play.startCharge(kind)) charging = key
  }

  function release(key: string) {
    if (key !== charging) return
    charging = undefined
    if (enabled() && play.release()) return
    play.cancel()
  }

  function clear() {
    held.clear()
    if (charging) play.cancel()
    charging = pointer = undefined
  }

  const actions: Record<string, () => void> = {
    ' ': () => session.dodge(),
    e: () => session.defend(),
    r: clear,
  }

  function acceptsKey(event: KeyboardEvent) {
    if (
      !enabled() ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.target instanceof HTMLElement &&
        event.target.closest('input, select, textarea, [contenteditable]'))
    )
      return false
    return event.code !== 'Space' || !(event.target instanceof HTMLButtonElement)
  }

  function keydown(event: KeyboardEvent) {
    if (!acceptsKey(event)) return
    const key = event.code === 'Space' ? ' ' : event.key.toLowerCase()
    const direction = directions[key],
      action = actions[key],
      kind = charges[key]
    if (!(direction || action || kind)) return
    event.preventDefault()
    if (direction) held.add(direction)
    else if (!event.repeat) {
      if (action) action()
      else if (kind) press(key, kind)
    }
  }

  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (!enabled() || locked()) return
      pointer = event
      aim(event)
    },
    options,
  )
  canvas.addEventListener(
    'pointerleave',
    () => {
      pointer = undefined
    },
    options,
  )
  canvas.addEventListener(
    'pointerdown',
    (event) => {
      if (!enabled() || (event.button !== 0 && event.button !== 2)) return
      event.preventDefault()
      canvas.focus({ preventScroll: true })
      if (!locked()) canvas.setPointerCapture(event.pointerId)
      aim(locked() ? undefined : event)
      press(`mouse:${event.button}`, event.button === 0 ? 'direct' : 'jajanken')
    },
    options,
  )
  canvas.addEventListener(
    'pointerup',
    (event) => {
      if (enabled()) aim(locked() ? undefined : event)
      release(`mouse:${event.button}`)
    },
    options,
  )
  canvas.addEventListener('pointercancel', clear, options)
  canvas.addEventListener('contextmenu', (event) => event.preventDefault(), options)
  window.addEventListener('keydown', keydown, options)
  window.addEventListener(
    'keyup',
    (event) => {
      const key = event.key.toLowerCase()
      held.delete(directions[key])
      release(key)
    },
    options,
  )
  window.addEventListener('blur', clear, options)
  document.addEventListener(
    'mousemove',
    (event) => {
      if (!enabled() || !locked()) return
      session.look(event.movementX, event.movementY)
      aim()
    },
    options,
  )
  document.addEventListener(
    'pointerlockchange',
    () => {
      session.mouseLocked = locked()
      if (!locked()) clear()
    },
    options,
  )
  return {
    track() {
      if (enabled() && (locked() || pointer)) aim(locked() ? undefined : pointer)
    },
    dispose() {
      lifecycle.abort()
      clear()
      if (locked()) document.exitPointerLock()
    },
  }
}
