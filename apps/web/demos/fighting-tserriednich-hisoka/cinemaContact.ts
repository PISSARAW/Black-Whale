import {
  Box3,
  CatmullRomCurve3,
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  type Object3D,
  type Scene,
  type Vector3,
} from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, type Actor } from './actors'
import { point } from './stage'

let softness: CanvasTexture | undefined

function contactMap() {
  if (softness) return softness
  const tile = document.createElement('canvas')
  tile.width = tile.height = 64
  const ink = tile.getContext('2d')!
  const shade = ink.createRadialGradient(32, 32, 0, 32, 32, 32)
  shade.addColorStop(0, 'rgba(12,8,16,.73)')
  shade.addColorStop(0.52, 'rgba(12,8,16,.31)')
  shade.addColorStop(1, 'rgba(12,8,16,0)')
  ink.fillStyle = shade
  ink.fillRect(0, 0, 64, 64)
  softness = new CanvasTexture(tile)
  return softness
}

export function contactShadow(scene: Scene, scale = 0.78) {
  const contact = new Mesh(
    new PlaneGeometry(scale, scale * 0.8),
    new MeshBasicMaterial({
      map: contactMap(),
      transparent: true,
      opacity: 0.79,
      depthWrite: false,
    }),
  )
  contact.rotation.x = -Math.PI / 2
  scene.add(contact)
  return contact
}

const bounds = new Box3()
const up = point(0, 1, 0)

export function soleHeight(foot: Object3D) {
  foot.updateWorldMatrix(true, true)
  let low = Infinity
  foot.traverseVisible((part) => {
    if (!(part instanceof Mesh)) return
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox()
    bounds.copy(part.geometry.boundingBox!).applyMatrix4(part.matrixWorld)
    if (bounds.max.y - bounds.min.y < 0.55) low = Math.min(low, bounds.min.y)
  })
  return Number.isFinite(low) ? low : foot.getWorldPosition(point()).y
}

function visibleBodyFloor(actor: Actor) {
  actor.rig.figure.updateWorldMatrix(true, true)
  let low = Infinity
  actor.rig.figure.traverseVisible((part) => {
    if (!(part instanceof Mesh)) return
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox()
    bounds.copy(part.geometry.boundingBox!).applyMatrix4(part.matrixWorld)
    const size = bounds.max.clone().sub(bounds.min)
    const centre = bounds.getCenter(point())
    // Aura, lights and scene markers can have bounds larger than the actor.
    if (size.lengthSq() > 3.2 || centre.distanceToSquared(actor.root.position) > 5.8) return
    low = Math.min(low, bounds.min.y)
  })
  return Number.isFinite(low) ? low : Math.min(...actor.joints.feet.map(soleHeight))
}

export function groundPose(
  actor: Actor,
  floor: number,
  { body = false, weight = 1, maxDrop = Infinity } = {},
) {
  const low = body ? visibleBodyFloor(actor) : Math.min(...actor.joints.feet.map(soleHeight))
  const offset = Math.max(-maxDrop, floor + 0.003 - low)
  actor.root.position.y += offset > 0 ? offset : offset * weight
}

export function clearSteps(actor: Actor, floor: NonNullable<StepTrack['floor']>) {
  const lift = actor.joints.feet.reduce((needed, foot) => {
    const at = foot.getWorldPosition(point())
    return Math.max(needed, floor(at) + 0.002 - soleHeight(foot))
  }, 0)
  actor.root.position.y += lift
}

export interface StepTrack {
  sample(distance: number): Vector3
  floor?(at: Vector3): number
}

export function stepPath(points: Vector3[], floor: NonNullable<StepTrack['floor']>) {
  const path = new CatmullRomCurve3(points, false, 'centripetal')
  const increments = 48
  path.arcLengthDivisions = (points.length - 1) * increments
  const lengths = path.getLengths()
  const length = path.getLength()
  return {
    length,
    marks: points.map((_, index) => lengths[index * increments]!),
    floor,
    sample(distance: number) {
      const at = path.getPointAt(Math.max(0, Math.min(1, distance / length)))
      at.y = floor(at)
      return at
    },
  }
}

export function travelYaw(track: StepTrack, distance: number, defaultYaw: number) {
  return headingOf(track, distance, defaultYaw)
}

function headingOf(track: StepTrack, distance: number, defaultYaw: number) {
  const delta = track.sample(distance + 0.047).sub(track.sample(distance - 0.047))
  return delta.x * delta.x + delta.z * delta.z > 0.00001 ? Math.atan2(delta.x, delta.z) : defaultYaw
}

function flatShoe(foot: Object3D, yaw: number) {
  const parent = foot.parent!.getWorldQuaternion(new Quaternion())
  foot.quaternion.copy(parent.invert().multiply(new Quaternion().setFromAxisAngle(up, yaw)))
}

function strikeStep(track: StepTrack, distance: number, info: { side: number; yaw: number }) {
  const yaw = headingOf(track, distance, info.yaw)
  const target = track.sample(distance)
  target.x += Math.cos(yaw) * info.side
  target.z -= Math.sin(yaw) * info.side
  if (track.floor) target.y = track.floor(target)
  return target
}

export function lockStride(
  actor: Actor,
  distance: number,
  {
    track,
    step = 0.5,
    running = false,
    weight = 1,
  }: {
    track: StepTrack
    step?: number
    running?: boolean
    weight?: number
  },
) {
  if (weight <= 0) return
  const hold = running ? 0.46 : 0.63
  const clearance = running ? 0.17 : 0.092
  const yaw = actor.root.rotation.y
  for (const [index, foot] of actor.joints.feet.entries()) {
    const cycle = (distance / step + index) * 0.5
    const contact = (2 * Math.floor(cycle) - index + hold) * step
    const swing = ease(cycle % 1, hold, 1)
    const side = (index === 0 ? -1 : 1) * (running ? 0.105 : 0.13)
    const target = strikeStep(track, contact, { side, yaw })
    const next = swing > 0 ? strikeStep(track, contact + 2 * step, { side, yaw }) : target
    const heel = target.clone().lerp(next, swing)
    const lift = Math.sin(Math.PI * swing) * (clearance + 0.55 * Math.abs(next.y - target.y))
    flatShoe(foot, yaw)
    const depth = foot.getWorldPosition(point()).y - soleHeight(foot)
    heel.y = Math.max(heel.y + lift, track.floor?.(heel) ?? heel.y) + depth + 0.003
    const pole = heel.clone().add(point(Math.sin(yaw) * 0.7, 0.36, Math.cos(yaw) * 0.7))
    reachHumanLimb(
      { root: actor.rig.legs[index]!, hinge: actor.rig.knees[index]!, end: foot },
      heel,
      { weight: Math.min(0.998, weight), pole },
    )
    flatShoe(foot, yaw)
  }
}

export function bracePalm(actor: Actor, t: number, floor: number) {
  const touch = ease(t, 14.19, 14.4) * (1 - ease(t, 14.93, 15.35))
  if (touch <= 0) return
  const planted = point(-1.18, floor + 0.069, -0.49)
  reachHumanLimb(
    {
      root: actor.rig.arms[0],
      hinge: actor.joints.elbows[0]!,
      end: actor.joints.hands[0]!,
    },
    planted,
    { weight: touch, pole: point(-1.3, floor + 0.47, -0.43) },
  )
}
