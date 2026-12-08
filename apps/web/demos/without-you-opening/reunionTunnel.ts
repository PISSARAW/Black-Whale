import * as THREE from 'three'
import { ease, fitShoulders, performer } from './cast'
import { earpieces } from './concertIntro'
import { movingHatch } from './podFarewellSet'
import { wormEntrance, wormTunnel } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function tunnelBulkhead() {
  const wall = new THREE.Shape()
  wall.moveTo(-1.7, -.4)
  wall.lineTo(1.7, -.4)
  wall.lineTo(1.7, 1.75)
  wall.lineTo(-1.7, 1.75)
  wall.closePath()
  const gap = new THREE.Path()
  const y = .035 + .564 * .82
  const height = 1.03 * 1.1 * .82
  const edge = 1.03 * .75 * .82 * .5
  gap.moveTo(-edge, y - height / 2)
  gap.lineTo(-edge, y + height * .24)
  gap.quadraticCurveTo(0, y + height * .76, edge, y + height * .24)
  gap.lineTo(edge, y - height / 2)
  gap.closePath()
  wall.holes.push(gap)
  const bulkhead = new THREE.Mesh(new THREE.ShapeGeometry(wall, 28),
    new THREE.MeshLambertMaterial({ color: 0x292134 }))
  bulkhead.position.z = -.019
  return bulkhead
}

function threshold() {
  const door = wormEntrance(1)
  door.position.set(0, .035 + .564 * .82, 0)
  door.scale.setScalar(.82)
  door.getObjectByName('magical-worm-destination')!.visible = false
  const leaf = door.getObjectByName('magical-worm-door-leaf')!
  const handle = door.getObjectByName('magical-worm-handle')!
  const dark = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.6),
    new THREE.MeshBasicMaterial({ color: 0x171723 }),
  )
  dark.position.set(0, .66, -1.18)
  const hatch = movingHatch({ centre: v(-.25, .62, -.98), inside: false })
  hatch.root.scale.setScalar(.73)
  return { door, leaf, handle, dark, hatch }
}

export function reunionTunnel(extended = false) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x16131e)
  const tube = wormTunnel(false, !extended)
  tube.rotation.y = Math.PI
  tube.position.set(0, .66, -.068)
  tube.scale.set(2.23, 1.23, 1.17)
  const far = extended ? wormTunnel(false) : undefined
  if (far) {
    far.rotation.copy(tube.rotation)
    far.position.set(0, .66, 4.223)
    far.scale.copy(tube.scale)
    scene.add(far)
  }
  const entry = threshold()
  const twins = {
    kacho: performer({ id: 'prince-kacho', position: [0, 0, 0], royalCostume: 'twins-banquet' }),
    fugetsu: performer({ id: 'prince-fugetsu', position: [0, 0, 0], royalCostume: 'twins-banquet' }),
  }
  for (const who of Object.values(twins)) {
    fitShoulders(who, .040)
    earpieces(who).forEach((piece) => { piece.visible = true })
  }
  const light = new THREE.PointLight(0xffc69e, 0, 3.7, 1.5)
  light.position.set(-.09, .79, -.25)
  const lamp = new THREE.PointLight(0xb9adce, 1.9, 4.8, 1.65)
  lamp.position.set(.41, 1.12, 2.28)
  const fill = new THREE.PointLight(0xab91bb, .54, 3.4, 1.62)
  fill.position.set(-.51, .82, 1.40)
  scene.add(tube, tunnelBulkhead(), entry.door, entry.dark, entry.hatch.root, light, lamp, fill,
    twins.kacho.root, twins.fugetsu.root, new THREE.HemisphereLight(0xb6a8c1, 0x534254, .74))
  return { scene, entry, light, twins, tube, far }
}

export type ReunionTunnel = ReturnType<typeof reunionTunnel>

export function poseTunnelDoor(t: number, { entry, light }: ReunionTunnel) {
  const closing = ease(6.54, 7.73, t) ** 1.61
  const opening = ease(13.53, 14.05, t)
  entry.leaf.rotation.y = -1.56 * (1 - closing + opening)
  entry.hatch.root.visible = t < 7.73
  light.intensity = 2.25 * (1 - closing) + .62 * opening
}
