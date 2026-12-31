import { stickVector } from '$lib/tour/navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
export function tourStick(onChange?: (value: Vec2 | null) => void) {
  /**
   * The virtual joystick, as a vector inside the unit circle: `x` to the right,
   * `z` forward. The keyboard's held keys deliberately stay out of Svelte's
   * reactivity; this one cannot, because the knob is drawn from it.
   */
  let stick = $state<Vec2 | null>(null)
  let stickBase = $state<HTMLDivElement | null>(null)
  /** Which finger has the stick, so a second one looking around cannot steal it. */
  let stickFinger: number | null = null

  /** How hard the stick is being pushed, for the ring that says it is running. */
  const push = $derived(stick ? Math.hypot(stick[0], stick[1]) : 0)

  const setStick = (finger: Touch) => {
    const base = stickBase?.getBoundingClientRect()
    if (!base) return
    stick = stickVector(
      finger.clientX - (base.left + base.width / 2),
      finger.clientY - (base.top + base.height / 2),
    )
    onChange?.(stick)
  }

  const gripStick = (event: TouchEvent) => {
    const finger = event.changedTouches[0]
    if (!finger || stickFinger !== null) return
    stickFinger = finger.identifier
    setStick(finger)
  }

  const dragStick = (event: TouchEvent) => {
    for (const finger of Array.from(event.changedTouches)) {
      if (finger.identifier === stickFinger) setStick(finger)
    }
  }

  const reset = () => {
    stickFinger = null
    stick = null
    onChange?.(null)
  }
  const dropStick = (event: TouchEvent) => {
    for (const finger of Array.from(event.changedTouches)) {
      if (finger.identifier !== stickFinger) continue
      reset()
    }
  }
  return {
    reset,
    gripStick,
    dragStick,
    dropStick,
    get stick() {
      return stick
    },
    get push() {
      return push
    },
    get finger() {
      return stickFinger
    },
    get base() {
      return stickBase
    },
    set base(node: HTMLDivElement | null) {
      stickBase = node
    },
  }
}
