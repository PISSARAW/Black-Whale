import * as THREE from 'three'
import { floorOf, theShip } from '$lib/tour/blueprint'
import { roomPlan } from '$lib/fighting/stageShipRoom'
import { buildRoomDetails, detailedSurfacePlan } from '$lib/fighting/stageRoomDetails'
import { buildTierMesh } from '$lib/tour/mesh'
import { CASINO_SPACE } from '$lib/tour/casinoLayout'
import { TSERRIEDNICH_LIVING } from '$lib/tour/tserriednichRoomView'

export type Point = readonly [number, number, number]
export const point = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const ship = theShip()
export const casinoOrigin: Point = [-49, 0, 30]

export function surfaces(spaceId: string, origin: Point) {
  const space = ship.spaces.get(spaceId)!
  const deck = ship.plans.get(space.tierId)!
  const plan = detailedSurfacePlan(roomPlan(ship, space))
  const surface = buildTierMesh(plan)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(surface.positions, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(surface.normals, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(surface.colors, 3))
  const room = new THREE.Group()
  room.add(
    new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true })),
    buildRoomDetails({ THREE, plan: deck, spaceId, planes: [] }),
  )
  room.position.set(-origin[0], -floorOf(space, plan.tier), -origin[2])
  return room
}

function light(
  scene: THREE.Scene,
  at: Point,
  { colour, power }: { colour: number; power: number },
) {
  const fill = new THREE.PointLight(colour, power, 12, 1.8)
  fill.position.set(...at)
  scene.add(fill)
}

export function filmRoom(name: 'casino' | 'theta' | 'benjamin') {
  const scene = new THREE.Scene()
  const casino = name === 'casino'
  scene.background = new THREE.Color(casino ? 0x14101a : 0x141620)
  scene.fog = new THREE.FogExp2(casino ? 0x211521 : 0x161a24, casino ? 0.037 : 0.022)
  const id = {
    casino: CASINO_SPACE,
    theta: TSERRIEDNICH_LIVING,
    benjamin: TSERRIEDNICH_LIVING,
  }[name]
  const key = new THREE.DirectionalLight(casino ? 0xffdda9 : 0xffe2ba, casino ? 0.4 : 0.64)
  key.position.set(0.4, 4.5, -2.6)
  scene.add(
    surfaces(id, casino ? casinoOrigin : [0, 0, name === 'benjamin' ? -5.75 : 0]),
    new THREE.HemisphereLight(casino ? 0xf6ddd1 : 0xe8f2ff, 0x39354d, casino ? 0.86 : 0.94),
    key,
  )
  if (casino) {
    light(scene, [-3.7, 4.8, -0.7], { colour: 0xd3c6fc, power: 9 })
    light(scene, [0.2, 3.7, 1.7], { colour: 0x72ead4, power: 5 })
    light(scene, [-2.2, 5.1, 2.9], { colour: 0xffc98d, power: 12 })
  }
  return { scene, id, key }
}
