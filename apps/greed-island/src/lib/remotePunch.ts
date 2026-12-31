import { aspect, type Point } from '@black-whale/island-kit/geography'
import type { Book } from './cards/book'
import type { FieldProp } from './cards/effects/state'
import type { Expedition } from './island'
import { castHatsu, type Hatsu, type NenCast } from './nenHatsu'
import { distance, walkable, walkDirect } from './terrain'
import { coastDistance, lakeDistance } from './terrainField'
import { inDistrictWater } from '@black-whale/island-kit/atlasDistricts'
import { onDock } from './portDock'
import { REMOTE_PUNCH_RISE_FRAMES } from '@black-whale/clash/remotePunchTiming'

export const floorStrikeAt = 0.16
export const fistEmergesAt = 0.36
const contactAt = fistEmergesAt + REMOTE_PUNCH_RISE_FRAMES / 60
const contactDeadline = fistEmergesAt + 0.24
export const recoilDuration = 0.72
const reach = 8
const hitRadius = 0.9

type Aim = { hatsu: Hatsu; expedition: Expedition; yaw: number; props: readonly FieldProp[] }
type ImpactFrame = {
  cast?: NenCast
  props: FieldProp[]
  book: Book
  time: number
  bridgeOpen: boolean
}
type Recoil = { key: number; at: number; shift: Point; yaw: number }
export type CyclopsRecoil = Pick<Recoil, 'key' | 'yaw'> & { age: number }

function isCyclops(prop: FieldProp) {
  return prop.wild && prop.id === '527'
}

function hasGround(point: Point) {
  return (
    onDock(point) ||
    (coastDistance(point) > 0.35 && lakeDistance(point) < -0.5 && !inDistrictWater(point))
  )
}

function groundConnects(from: Point, to: Point) {
  const steps = Math.max(1, Math.ceil(distance(from, to) / 0.28))
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    if (!hasGround({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }))
      return false
  }
  return true
}

function aimedCyclops({ expedition, props, yaw }: Aim) {
  const from = expedition.position
  const forward = Math.sin(yaw)
  const depth = Math.cos(yaw)
  return props.filter(isCyclops).find(({ point }) => {
    const dx = point.x - from.x
    const dz = (point.y - from.y) / aspect
    return (
      dx * forward + dz * depth > 0 &&
      distance(from, point) <= reach &&
      Math.abs(dx * depth - dz * forward) <= hitRadius &&
      walkable(point, expedition.bridgeOpen) &&
      groundConnects(from, point)
    )
  })?.point
}

export function prepareRemotePunch(aim: Aim) {
  const { expedition, props, hatsu, yaw } = aim
  const origin = expedition.position
  const target = aimedCyclops({ expedition, props, hatsu, yaw })
  if (target) {
    return {
      cast: { hatsu, origin: { ...origin }, target: { ...target }, elapsed: 0 },
      message: 'Le poing se propage sous le Cyclope.',
    }
  }
  const ground = castHatsu(hatsu, expedition, yaw)
  return !ground.cast || groundConnects(origin, ground.cast.target)
    ? ground
    : { message: 'Le poing a besoin d’une surface continue.' }
}

function newRecoil(point: Point, origin: Point, bridgeOpen: boolean) {
  const yaw = Math.atan2(point.x - origin.x, (point.y - origin.y) / aspect)
  let end = point
  for (let step = 1; step <= 6; step++) {
    const length = step * 0.2
    const next = walkDirect(
      end,
      {
        x: point.x + Math.sin(yaw) * length,
        y: point.y + Math.cos(yaw) * length * aspect,
      },
      bridgeOpen,
    )
    if (!next) break
    end = next
  }
  return { yaw, shift: { x: end.x - point.x, y: end.y - point.y } }
}

export function trackRemotePunch(onImpact?: (message: string) => void) {
  let resolved: Point | undefined
  let recoil: Recoil | undefined
  let book: Book | undefined

  function resolve({ cast, props, time, bridgeOpen }: ImpactFrame) {
    if (
      cast?.hatsu.kind !== 'strike' ||
      cast.combat ||
      cast.elapsed < contactAt ||
      cast.origin === resolved ||
      cast.elapsed > contactDeadline
    )
      return
    resolved = cast.origin
    const target = props.find(
      (prop) => isCyclops(prop) && distance(cast.target, prop.point) <= hitRadius,
    )
    if (!target) return
    recoil = { key: target.key, at: time, ...newRecoil(target.point, cast.origin, bridgeOpen) }
    onImpact?.('Le Poing à distance touche le Cyclope. Il recule.')
  }

  return {
    advance(frame: ImpactFrame) {
      if (frame.book !== book) {
        book = frame.book
        recoil = undefined
      }
      resolve(frame)
      const hit = recoil
      const age = hit ? frame.time - hit.at : recoilDuration
      if (!hit || age >= recoilDuration) {
        recoil = undefined
        return { props: frame.props, recoil: undefined }
      }
      const shift = Math.sin(Math.PI * Math.min(1, age / recoilDuration) ** 0.58)
      return {
        props: frame.props.map((prop) =>
          prop.key !== hit.key
            ? prop
            : {
                ...prop,
                point: {
                  x: prop.point.x + hit.shift.x * shift,
                  y: prop.point.y + hit.shift.y * shift,
                },
              },
        ),
        recoil: { key: hit.key, yaw: hit.yaw, age },
      }
    },
  }
}
