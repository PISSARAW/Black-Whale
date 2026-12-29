import type { Vector2 } from 'three'
import { TAP_SLOP } from '$lib/tour/sceneOptics'
import type { VisitWalk } from '$lib/tour/visitWalk.svelte'

interface Input {
  walk?: VisitWalk
  touch: () => void
  stick: () => number | null
  look: (dx: number, dy: number) => void
  aim: (x: number, y: number) => Vector2
  take: (aim: Vector2) => boolean
  cast: () => void
  aiming: () => boolean
  canWalk: () => boolean
  sound: () => void
  locked: () => boolean
  lock: () => void
  reticle: Vector2
  castOnDown: () => boolean
  lockedShot: () => boolean
}

// Keep the joystick's owner separate from the finger that aims. A synthetic
// mouse pair after a tap must never trigger a second cast or start a walk.
export function sceneGestures(input: Input) {
  let touchedAt = -Infinity
  let dragging = false
  let finger: Touch | null = null
  let travelled = 0
  let cursor: Vector2 | null = null
  const synthetic = () => performance.now() - touchedAt < 700
  function reset() {
    dragging = false
    finger = null
    input.walk?.cancel()
  }
  function mouseMove(e: MouseEvent) {
    if (synthetic() || !Number.isFinite(e.movementX)) return
    input.walk?.drag(e)
    if (!input.locked()) cursor = input.aim(e.clientX, e.clientY)
    if (input.locked() || dragging) input.look(e.movementX, e.movementY)
  }
  function mouseDown(e: MouseEvent) {
    if (synthetic()) return
    if (input.lockedShot()) return input.cast()
    cursor = input.locked() ? input.reticle : input.aim(e.clientX, e.clientY)
    if (input.take(cursor)) return
    if (input.castOnDown()) return input.cast()
    dragging = true
    if (!input.walk || input.aiming() || input.locked()) return input.lock()
    input.sound()
    input.walk.down(e)
  }
  function mouseUp() {
    if (dragging && cursor && input.canWalk()) input.walk?.up(cursor)
    dragging = false
  }
  function touchStart(event: TouchEvent) {
    input.touch()
    input.sound()
    touchedAt = performance.now()
    if (finger) return
    finger = Array.from(event.changedTouches).find((t) => t.identifier !== input.stick()) ?? null
    travelled = 0
  }
  const changed = (e: TouchEvent) =>
    Array.from(e.changedTouches).find((t) => t.identifier === finger?.identifier)
  function touchMove(event: TouchEvent) {
    touchedAt = performance.now()
    const next = changed(event)
    if (!next || !finger) return
    const dx = next.clientX - finger.clientX,
      dy = next.clientY - finger.clientY
    travelled += Math.hypot(dx, dy)
    input.look(dx * 1.6, dy * 1.6)
    finger = next
  }
  function touchEnd(event: TouchEvent) {
    touchedAt = performance.now()
    const end = changed(event)
    if (!end) return
    finger = null
    if (travelled >= TAP_SLOP) return
    const aim = input.aim(end.clientX, end.clientY)
    if (input.take(aim)) return
    if (input.aiming()) input.cast()
    else if (input.canWalk() && input.stick() === null) input.walk?.tap(aim)
  }
  function touchCancel(e: TouchEvent) {
    if (changed(e)) finger = null
  }
  return {
    reset,
    handlers: { mouseMove, mouseDown, mouseUp, touchStart, touchMove, touchEnd, touchCancel },
  }
}
