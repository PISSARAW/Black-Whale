import type { TierPlan } from '$lib/tour/blueprint'
import { floorOf, spaceAt } from '$lib/tour/blueprint'
import { reachOf, solidById, solidNow, walksThroughWalls } from '$lib/tour/hatsu'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'

export function createFilaments(
  session: Pick<SceneSession, 'host' | 'view' | 'visitor' | 'levels'>,
) {
  const { host, view, levels, visitor } = session
  const threadMaterial = new host.THREE.LineBasicMaterial({
    color: 0xdd77b7,
    transparent: true,
    opacity: 0.9,
    depthTest: false,
  })
  const threadGeometry = new host.THREE.BufferGeometry()
  threadGeometry.setAttribute('position', new host.THREE.BufferAttribute(new Float32Array(6), 3))
  const thread = new host.THREE.Line(threadGeometry, threadMaterial)
  thread.visible = false
  thread.frustumCulled = false
  thread.renderOrder = 3
  view.scene.add(thread)

  let arc: { to: Vec2; height: number; from: Vec2; span: number; through: number } | null = null

  /**
   * Bungee Gum, which is the one technique that is visibly attached to you.
   *
   * Rubber and gum: what Hisoka sets on a thing stays joined to his hand
   * until he pulls it in, so the walk draws the join — a pink strand out of
   * the visitor to whatever the gum is stuck to, slack, and wobbling the way
   * an elastic does. Twenty segments, because a straight line is a wire.
   */
  const GUM_SEGMENTS = 24
  const gumMaterial = new host.THREE.LineBasicMaterial({
    color: 0xff7ec8,
    transparent: true,
    opacity: 0.9,
    depthTest: false,
  })
  const gumGeometry = new host.THREE.BufferGeometry()
  gumGeometry.setAttribute(
    'position',
    new host.THREE.BufferAttribute(new Float32Array(GUM_SEGMENTS * 3), 3),
  )
  const gum = new host.THREE.Line(gumGeometry, gumMaterial)
  gum.visible = false
  gum.frustumCulled = false
  gum.renderOrder = 3
  view.scene.add(gum)

  /**
   * Draws the gum where it is stuck, or takes it off the screen.
   *
   * Two far ends and one strand, because there is one strand: the filament
   * out of the wrist is stuck to a thing or to a person, never both, and
   * ch. 39 draws the same pink line either way. The person wins when both
   * are somehow set, because a body is the one of the two that walks off —
   * a strand left drawn to the cabinet while Machi carried the other end
   * away would be drawing the wrong end of the ability.
   */
  function syncGum(seconds: number) {
    const solid = host.options.world.gum
      ? solidById(host.options.ship, host.options.world, host.options.world.gum.solidId)
      : null
    const stuck =
      host.options.gumOn ??
      (solid
        ? { spaceId: solid.spaceId, at: solidNow(solid, host.options.world.solids[solid.id]).at }
        : null)
    const room = stuck ? host.options.ship.spaces.get(stuck.spaceId) : null
    const plan = room ? host.options.ship.plans.get(room.tierId) : null
    if (!stuck || !room || !plan) {
      gum.visible = false
      return
    }
    const at = stuck.at
    const end = new host.THREE.Vector3(at[0], floorOf(room, plan.tier) + 0.9, at[1])
    // Out of the hand rather than out of the eye: thirty centimetres down
    // and to the right, the way the night-light is worn.
    const start = new host.THREE.Vector3(
      view.camera.position.x + Math.cos(visitor.yaw) * 0.35,
      view.camera.position.y - 0.45,
      view.camera.position.z - Math.sin(visitor.yaw) * 0.35,
    )
    const line = gumGeometry.attributes.position as import('three').BufferAttribute
    const sag = Math.min(1.6, start.distanceTo(end) * 0.12)
    for (let i = 0; i < GUM_SEGMENTS; i++) {
      const along = i / (GUM_SEGMENTS - 1)
      // A catenary to hang it, and a standing wave along it so the strand
      // reads as rubber under tension rather than as a rope.
      const wobble = Math.sin(along * 7 + seconds * 5) * 0.12 * Math.sin(along * Math.PI)
      line.setXYZ(
        i,
        start.x + (end.x - start.x) * along + wobble,
        start.y + (end.y - start.y) * along - Math.sin(along * Math.PI) * sag,
        start.z + (end.z - start.z) * along + wobble,
      )
    }
    line.needsUpdate = true
    gum.visible = true
  }
  /** How much of the arc the visitor is riding, added to the eye this frame. */
  let swingRise = 0

  function clearReach(plan: TierPlan, unitX: number, unitY: number) {
    let reach = reachOf(host.options.world.body)
    if (!walksThroughWalls(host.options.world)) {
      for (const wall of plan.walls) {
        const dx = wall.end[0] - wall.start[0]
        const dy = wall.end[1] - wall.start[1]
        const denominator = unitX * dy - unitY * dx
        if (Math.abs(denominator) < 1e-9) continue

        const ox = wall.start[0] - visitor.pointer[0]
        const oy = wall.start[1] - visitor.pointer[1]
        const t = (ox * dy - oy * dx) / denominator
        const u = (ox * unitY - oy * unitX) / denominator

        if (t > 0 && t < reach && u >= 0 && u <= 1) {
          reach = t - 0.1
        }
      }
    }
    return reach
  }
  /**
   * Throws the thread down the reticle and takes hold as far along it as
   * the ship allows.
   *
   * Not at the middle of a room, and not even at the end of the room being
   * looked at: at the last walkable point of the ray, wherever that is and
   * through however many doorways. This is what makes it a way of getting
   * about rather than a single trick — swung to the far end of a room, the
   * next throw goes out through its door and down the corridor, because the
   * ray is followed until the floor under it runs out. A thread that took
   * hold of the room you had just landed in the middle of was a thread with
   * nowhere left to pull you, which is why it only ever worked once.
   */
  function throwThread() {
    // The deck as Nen leaves it, which is the one the thread is thrown
    // across: a room the chain has shut has no doorway to go through.
    const plan = levels.activePlan ?? host.options.ship.plans.get(visitor.currentTierId)
    if (!plan) return
    const sin = Math.sin(visitor.yaw)
    const cos = Math.cos(visitor.yaw)

    // Walked along the ray a step at a time, through whatever doorways it
    // passes: the first step standing on no floor at all is the wall the
    // thread would have hit, and the one before it is where it takes hold.
    //
    // What is down the reticle is deliberately not consulted. A thread that
    // took hold of the nearest thing was a thread that, having pulled you to
    // it, had nothing left to pull you to — you landed beside a table, the
    // table was two metres off, and the throw was refused. That, and not the
    // room's middle, was the last of "it only works once".
    let to: Vec2 | null = null
    let landing: Space | null = null

    const unitX = -sin
    const unitY = -cos
    const reach = clearReach(plan, unitX, unitY)
    const step = 1.5
    for (let metres = step; metres <= reach + step; metres += step) {
      const d = Math.min(metres, reach)
      const point: Vec2 = [visitor.pointer[0] + unitX * d, visitor.pointer[1] + unitY * d]
      const room = spaceAt(plan, point)
      if (!room) break
      to = point
      landing = room
      if (d === reach) break
    }
    if (!to) return

    // How far it actually went, which is not how far it could have: the
    // wall the ray met, or the floor running out, is what settled it.
    const thrown = Math.hypot(to[0] - visitor.pointer[0], to[1] - visitor.pointer[1])
    // A thread thrown at your own feet is a thread, and nothing else.
    if (thrown < 2) return
    const target = landing ?? spaceAt(plan, to)
    arc = {
      to,
      height: (target ? floorOf(target, plan.tier) : visitor.ground) + 1.4,
      from: visitor.pointer,
      // A swing is a swing whatever the distance: about sixteen metres a
      // second of ground, which crosses the promenade in a couple of arcs.
      span: Math.max(0.35, thrown / 16),
      through: 0,
    }
  }

  /** Rides the arc, and drops the thread at the end of it. */
  function ridTheThread(
    delta: number,
    loose: import('@black-whale/scene-kit/tour/types').WallSegment[] = [],
  ) {
    swingRise = 0
    if (!arc) {
      thread.visible = false
      return
    }
    arc.through = Math.min(1, arc.through + delta / arc.span)
    const eased = 1 - (1 - arc.through) ** 2
    const target: Vec2 = [
      arc.from[0] + (arc.to[0] - arc.from[0]) * eased,
      arc.from[1] + (arc.to[1] - arc.from[1]) * eased,
    ]
    // Ridden through the deck as Nen leaves it, not through it: a swing
    // ending inside a bulkhead was the one thing the thread could do that
    // walking could not.
    const walked = levels.activePlan ?? host.options.ship.plans.get(visitor.currentTierId)
    visitor.pointer = walked
      ? visitor.surfaces.move(walked, {
          from: visitor.pointer,
          to: target,
          extras: [...loose, ...host.options.collisionWalls],
          ghost: walksThroughWalls(host.options.world),
        })
      : target
    // Up and over: the rise is what makes it a swing rather than a winch.
    swingRise = Math.sin(arc.through * Math.PI) * 2.2

    const line = threadGeometry.attributes.position as import('three').BufferAttribute
    line.setXYZ(0, view.camera.position.x, view.camera.position.y - 0.4, view.camera.position.z)
    line.setXYZ(1, arc.to[0], arc.height, arc.to[1])
    line.needsUpdate = true
    thread.visible = true

    if (arc.through >= 1) arc = null
  }
  return {
    threadMaterial,
    threadGeometry,
    get arc() {
      return arc
    },
    gumMaterial,
    gumGeometry,
    syncGum,
    get swingRise() {
      return swingRise
    },
    throwThread,
    ridTheThread,
  }
}
