import type { TierPlan } from '$lib/tour/blueprint'
import { entrySpace, floorOf, spaceAt } from '$lib/tour/blueprint'
import { solidNow } from '$lib/tour/hatsu'
import { walkFrameDelta } from '$lib/tour/walkPose'
import type { SceneSession } from './session'
import { createPreparation } from './preparation'
import { createCadence } from './cadence'
import { createMovement } from './movement'
import { createCameraStep } from './camera'
import { createHandPose } from './handPose'
import { createEffects } from './effects'
import { createRoomFrame } from './roomFrame'
import { createArrivals } from './arrivals'
import { createReticle } from './reticle'
import { createPaint } from './paint'

export interface FrameTime {
  now: number
  frameStarted: number
  delta: number
  clock: number
  visualClock: number
  plan: TierPlan
}
export function createFrameLoop(session: SceneSession) {
  const { host, time, visitor, archery, view } = session

  const preparation = createPreparation(session)
  const cadence = createCadence(session)
  const move = createMovement(session)
  const camera = createCameraStep(session)
  const pose = createHandPose(session)
  const effects = createEffects(session)
  const room = createRoomFrame(session)
  const arrived = createArrivals(session)
  const reticle = createReticle(session)
  const paint = createPaint(session)
  function puppet() {
    if (host.options.world.puppet) {
      time.puppeteer = {
        tierId: visitor.currentTierId,
        at: visitor.pointer,
        yaw: visitor.yaw,
        pitch: visitor.pitch,
        ground: visitor.ground,
      }
      const hold = host.options.world.solids[host.options.world.puppet]
      const structure =
        host.options.ship.structures.find((s) => s.id === host.options.world.puppet) ||
        host.options.world.copies.find((c) => c.id === host.options.world.puppet)
      if (structure) {
        const nowPos = solidNow(structure, hold)
        const space = host.options.ship.spaces.get(structure.spaceId)
        if (space && space.tierId !== visitor.currentTierId) {
          visitor.loadTier(space.tierId, nowPos.at)
        } else {
          visitor.pointer = nowPos.at
          const activePlan = host.options.ship.plans.get(visitor.currentTierId)
          if (activePlan) {
            visitor.ground = floorOf(
              spaceAt(activePlan, visitor.pointer) ?? entrySpace(activePlan),
              activePlan.tier,
            )
          }
        }
      }
    }
  }
  function restore() {
    if (!time.puppeteer) return
    if (time.puppeteer.tierId !== visitor.currentTierId) {
      visitor.loadTier(time.puppeteer.tierId, time.puppeteer.at)
    } else {
      visitor.pointer = time.puppeteer.at
    }
    visitor.yaw = time.puppeteer.yaw
    visitor.pitch = time.puppeteer.pitch
    visitor.ground = time.puppeteer.ground
    time.puppeteer = null
  }
  function syncPuppet() {
    if (host.options.world.puppet !== time.puppetId) {
      if (host.options.world.puppet) puppet()
      else restore()
      time.puppetId = host.options.world.puppet
    }
  }
  function begin(now: number): FrameTime | undefined {
    const frameStarted = performance.now()
    if (host.options.laplace) host.options.laplace.ready = true
    const frameDelta = walkFrameDelta(time.previous, now)
    time.previous = now
    if (visitor.photographing) return
    const elapsed = host.options.laplace?.phase === 'vision' ? host.options.laplace.elapsed : null
    time.stepLaplace(frameDelta, now / 1000)
    const delta =
      elapsed === null ? frameDelta : Math.max(0, host.options.laplace!.elapsed - elapsed)
    archery.stepGrimmel(delta)
    syncPuppet()
    const plan = host.options.ship.plans.get(visitor.currentTierId)
    if (!plan) return

    const clock =
      host.options.laplace?.clock(now / 1000) ?? now / 1000 - view.hatsuEffects.rewindOffset
    // Canon state keeps advancing, but decorative cycles do not. A fixed
    // phase preserves the information carried by every manifestation
    // without leaving birds orbiting, marks pulsing or dust swimming when
    // the operating system asks for less movement.
    const visualClock = host.reducedMotion ? 0 : clock
    return { now, frameStarted, delta, plan, clock, visualClock }
  }
  function tick(now: number) {
    const timing = begin(now)
    if (!timing) return
    preparation(timing)
    cadence(timing)
    const motion = move(timing)
    if (!motion) return
    const shot = camera(timing, motion)
    const hands = pose(timing, motion, shot)
    effects(timing, motion, shot)
    const location = room(timing, motion, shot)
    if (!location || arrived(timing, motion, location)) return
    reticle()
    paint(timing, motion, { room: location, shot, hands })
  }
  return { tick }
}
