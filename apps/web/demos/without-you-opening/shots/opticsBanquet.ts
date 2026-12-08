import * as THREE from 'three'
import type { DoorGroupWithAnimators } from '../../../src/lib/tour/doorView'
import { ease, type Performer } from '../cast'
import { concertOpeningStage, poseConcertOpening } from '../concertOpening'
import { v } from '../escapeCamera'
import { arc, progress, walk, type MouthAt } from '../passage'

export const quiet: MouthAt = () => undefined
export const doorway = v(8.429, 1.21, -15.715)
export type BanquetCast = ReturnType<typeof concertOpeningStage>

export function room() {
  const cast = concertOpeningStage()
  return { cast, scene: cast.intro.banquet.scene }
}

export function portal(scene: THREE.Scene) {
  const group = scene.getObjectByName('doors-tier-1-banquet-hall') as DoorGroupWithAnimators
  const door = group.animatedDoors!.find(({ center }) => Math.abs(center[0] - doorway.x) < 0.001)!
  for (const leaf of door.leaves) leaf.hingeGroup.children[0]!.scale.x = 1.72
  return (swing: number) => {
    for (const leaf of door.leaves)
      leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * swing
  }
}

export function lamp(
  scene: THREE.Scene,
  mark: {
    at: THREE.Vector3
    target: THREE.Vector3
    tint: number
    power: number
    angle?: number
    range?: number
  },
) {
  const light = new THREE.SpotLight(
    mark.tint,
    mark.power,
    mark.range ?? 10,
    mark.angle ?? 0.58,
    0.66,
    1.36,
  )
  light.position.copy(mark.at)
  light.target.position.copy(mark.target)
  scene.add(light, light.target)
  return light
}

export function fixture(
  scene: THREE.Scene,
  options: {
    at: THREE.Vector3
    size: [number, number, number]
    color: number
    metal?: number
    yaw?: number
  },
) {
  const { at, size, color, metal = 0.06, yaw = 0 } = options
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({
      color,
      metalness: metal,
      roughness: 0.64,
    }),
  )
  mesh.position.copy(at)
  mesh.rotation.y = yaw
  scene.add(mesh)
  return mesh
}

export function actors(
  t: number,
  cast: BanquetCast,
  timings: { lead: number; start: number; follow: number; end: number },
) {
  poseConcertOpening(14.48 + 0.13 * Math.min(t, 12), cast, quiet)
  const { kacho, fugetsu } = cast.intro.banquet.twins
  const lead = progress(t, [timings.lead, timings.end - 0.62, 0.45])
  cast.keeney.root.position.set(9.36 + 3.08 * lead, 0, -15.24 - 0.47 * lead)
  cast.keeney.root.rotation.y += (Math.PI / 2) * ease(timings.lead - 0.63, timings.lead + 0.38, t)
  walk(
    cast.keeney,
    3.08 * lead,
    arc(t, [timings.lead, timings.lead + 0.36, timings.end - 0.89, timings.end - 0.62]),
  )
  for (const [i, who] of [fugetsu, kacho].entries()) {
    const start = i ? timings.follow : timings.start
    flank(t, who, { start, end: timings.end + 0.34 * i, lane: i ? -15.89 : -15.52 })
  }
}

function flank(t: number, who: Performer, mark: { start: number; end: number; lane: number }) {
  const { start, end, lane } = mark
  const movement = progress(t, [start, end, 0.44])
  const origin = who.root.position.clone()
  who.root.position.x = THREE.MathUtils.lerp(origin.x, 12.74, movement)
  who.root.position.z = THREE.MathUtils.lerp(origin.z, lane, ease(start, start + 1.5, t))
  const turns = ease(start - 0.33, start + 0.61, t)
  who.root.rotation.y = THREE.MathUtils.lerp(who.root.rotation.y, Math.PI / 2, turns)
  who.rig.figure.rotation.x += 0.057 * turns
  walk(who, (12.74 - origin.x) * movement, arc(t, [start, start + 0.36, end - 0.41, end]))
}
