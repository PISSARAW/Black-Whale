import { crowdShadows } from './crowdShadows'
import { crowdEchoes, type Echo } from './nenEchoes'
import { TourFoley, type SoundFrame } from './tourFoley'
import type * as Three from 'three'
import type { TierPlan } from './blueprint'
import type { TourWorld } from './hatsu'
import type { QualityTier } from './quality'
import type { BuiltTierView } from './TierView'
import type { Vec2 } from './types'
import { crowdCircuits, passengerAt, type Circuit, type Passenger } from './crowdFlow'
import { CrowdFigures } from './crowdFigures'

export interface CrowdFrame {
  field?: { radius: number; floor: number; pressure: boolean; receive?: (e: Echo[]) => void }
  sound?: Pick<SoundFrame, 'eye' | 'room' | 'heading' | 'pitch' | 'extras' | 'phase'> & {
    live: boolean
  }
  enabled: boolean
  visitor: Vec2
  delta: number
  calm: boolean
  plan: TierPlan
  deck: BuiltTierView | null
  world: Pick<TourWorld, 'emptied' | 'shut' | 'isolated'>
  actors: Record<string, { root: Three.Group } | undefined>
}

export const crowdLimit = (tier: QualityTier) => (tier === 'low' ? 12 : 22)

function braces(frame: CrowdFrame, person: Passenger) {
  return frame.field?.pressure && person.room === frame.sound?.room?.id && person.distance < 6
}

function available(frame: CrowdFrame, id: string) {
  const { world, deck } = frame
  if (world.emptied.includes(id) || world.shut.includes(id) || world.isolated?.spaceId === id)
    return false
  return !!deck?.rooms.some((r) => r.spaceId === id && r.mesh.visible)
}

function overlaps(person: Passenger, bodies: Three.Vector3[]) {
  return bodies.some(
    (p) =>
      Math.abs(p.y - person.floor) < 2 && Math.hypot(person.at[0] - p.x, person.at[1] - p.z) < 0.86,
  )
}

/** Ambient extras never enter the canonical cast, targeting or navigation graph. */
export class CrowdView {
  private paths: Circuit[] = []
  private plan?: TierPlan
  private seconds = 0
  private figures?: CrowdFigures
  private shadows?: ReturnType<typeof crowdShadows>
  private limit: number
  private readonly foley = new TourFoley()
  count = 0

  constructor(
    private THREE: typeof Three,
    private scene: Three.Scene,
    tier: QualityTier,
  ) {
    this.limit = crowdLimit(tier)
  }

  private sinceSweep = Infinity
  private sweeping = false
  private sweep(frame: CrowdFrame, passengers: Passenger[]) {
    const field = frame.field
    if (!field?.receive) return
    if (!field.radius || !frame.enabled) {
      if (this.sweeping) field.receive([])
      this.sweeping = false
      return
    }
    this.sinceSweep += frame.delta
    if (this.sweeping && this.sinceSweep < 0.12) return
    this.sweeping = true
    this.sinceSweep = 0
    field.receive(
      crowdEchoes(passengers, { at: frame.visitor, floor: field.floor, radius: field.radius }),
    )
  }
  update(frame: CrowdFrame) {
    const passengers = this.paint(frame) ?? []
    if (passengers.length && this.limit === crowdLimit('high'))
      this.shadows ??= crowdShadows(this.THREE, this.scene, this.limit)
    this.shadows?.update(passengers)
    this.sweep(frame, passengers)
    if (frame.sound)
      this.foley.update({
        ...frame.sound,
        enabled: frame.enabled && frame.sound.live,
        plan: frame.plan,
        deck: frame.deck,
        actors: frame.actors,
        passengers,
      })
  }

  private paint(frame: CrowdFrame) {
    this.figures?.clear()
    this.count = 0
    if (!frame.enabled) return
    if (frame.plan !== this.plan) {
      this.plan = frame.plan
      this.paths = crowdCircuits(frame.plan)
    }
    if (!this.paths.length) return
    if (!frame.calm) this.seconds += Math.max(0, frame.delta)
    const people = this.nearby(frame)
    if (!people.length) return
    this.figures ??= new CrowdFigures(this.THREE, this.scene, this.limit)
    const rendered = people.filter((person) =>
      this.figures!.draw(person, frame.calm, braces(frame, person)),
    )
    this.count = rendered.length
    return rendered
  }

  private nearby(frame: CrowdFrame) {
    const people: Passenger[] = []
    const bodies: Three.Vector3[] = []
    for (const actor of Object.values(frame.actors)) {
      if (actor?.root.visible) bodies.push(actor.root.position)
    }
    const step = { seconds: this.seconds, visitor: frame.visitor }
    for (const path of this.paths) {
      if (!available(frame, path.spaceId)) continue
      for (let i = 0; i < path.count; i++) {
        const person = passengerAt(path, i, step)
        if (person.distance < 0.7 || person.distance > 38 || overlaps(person, bodies)) continue
        people.push(person)
      }
    }
    return people.sort((a, b) => a.distance - b.distance).slice(0, this.limit)
  }

  dispose() {
    this.shadows?.dispose()
    this.shadows = undefined
    this.figures?.dispose()
    this.figures = undefined
    this.paths = []
    this.plan = undefined
    this.count = 0
  }
}
