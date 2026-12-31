import * as T from 'three'
import { theShip, spaceAt, type TierPlan } from '../../tour/blueprint'
import type { Space } from '@black-whale/scene-kit/tour/types'
import type { XY } from '../types'
import { smooth } from '../urban/approach'
import { deckChart, nearestSpace } from './shipPlan'
import { otherLevel, passages, roomsAround } from './shipWalk'
import type { Point } from './metres'
import type { Visitor } from './arrival'
import type { Eye } from './render'
import { shipFlight } from './shipFlight'
import { crossing } from './shipTransition'

export function navigation(scene: T.Scene, id: number, hull: T.Group) {
  const ship = theShip()
  let plan = ship.plans.get(id === 117 ? 'tier-2' : 'tier-1')!
  let outside = id === 115
  const chart = deckChart(scene)
  let rooms = roomsAround(scene)
  let flight: ReturnType<typeof shipFlight> | undefined
  // Independent plans can put the same landing at different coordinates.
  const returns = new Map<string, { space: Space; point: Point; arrival: Point }>()
  function reverseLanding(deck: TierPlan) {
    if (!current) return
    const route = returns.get(current.id + '/' + deck.tier.id)
    if (route && Math.hypot(visitor.x - route.arrival.x, visitor.z - route.arrival.z) < 1.5)
      return { point: route.point, space: route.space }
  }
  const ray = new T.Raycaster()
  let camera: T.PerspectiveCamera
  let visitor: Visitor
  let fade: ReturnType<typeof crossing>
  let fr = false
  let h = 5200
  let focus: Point | undefined
  let lastWheel = -Infinity
  let lastLink = ''
  let current: Space | undefined
  let diving = false
  let oldWalk = 0
  let ready = false
  let lastTime = 0
  const ground = new T.Plane(new T.Vector3(0, 1, 0), 0)
  function project([x, y]: XY, body = true) {
    ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), camera)
    if (body && h > 195) {
      const hit = ray.intersectObject(hull, true)[0]
      if (hit) {
        const { x, z, y } = hit.point
        const scale = Math.max(1, Math.min(3.9, 1 - y / 135))
        return { x: (x + 40) / scale - 12, z: z / scale, y }
      }
    }
    return ray.ray.intersectPlane(ground, new T.Vector3())
  }
  function hover(at: XY) {
    if (!ready || h < 9 || h > 185) return ''
    const point = project(at, false)
    if (!point) return ''
    const space = spaceAt(plan, [point.x, point.z])
    return space ? localName(space) : ''
  }
  function aim(at: XY, tap: boolean) {
    if (!ready || h < 8) return false
    const now = performance.now()
    const skip = !tap && now - lastWheel < 160
    lastWheel = now
    if (skip) return false
    const point = project(at)
    if (!point) return false
    if (h > 195 && point.y < -40) {
      const tier = Math.min(5, 2 + Math.floor((-point.y - 40) / 95))
      plan = ship.plans.get('tier-' + tier)!
    }
    const factor = h > 195 ? 0.34 : 1
    focus = { x: point.x * factor, z: point.z * factor }
    outside = false
    diving = true
    return true
  }
  function pan([x, y]: XY) {
    if (!ready || h < 9) return false
    const a = project([0.5, 0.5], false),
      b = project([0.5 + x, 0.5 + y], false)
    if (a && b) {
      const p = focus ?? visitor
      focus = {
        x: T.MathUtils.clamp(p.x + a.x - b.x, -157, 155),
        z: T.MathUtils.clamp(p.z + a.z - b.z, -88, 88),
      }
      outside = false
      diving = true
    }
    return true
  }
  function travel(next: TierPlan, point: Point, options: { direction: number; target?: Space }) {
    diving = false
    if (!options.direction) fade.capture(0)
    rooms.clear()
    plan = next
    outside = false
    focus = undefined
    Object.assign(visitor, rooms.land(plan, point, options.target))
    current = nearestSpace(plan, visitor)
    visitor.yaw = rooms.facing(current, visitor)
    lastLink = current.id
  }
  function stairs(next: TierPlan, destination: { point: Point; space: Space }, auto: boolean) {
    if (flight) return
    diving = false
    focus = undefined
    flight = shipFlight(
      scene,
      {
        plan,
        space: current ?? nearestSpace(plan, visitor),
        point: { ...visitor },
        rooms,
        yaw: visitor.yaw,
        auto,
        exterior: outside ? hull : undefined,
      },
      { plan: next, ...destination },
    )
    lastTime = performance.now()
  }
  function level(direction: number) {
    if (flight) return
    const deck = otherLevel(plan, direction)
    if (!deck) return
    const back = reverseLanding(deck)
    if (back && h < 3) return stairs(deck, back, true)
    const link = current && passages(current.id, visitor).find((l) => l.to.tierId === deck.tier.id)
    const point = link ? { x: link.at[0], z: link.at[1] } : { x: visitor.x, z: visitor.z }
    if (h < 3) return stairs(deck, { space: link?.to ?? nearestSpace(deck, point), point }, true)
    travel(deck, point, { direction })
  }
  function exterior() {
    diving = false
    if (outside) {
      travel(ship.plans.get('tier-1')!, visitor, { direction: 0 })
      return
    }
    fade.capture(0)
    rooms.clear()
    plan = ship.plans.get('tier-1')!
    current = undefined
    outside = true
    focus = undefined
    Object.assign(visitor, { x: -94, z: 47, yaw: Math.PI / 2 + 0.52 })
  }
  function through() {
    if (flight) {
      lastTime = performance.now()
      return flight.toggle()
    }
    if (!current) return exterior()
    const link = passages(current.id, visitor)[0]
    if (!link) return exterior()
    const next = ship.plans.get(link.to.tierId)!
    const [x, z] = link.at
    if (
      h < 3 &&
      next.tier.elevation !== plan.tier.elevation &&
      (link.stair || (next.tier.kind === 'deck' && plan.tier.kind === 'deck'))
    )
      return stairs(next, { point: { x, z }, space: link.to }, false)
    travel(
      next,
      { x, z },
      { direction: Math.sign(plan.tier.elevation - next.tier.elevation), target: link.to },
    )
  }
  function follow() {
    if (!current || visitor.walked === oldWalk) return
    oldWalk = visitor.walked
    const near = passages(current.id, visitor)[0]
    if (!near || near.distance > 2) lastLink = ''
    if (near && near.distance < 1 && lastLink !== current.id) through()
  }
  function settle(dt: number) {
    if (!focus) return
    const p = h < 30 ? rooms.land(plan, focus) : focus
    const t = h < 8 ? 1 : 1 - Math.exp(-dt * 12)
    visitor.x += (p.x - visitor.x) * t
    visitor.z += (p.z - visitor.z) * t
    if (h >= 30) return
    if (Math.hypot(p.x - visitor.x, p.z - visitor.z) < 0.06) {
      Object.assign(visitor, p)
      focus = undefined
    }
  }
  function enterDetail() {
    if (!current || !diving || h > 22 || focus) return
    diving = false
    const destination = passages(current.id, visitor).find(
      (l) => ship.plans.get(l.to.tierId)?.tier.parentSpaceId === current?.id,
    )
    if (!destination) {
      visitor.yaw = rooms.facing(current, visitor)
      return
    }
    const [x, z] = destination.at
    travel(
      ship.plans.get(destination.to.tierId)!,
      { x, z },
      { target: destination.to, direction: 0 },
    )
  }
  function returnToDeck() {
    if (!plan.tier.parentSpaceId || h < 40) return
    const parent = ship.spaces.get(plan.tier.parentSpaceId)!
    const link = ship.links.find(
      (l) => l.from === parent.id && ship.spaces.get(l.to)?.tierId === plan.tier.id,
    )
    if (!link) return
    travel(
      ship.plans.get(parent.tierId)!,
      { x: link.at[0], z: link.at[1] },
      { direction: 0, target: parent },
    )
  }
  function updateInterior() {
    if (outside) return
    const space = spaceAt(plan, [visitor.x, visitor.z])
    current = space ?? nearestSpace(plan, visitor)
    if (h > 45) return rooms.clear()
    enterDetail()
    if (!focus && !rooms.accept(plan, visitor)) Object.assign(visitor, rooms.land(plan, visitor))
    rooms.nearby(plan, current, visitor)
    rooms.show(h, visitor)
    if (h < 3) follow()
  }
  function climb(dt: number) {
    if (!flight) return
    const step = flight.advance(visitor, dt)
    if (!step.arrived && !step.back && h < 4) return step
    const arrived = step.arrived
    const pool = flight.finish(visitor, arrived)
    if (pool) {
      if (current)
        returns.set(flight.end.space.id + '/' + plan.tier.id, {
          space: current,
          point: flight.start,
          arrival: { x: visitor.x, z: visitor.z },
        })
      outside = false
      rooms = pool
      plan = flight.end.plan
      current = flight.end.space
      lastLink = current.id
    } else if (h >= 4) Object.assign(visitor, flight.start)
    oldWalk = visitor.walked
    flight = undefined
  }
  function frame(cam: T.PerspectiveCamera, v: Eye) {
    const time = performance.now()
    const elapsed = Math.max(0, (time - lastTime) / 1000)
    lastTime = time
    camera = cam
    ready = true
    h = v.height
    // Automatic travel follows elapsed time even on slow GPUs. Limit the
    // catch-up after a suspended tab, and keep camera smoothing independent.
    const step = climb(Math.min(elapsed, 0.75))
    if (!step) {
      returnToDeck()
      settle(Math.min(elapsed, 0.06))
      updateInterior()
    }
    chart.show(plan, h, fr)
    const top = smooth(7, 28, h)
    cam.position.set(visitor.x, h + (step?.height ?? 0), visitor.z)
    const yaw = Math.atan2(Math.sin(visitor.yaw - Math.PI), Math.cos(visitor.yaw - Math.PI))
    cam.rotation.set(
      -T.MathUtils.lerp(v.pitch + (step?.pitch ?? 0), Math.PI / 2, top),
      yaw * (1 - top),
      v.roll,
      'YXZ',
    )
  }
  function localName(s: { name: string; nameFr: string }) {
    return fr ? s.nameFr : s.name
  }
  function stairAction(auto: boolean) {
    if (auto) return 'Pause'
    return fr ? 'Marche automatique' : 'Auto walk'
  }
  function status() {
    const space = outside ? undefined : current
    const tier = localName(plan.tier)
    if (flight)
      return {
        title:
          tier + ' · ' + (fr ? 'Escalier vers ' : 'Stairs to ') + localName(flight.end.plan.tier),
        source: 'stairs/' + plan.tier.id + '/' + flight.end.plan.tier.id,
        inside: true,
        link: stairAction(flight.auto),
        outside: false,
        up: false,
        down: false,
      }
    const next = space && passages(space.id, visitor)[0]?.to
    return {
      title: space ? tier + ' · ' + localName(space) : '',
      source: space ? 'tour/' + space.id : 'voyage/black-whale',
      inside: !!space && !space.openAir,
      link: next ? localName(next) : '',
      outside,
      up: !!otherLevel(plan, -1),
      down: !!otherLevel(plan, 1),
    }
  }
  return {
    bind(v: Visitor, renderer: T.WebGLRenderer, cam: T.PerspectiveCamera) {
      visitor = v
      fade = crossing(renderer, scene, cam)
    },
    setLanguage(value: boolean) {
      fr = value
    },
    hover,
    aim,
    pan,
    level,
    through,
    frame,
    status,
    get outside() {
      return outside && !flight
    },
    manual() {
      flight?.manual()
    },
    accepts(p: Point) {
      if (flight) return flight.accepts(p)
      return !focus && rooms.accept(plan, p)
    },
    after() {
      fade.paint()
    },
    dispose() {
      flight?.finish(visitor, false)
      rooms.clear()
      chart.dispose()
      fade?.dispose()
    },
  }
}
export type DeckNavigation = ReturnType<typeof navigation>
