import { moveForSlot } from '@black-whale/clash/movesets'
import type { FighterId, MoveAction, MoveSlot } from '@black-whale/clash/types'
import type { BodyZone } from '../combat/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

/** Where the first-person player is pushing relative to the camera, which faces the duel. */
export type ArenaDirection = 'forward' | 'back' | null

export interface ArenaMoveInput {
  fighterId: FighterId
  action: MoveAction
  direction: ArenaDirection
  /** Zone under the crosshair: aiming at the legs is Clash's "down". */
  aimed: BodyZone
  airborne?: boolean
}

/**
 * Clash's command grammar in first person. Forward and back come from the
 * movement keys; "down" is aiming low, because Arena has no crouch. Air moves
 * stay out until Arena has a jump. A variant the fighter does not own falls
 * back to the neutral command, as Clash does.
 */
export function arenaMoveSlot(input: ArenaMoveInput): MoveSlot {
  const slot = preferredSlot(input)
  if (moveForSlot(input.fighterId, slot)) return slot
  return neutralSlot(input.action)
}

function preferredSlot({ action, direction, aimed, airborne = false }: ArenaMoveInput): MoveSlot {
  if (action === 'throw' || action === 'finisher') return action
  if (airborne && action !== 'special') return action === 'light' ? 'airLight' : 'airHeavy'
  const low = aimed === 'legs'
  if (action === 'special') return specialSlot(direction, low)
  return normalSlot(action, { direction, low })
}

function specialSlot(direction: ArenaDirection, low: boolean): MoveSlot {
  if (low) return 'downSpecial'
  if (direction === 'forward') return 'forwardSpecial'
  return direction === 'back' ? 'backSpecial' : 'neutralSpecial'
}

function normalSlot(
  action: 'light' | 'heavy',
  { direction, low }: { direction: ArenaDirection; low: boolean },
): MoveSlot {
  const light = action === 'light'
  if (low) return light ? 'lowLight' : 'lowHeavy'
  if (direction === 'forward') return light ? 'forwardLight' : 'forwardHeavy'
  if (direction === 'back' && !light) return 'backHeavy'
  return light ? 'standingLight' : 'standingHeavy'
}

function neutralSlot(action: MoveAction): MoveSlot {
  if (action === 'special') return 'neutralSpecial'
  if (action === 'heavy') return 'standingHeavy'
  if (action === 'light') return 'standingLight'
  return action
}

const FORWARD_CODES = new Set(['KeyW', 'KeyZ', 'ArrowUp'])
const BACK_CODES = new Set(['KeyS', 'ArrowDown'])
const LEFT_CODES = new Set(['KeyA', 'KeyQ', 'ArrowLeft'])
const RIGHT_CODES = new Set(['KeyD', 'ArrowRight'])
const DIRECTION_CODES = new Set([...FORWARD_CODES, ...BACK_CODES, ...LEFT_CODES, ...RIGHT_CODES])

/** Tracks the held forward/back keys; the movement itself stays with the Tour scene. */
export function createHeldDirection() {
  const held = new Set<string>()
  let stick: Vec2 | null = null
  function axis(positive: Set<string>, negative: Set<string>, analog: number) {
    const down = (codes: Set<string>) => [...held].some((code) => codes.has(code))
    return Number(down(positive)) - Number(down(negative)) + analog
  }
  const forwardAxis = () => axis(FORWARD_CODES, BACK_CODES, stick?.[1] ?? 0)
  return {
    down(code: string) {
      if (DIRECTION_CODES.has(code)) held.add(code)
    },
    up(code: string) {
      held.delete(code)
    },
    clear() {
      held.clear()
      stick = null
    },
    setStick(value: Vec2 | null) {
      stick = value
    },
    current(): ArenaDirection {
      const advance = forwardAxis()
      if (Math.abs(advance) < 0.2) return null
      return advance > 0 ? 'forward' : 'back'
    },
    vector(heading: number, fallback: 'still' | 'back' = 'still'): Vec2 {
      const advance = forwardAxis()
      const strafe = axis(RIGHT_CODES, LEFT_CODES, stick?.[0] ?? 0)
      const resolvedAdvance = advance === 0 && strafe === 0 && fallback === 'back' ? -1 : advance
      const x = -Math.sin(heading) * resolvedAdvance + Math.cos(heading) * strafe
      const y = -Math.cos(heading) * resolvedAdvance - Math.sin(heading) * strafe
      const length = Math.hypot(x, y)
      if (length === 0) return [0, 0]
      const normalisedX = x / length
      const normalisedY = y / length
      return [
        Math.abs(normalisedX) < Number.EPSILON ? 0 : normalisedX,
        Math.abs(normalisedY) < Number.EPSILON ? 0 : normalisedY,
      ]
    },
  }
}
