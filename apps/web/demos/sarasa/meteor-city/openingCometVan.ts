import * as THREE from 'three'
import { box } from './openingSet'
import { cabinFloor } from './openingCometSeating'

const steel = 0x5e625b
const panels = 0x6a6e63
const rubber = 0x282b29
const trim = 0x444942

function roundPart(radius: number, width: number, colour: number) {
  const part = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 28),
    new THREE.MeshStandardMaterial({ color: colour, roughness: 0.88 }),
  )
  part.rotation.z = Math.PI / 2
  part.castShadow = true
  part.receiveShadow = true
  return part
}

function wheel(side: number, distance: number) {
  const group = new THREE.Group()
  group.position.set(side * 0.97, 0.348, distance)
  const tyre = roundPart(0.346, 0.196, rubber)
  const rim = roundPart(0.207, 0.201, 0x858782)
  const disc = roundPart(0.116, 0.211, 0x4c5049)
  group.add(tyre, rim, disc)
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * i) / 3
    group.add(
      box([0.214, 0.021, 0.021], [0, Math.sin(angle) * 0.141, Math.cos(angle) * 0.141], trim),
    )
  }
  return group
}

function sidePanel(side: number) {
  const group = new THREE.Group()
  group.name = side > 0 ? 'van-right-panel' : 'van-left-panel'
  const x = 0.97 * side
  group.add(
    side < 0
      ? box([0.075, 1.381, 3.23], [x, 1.36, 0.424], panels)
      : box([0.075, 1.381, 1.48], [x, 1.36, 1.31], panels),
    box([0.095, 0.397, 1.22], [x, 0.88, -1.63], steel),
    box([0.07, 0.58, 0.77], [x, 1.36, -1.6], 0x414f4b),
    box([0.082, 0.039, 0.96], [x, 1.054, -1.61], trim),
    box([0.082, 0.035, 0.96], [x, 1.66, -1.61], trim),
    box([0.081, 0.57, 0.042], [x, 1.36, -1.16], steel),
    box([0.088, 0.61, 0.095], [x, 1.36, -2.04], steel),
    box([0.045, 0.046, 0.148], [side * 1.018, 1.109, -1.28], 0x85867c),
    box([0.045, 0.075, 3.83], [side * 1.007, 0.67, -0.063], trim),
  )
  for (const z of [-1.4, 1.32]) {
    const arch = new THREE.Mesh(
      new THREE.RingGeometry(0.364, 0.425, 30, 1, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: trim, roughness: 0.94, side: THREE.DoubleSide }),
    )
    arch.position.set(side * 1.014, 0.343, z)
    arch.rotateY(Math.PI / 2)
    group.add(arch)
  }
  return group
}

function cab() {
  const group = new THREE.Group()
  group.name = 'van-front-shell'
  const glass = box([1.78, 0.585, 0.046], [0, 1.48, -2.076], 0x485a55)
  glass.rotation.x = 0.27
  group.add(
    glass,
    box([1.98, 0.51, 0.38], [0, 0.87, -2.01], steel),
    box([1.92, 0.1, 0.083], [0, 1.17, -2.157], trim),
    box([1.92, 0.1, 0.065], [0, 1.779, -1.992], steel),
    box([2.07, 0.14, 0.21], [0, 0.53, -2.24], 0x555751),
    box([0.96, 0.189, 0.032], [0, 0.855, -2.212], rubber),
    box([0.22, 0.074, 0.034], [0, 0.687, -2.219], 0x7d7a67),
  )
  for (const side of [-1, 1]) {
    const pillar = box([0.095, 0.63, 0.065], [side * 0.931, 1.48, -2.073], steel)
    pillar.rotation.x = glass.rotation.x
    group.add(
      pillar,
      box([0.29, 0.156, 0.019], [side * 0.741, 0.94, -2.214], 0xb5ab85),
      box([0.13, 0.059, 0.019], [side * 0.823, 0.766, -2.216], 0xa5814f),
      box([0.235, 0.185, 0.091], [side * 1.1, 1.41, -1.83], trim),
    )
  }
  for (let i = 0; i < 5; i++)
    group.add(box([0.895, 0.008, 0.016], [0, 0.799 + 0.028 * i, -2.231], 0x77796c))
  return group
}

function rearDoor(side: number) {
  const hinge = new THREE.Group()
  hinge.position.set(side * 0.954, 0, 2.062)
  const x = -0.48 * side
  hinge.add(
    box([0.939, 0.823, 0.079], [x, 1.015, 0.015], steel),
    box([0.939, 0.073, 0.079], [x, 1.451, 0.015], trim),
    box([0.939, 0.115, 0.079], [x, 1.985, 0.015], steel),
    box([0.09, 0.529, 0.079], [x - 0.425, 1.688, 0.015], trim),
    box([0.09, 0.529, 0.079], [x + 0.425, 1.688, 0.015], trim),
    box([0.756, 0.444, 0.028], [x, 1.686, 0.014], 0x434e48),
    box([0.061, 0.104, 0.028], [x - side * 0.297, 1.235, 0.065], 0x89887a),
  )
  for (const y of [0.828, 1.858])
    hinge.add(box([0.134, 0.038, 0.073], [-side * 0.062, y, 0.056], 0x818075))
  return hinge
}

function makeSideDoor() {
  const door = new THREE.Group()
  door.name = 'porte-laterale-coulissante'
  door.add(
    box([0.083, 1.38, 1.76], [0, 1.36, -0.31], steel),
    box([0.023, 0.53, 1.43], [0.052, 1.57, -0.30], 0x3d4a47),
    box([0.041, 0.039, 1.65], [0.056, 1.29, -0.31], trim),
    box([0.027, 0.047, 0.167], [0.063, 1.19, -0.91], 0x88877b),
  )
  return door
}

export function prepareCometVan() {
  const root = new THREE.Group()
  root.name = 'fourgon-de-la-comete'
  const body = new THREE.Group()
  body.add(
    cab(),
    sidePanel(-1),
    sidePanel(1),
    box([2.05, 0.132, 4.2], [0, 2.104, -0.015], panels),
    box([1.98, 0.133, 4.15], [0, 0.589, -0.015], trim),
    box([1.81, 0.033, 3.184], [0, cabinFloor - 0.0165, 0.435], 0x393e37),
    box([1.889, 1.321, 0.088], [0, 1.351, -1.114], 0x424740),

    box([1.983, 0.133, 0.094], [0, 2.02, 2.052], steel),
    box([2.06, 0.126, 0.177], [0, 0.552, 2.093], trim),
    box([0.44, 0.09, 0.03], [0, 0.626, 2.161], 0x797665),
  )
  const sideDoor = makeSideDoor()
  const wheels = [-1, 1].flatMap((side) => [-1.4, 1.32].map((distance) => wheel(side, distance)))
  for (const side of [-1, 1]) {
    body.add(
      box([0.093, 0.218, 0.044], [side * 0.963, 0.861, 2.081], 0x6d4136),
      box([0.095, 0.065, 0.049], [side * 0.963, 0.783, 2.083], 0x9d7c47),
    )
  }
  root.add(body, ...wheels)
  body.add(rearDoor(-1), rearDoor(1), sideDoor)
  return { root, body, sideDoor, wheels }
}
