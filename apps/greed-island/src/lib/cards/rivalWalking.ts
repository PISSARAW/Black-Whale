import { planIslandWalk } from '../islandWalk'
import { bearing as actorHeading } from '../duel'
import { islandShelter } from '../islandShelter'
import { offset } from '../placeLayout'
import { distance, walkable, type Point } from '../terrain'
import type { Book } from './book'
import { rivalStops, roamingRivals, type RivalLife } from './rivalCircuit'
import { gameTime, type FieldProp } from './effects/state'

const paths = new Map<string, { points: Point[]; length: number } | null>()
const pace = 2.4
const stagger = 1_800

export const nextStop = (stop: number) => (stop + 1) % rivalStops.length

function stopPoint(stop: number, actor: number) {
  const { id, point } = rivalStops[stop]
  const origin = offset(point, actor === 0 ? -1.6 : 1.6, 0.9)
  const stand = (candidate: Point) => walkable(candidate, false) && (id !== '23' || !islandShelter(candidate))
  if (stand(origin)) return origin
  for (const radius of [0.6, 1.25, 2, 3.2, 4.5]) {
    for (let direction = 0; direction < 12; direction++) {
      const angle = direction * Math.PI / 6
      const candidate = offset(origin, Math.cos(angle) * radius, Math.sin(angle) * radius)
      if (stand(candidate)) return candidate
    }
  }
  return point
}

function pathFor(stop: number, actor: number) {
  const key = `${stop}:${actor}`
  if (!paths.has(key)) {
    const from = stopPoint(stop, actor)
    const to = stopPoint(nextStop(stop), actor)
    const detour = stop === 0 && actor === 1 ? stopPoint(3, actor) : undefined
    const first = planIslandWalk({ from, to: detour ?? to, bridgeOpen: false })
    const last = detour ? planIslandWalk({ from: detour, to, bridgeOpen: false }) : []
    const points = first && last && [from, ...first, ...last]
    const length = points?.slice(1).reduce((sum, point, index) => sum + distance(points[index], point), 0)
    paths.set(key, points && length ? { points, length } : null)
  }
  return paths.get(key)
}

export function rivalTravelTime(stop: number) {
  const paths = roamingRivals.map((_, actor) => pathFor(stop, actor))
  if (paths.some((path) => !path)) return
  const length = Math.max(...paths.map((path) => path?.length ?? 0))
  return Math.ceil(length / pace * 1000) + stagger
}

function travelPose(life: RivalLife, actor: number, time: number) {
  const path = pathFor(life.stop, actor)
  if (!path) return
  const covered = Math.min(path.length, Math.max(0, (time - life.since - actor * stagger) / 1000 * pace))
  if (covered >= path.length) {
    const point = stopPoint(nextStop(life.stop), actor)
    return { point, pose: { yaw: actorHeading(point, stopPoint(nextStop(life.stop), 1 - actor)),
      stride: covered, speed: 0, alert: false } }
  }
  let left = covered
  for (const [index, to] of path.points.slice(1).entries()) {
    const from = path.points[index]
    const length = distance(from, to)
    if (left > length || length === 0) { left -= length; continue }
    const ratio = left / length
    return {
      point: { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio },
      pose: { yaw: actorHeading(from, to), stride: covered, speed: covered > 0 ? pace : 0, alert: false },
    }
  }
}

export function rivalWalkPose(book: Book, id: string, now = Date.now()) {
  const actor = roamingRivals.findIndex((person) => person.id === id)
  const life = book.rivalLife
  if (!life || actor < 0 || book.rivalMoves[id]) return
  if (life.phase === 'walk') {
    const moving = travelPose(life, actor, gameTime(book.field, now))
    if (moving) return moving
  }
  const point = stopPoint(life.stop, actor)
  return {
    point,
    pose: { yaw: actorHeading(point, stopPoint(life.stop, 1 - actor)), stride: 0, speed: 0, alert: false },
  }
}

export function rivalSceneProps(props: FieldProp[], book: Book, now = Date.now()) {
  if (!book.rivalLife) return props
  return props.map((prop) => {
    const walking = prop.actor && rivalWalkPose(book, prop.actor, now)
    return walking ? { ...prop, point: walking.point } : prop
  })
}
