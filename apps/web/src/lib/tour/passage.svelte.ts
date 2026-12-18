import { DINING_VISIT_SPACES, DINING_VISIT_STAIR } from './diningVisit'
import type { AnimatedDoor } from './doorAnimator'
import type { BuiltTierView } from './TierView'
import type { Link, Vec2, Space } from './types'

const { passage, landing } = DINING_VISIT_SPACES
type Crossing = { link: Link; to: string }
type Phase = 'idle' | 'closing' | 'travel' | 'waiting' | 'opening'

/** Optional visit aid at the existing public stair, never a new map edge. */
export function liftDeck(found: Crossing | null) {
  if (!found || found.link.kind !== 'stair' || found.link.retractable) return null
  if (found.link.from !== passage || found.link.to !== landing) return null
  if (found.to === landing) return 5
  return found.to === passage ? 4 : null
}

export function liftStart(url: URL) {
  if (url.searchParams.get('route') !== 'lift' || url.searchParams.get('space') !== passage)
    return null
  return { at: [DINING_VISIT_STAIR[0] + 3, DINING_VISIT_STAIR[1]] as Vec2, heading: Math.PI / 2 }
}

interface Observer {
  at: Vec2
  eye: number
  yaw: number
  space: string | null
}

export function aimedDoor(deck: BuiltTierView | null, visitor: Observer) {
  let nearest: AnimatedDoor | null = null
  let reach = 5
  for (const room of deck?.rooms ?? []) {
    if (!room.mesh.visible || !room.doors) continue
    for (const door of room.doors.animatedDoors ?? []) {
      const d = facingDistance(door, visitor)
      if (d >= reach) continue
      nearest = door
      reach = d
    }
  }
  return nearest
}

function facingDistance(door: AnimatedDoor, { at, yaw, eye, space }: Observer) {
  if (!space || !door.rooms?.includes(space)) return Infinity
  if (eye < door.floor || eye > door.floor + door.height) return Infinity
  const dx = at[0] - door.center[0],
    dz = at[1] - door.center[1]
  const distance = Math.hypot(dx, dz)
  const forward = dx * Math.sin(yaw) + dz * Math.cos(yaw)
  return distance < 0.45 || forward > distance * (distance < 2 ? 0.3 : 0.72) ? distance : Infinity
}

export class Passage {
  phase = $state<Phase>('idle')
  deck = $state<number | null>(null)
  door = $state.raw<AnimatedDoor | null>(null)
  held = $state(false)
  destination = $state.raw<Space | undefined>()
  opening = $state(0)

  describe(spaces: Map<string, Space>, here?: string) {
    const id = this.door?.rooms?.find((room) => room !== here)
    this.destination = id ? spaces.get(id) : undefined
    this.opening = Math.round((this.door?.openProgress ?? 0) * 10) * 10
  }
  private elapsed = 0
  private crossing: Crossing | null = null
  private ride: Crossing | null = null

  get busy() {
    return this.phase !== 'idle'
  }

  offer(found: Crossing | null, door: AnimatedDoor | null) {
    if (this.busy) return
    this.crossing = found
    this.deck = liftDeck(found)
    this.door = this.deck ? null : door
    this.held = !!this.door?.held
  }

  activate() {
    if (this.busy) {
      if (this.phase !== 'opening') this.reset()
      return
    }
    if (this.deck && this.crossing) {
      this.ride = { ...this.crossing }
      this.enter('closing')
    } else if (this.door) {
      this.door.hold(!this.door.held)
      this.held = this.door.held
    }
  }

  private enter(phase: Phase) {
    this.elapsed = 0
    this.phase = phase
  }

  reset() {
    this.ride = null
    this.enter('idle')
    this.offer(null, null)
  }

  /** A cancelled trip must not complete when a deferred deck upload finishes. */
  pending(found: Crossing) {
    return this.phase === 'waiting' && this.ride === found
  }

  arrive() {
    this.enter('opening')
  }

  private stillHere(found: Crossing | null) {
    return !!found && !!this.ride && found.link === this.ride.link && found.to === this.ride.to
  }

  private advance(calm: boolean) {
    if (this.phase === 'closing' && (calm || this.elapsed >= 0.55)) this.enter('travel')
    if (this.phase !== 'travel' || (!calm && this.elapsed < 1.15)) return null
    this.enter('waiting')
    return this.ride
  }

  tick(found: Crossing | null, delta: number, calm: boolean): Crossing | null {
    if (!this.busy) return null
    this.elapsed += Math.max(0, delta)
    if (this.phase === 'opening') {
      if (calm || this.elapsed >= 0.55) this.reset()
      return null
    }
    if (!this.stillHere(found)) {
      this.reset()
      return null
    }
    return this.advance(calm)
  }
}
