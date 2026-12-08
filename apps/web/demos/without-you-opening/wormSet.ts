import * as THREE from 'three'
import { buildBeast } from '../kakin-princes/cast'
import { buildMagicalWormTunnel } from '../../src/lib/tour/magicalWormTunnel'
import { FUGETSU_BEDROOM } from '../../src/lib/tour/fugetsuView'
import { keepsake } from './photo'

export const DOOR_X = -6.73
export const DOOR_Z = 5.73
const DOOR_SIZE = 1.03
const DOOR_H = (DOOR_SIZE * 1.1) / 2

function stencil(material: THREE.Material, apertureOnly: boolean) {
  material.stencilWrite = true
  material.stencilRef = 1
  material.stencilFunc = apertureOnly ? THREE.EqualStencilFunc : THREE.NotEqualStencilFunc
  material.stencilWriteMask = 0
  return material
}

export function wormTunnel(clipped = true, cap = true) {
  const root = buildMagicalWormTunnel(THREE, {
    width: 0.84,
    height: 1.04,
    length: 3.7,
    capped: cap,
    floorOffset: -0.54,
  })
  if (clipped)
    root.traverse((item) => {
      if (item instanceof THREE.Mesh) stencil(item.material, true)
    })
  return root
}

export function wormEntrance(stage: 0 | 1) {
  return buildBeast(
    {
      kind: 'portal',
      position: [DOOR_X, DOOR_H, DOOR_Z],
      size: DOOR_SIZE,
      stage,
    },
    FUGETSU_BEDROOM,
    0,
  ).root
}

export function magicalDoor(room: THREE.Object3D) {
  const door = wormEntrance(0)
  const leaf = door.getObjectByName('magical-worm-door-leaf')!
  const handle = door.getObjectByName('magical-worm-handle')!
  const pane = door.getObjectByName('magical-worm-destination') as THREE.Mesh
  const mask = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    depthTest: false,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: THREE.AlwaysStencilFunc,
    stencilZPass: THREE.ReplaceStencilOp,
  })
  pane.material = mask
  pane.renderOrder = -20
  pane.position.z = -0.001
  room.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments)) return
    object.material = Array.isArray(object.material)
      ? object.material.map((material) => stencil(material.clone(), false))
      : stencil(object.material.clone(), false)
  })
  door.add(wormTunnel())
  return { door, leaf, handle, aperture: pane }
}

export function bedroomPhone(renderer: THREE.WebGLRenderer) {
  const handset = new THREE.Group()
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(0.081, 0.148, 0.009),
    new THREE.MeshBasicMaterial({ color: 0x746173 }),
  )
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.071, 0.13),
    new THREE.MeshBasicMaterial({ color: 0x252338 }),
  )
  glass.position.z = 0.005
  const photo = keepsake(renderer)
  photo.scale.set(0.307, 0.35, 1)
  photo.position.set(0, 0.004, 0.006)
  const home = new THREE.Mesh(
    new THREE.CircleGeometry(0.0035, 14),
    new THREE.MeshBasicMaterial({ color: 0xb2a1b3 }),
  )
  home.position.set(0, -0.061, 0.006)
  handset.add(housing, glass, photo, home)
  return handset
}
