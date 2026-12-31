import * as THREE from 'three'
import { groundPoint } from '@black-whale/island-kit/geography'
import { caveEntrance } from '@black-whale/island-kit/relativeTerrain'
import { razorGym as gym } from '@black-whale/island-kit/visitLayout'
import { shellWalls, type Building } from '../worldBuildings'
import { fitAtlasPiece, markAtlasModel } from './atlasPlacement'
import { atlasShopfront } from './atlasRoomModels'
import { build as buildRazorAtlas } from '@black-whale/island-kit/three/atlasPlaces/phare-razor'
import { buildGrottoLantern } from './atlasPlaces/grotte-dieu-mer'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { foundationHeight, oceanLevel, worldPoint } from './terrainSurface'

function surface(color: string, roughness = 0.83) {
  return new THREE.MeshStandardMaterial({ color, roughness })
}

const masonry = surface('#8b999d')
const plaster = surface('#bcaa8f')
const wood = surface('#684333')
const dark = surface('#352c2c')
const red = surface('#793635')
const cream = surface('#e0cfac')
const slates = surface('#46515c')
const beamGlow = new THREE.MeshBasicMaterial({ color: '#ffe2ac' })

export const razorGymParts = {
  root: 'soufrabi-gym',
  cutaway: ['soufrabi-gym-front', 'soufrabi-gym-ring'],
}

function courtMarkings(root: THREE.Group) {
  for (const x of [-3.65, 3.65]) {
    root.add(box([0.045, 0.005, 8.55], cream, [x, 0.088, 0]))
  }
  for (const z of [-4.275, 0, 4.275]) {
    root.add(box([7.34, 0.005, 0.045], cream, [0, 0.088, z]))
  }
}

function walls(root: THREE.Group, front: THREE.Group, site: Building) {
  const doorZ = gym.depth / 2
  for (const wall of shellWalls(site)) {
    const { x, z, width, depth } = wall
    const surface = z === doorZ ? front : root
    surface.add(
      box([width, 1.52, depth], masonry, [x, 0.76, z]),
      box([width, gym.eaves - 1.52, depth], plaster, [x, (gym.eaves + 1.52) / 2, z]),
      box([width + 0.04, 0.11, depth + 0.04], wood, [x, 1.52, z]),
    )
  }
  const lintel = gym.eaves - 2.64
  front.add(box([gym.doorWidth + 0.05, lintel, 0.24], plaster, [0, 2.64 + lintel / 2, doorZ]))
  front.add(box([2.58, 0.18, 0.5], red, [0, 2.69, doorZ]))
  for (const side of [-1, 1]) {
    const edge = (side * gym.doorWidth) / 2
    front.add(
      box([0.12, 2.64, 0.45], red, [edge, 1.32, doorZ]),
      box([0.13, 2.5, 0.73], red, [edge + side * 0.13, 1.27, doorZ - 0.26]),
    )
  }
  front.add(box([2.69, 0.11, 0.71], masonry, [0, 0.023, doorZ + 0.17]))
}

function sideBays(root: THREE.Group) {
  for (const side of [-1, 1]) {
    const wall = side * (gym.width / 2 - 0.24)
    for (const z of [-4.1, -1.35, 1.35, 4.1]) {
      root.add(
        box([0.16, gym.eaves, 0.18], wood, [wall, gym.eaves / 2, z + 0.89]),
        box([0.11, 0.84, 1.42], cream, [wall, 3.94, z]),
        box([0.12, 0.67, 1.25], dark, [wall - side * 0.038, 3.94, z]),
      )
      for (let slat = 0; slat < 4; slat++) {
        root.add(box([0.12, 0.05, 1.25], wood, [wall - side * 0.08, 3.71 + slat * 0.15, z]))
      }
    }
  }
}

function roof(root: THREE.Group) {
  const rise = gym.ridge - gym.eaves
  const half = gym.width / 2
  const slope = Math.atan2(rise, half)
  const length = Math.hypot(rise, half)
  const gable = new THREE.Shape().moveTo(-half, 0).lineTo(0, rise).lineTo(half, 0).closePath()
  const geometry = new THREE.ExtrudeGeometry(gable, { depth: 0.24, bevelEnabled: false })
  for (const z of [-gym.depth / 2 - 0.12, gym.depth / 2 - 0.12]) {
    const end = new THREE.Mesh(geometry, masonry)
    end.position.set(0, gym.eaves, z)
    end.castShadow = true
    end.receiveShadow = true
    root.add(end)
  }
  for (const side of [-1, 1]) {
    const x = (side * half) / 2
    const panel = box([length + 0.24, 0.19, gym.depth + 0.44], slates, [x, gym.eaves + rise / 2, 0])
    panel.rotation.z = -side * slope
    root.add(panel)
    for (const z of [-4.48, -1.5, 1.5, 4.48]) {
      const rafter = box([length, 0.23, 0.2], wood, [x, gym.eaves + rise / 2 - 0.19, z])
      rafter.rotation.z = -side * slope
      root.add(rafter)
    }
  }
  for (const z of [-4.48, -1.5, 1.5, 4.48]) {
    root.add(
      box([gym.width - 0.25, 0.19, 0.2], dark, [0, gym.eaves - 0.14, z]),
      box([0.18, rise - 0.18, 0.17], wood, [0, gym.eaves + rise / 2 - 0.14, z]),
    )
  }
}

function equipment(root: THREE.Group) {
  const { x, z, width, depth } = gym.rack
  const ball = new THREE.SphereGeometry(0.13, 12, 8)
  const leather = surface('#a25735')
  for (const y of [0.28, 0.68, 1.08]) {
    root.add(box([width, 0.058, depth], wood, [x, y, z]))
    for (const offset of [-0.5, -0.17, 0.17, 0.5]) {
      const object = new THREE.Mesh(ball, leather)
      object.position.set(x + offset, y + 0.15, z)
      root.add(object)
    }
  }
  for (const side of [-1, 1]) {
    root.add(box([0.085, 1.18, depth], wood, [x + side * (width / 2 - 0.04), 0.62, z]))
  }
  const back = -gym.depth / 2
  root.add(
    box([1.66, 0.91, 0.085], cream, [0, 3.34, back + 0.29]),
    box([0.54, 0.34, 0.017], red, [0, 3.23, back + 0.338]),
    box([0.43, 0.25, 0.025], cream, [0, 3.23, back + 0.347]),
  )
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.021, 8, 24), red)
  hoop.rotation.x = Math.PI / 2
  hoop.position.set(0, 2.96, back + 0.61)
  root.add(hoop)
}

function lighting(root: THREE.Group) {
  const fixtures = new THREE.Group()
  fixtures.name = 'soufrabi-gym-fixtures'
  root.add(fixtures)
  for (const x of [-2.26, 2.26]) {
    for (const z of [-3.48, 0.0, 3.38]) {
      fixtures.add(
        box([0.48, 0.09, 1.23], dark, [x, 4.82, z]),
        box([0.36, 0.048, 1.13], beamGlow, [x, 4.756, z]),
      )
      const lamp = new THREE.PointLight('#ffd29a', 31, 10.5)
      lamp.position.set(x, 4.62, z)
      root.add(lamp)
    }
  }
}

function fitGymShoreline(coastline: THREE.Object3D, origin: THREE.Vector3) {
  const bounds = new THREE.Box3()
  for (const object of coastline.children) {
    if (!(object instanceof THREE.Mesh)) continue
    object.position.set(object.position.x * 0.65, 0, object.position.z * 0.7)
    object.scale.multiplyScalar(0.65)
    bounds.setFromObject(object)
    const side = Math.sign(object.position.x) || 1
    const nearWall = side < 0 ? -bounds.max.x : bounds.min.x
    if (bounds.min.z < gym.depth / 2 && bounds.max.z > -gym.depth / 2) {
      object.position.x += side * Math.max(0, gym.width / 2 + 0.32 - nearWall)
    }
    const { x, z } = object.position
    const terrain = foundationHeight(groundPoint(origin.x + x, origin.z + z))
    object.position.y = terrain - origin.y - bounds.min.y + 0.035
  }
}

function addRazorReference(root: THREE.Group, roofDetails: THREE.Group) {
  const source = buildRazorAtlas()
  const section = (name: string) => source.getObjectByName(name)!

  const hall = fitAtlasPiece(
    section('Plancher, portes et panneau du gymnase'),
    [gym.width - 0.22, 3.32, gym.depth - 0.3],
    0.65,
  )
  hall.position.y = 0.075

  const { x, z, width, depth, height } = gym.ring
  const ring = fitAtlasPiece(section('Ring de balle au prisonnier'), [width, height, depth])
  ring.name = 'soufrabi-gym-ring'
  ring.position.set(x, 0.075, z)
  const tower = fitAtlasPiece(section('Tour et lanterne de Razor'), [
    1.95,
    gym.towerHeight - gym.ridge + 0.55,
    1.95,
  ])
  tower.position.y = gym.ridge - 0.12

  const lantern = buildGrottoLantern()
  // Both references show the same tower. Fit the grotte's beacon details to
  // the existing shaft and align the lamp with the beam already in the scene.
  lantern.scale.set(0.94, 0.72, 0.94)
  lantern.position.set(0, gym.towerHeight - 0.15, 0)

  const towers = fitAtlasPiece(section('Tourelles latérales de Razor'), [8.6, 3.15, 2.25])
  towers.position.set(1, 4.7, -4.22)

  const coastline = section('Rochers et chemin du phare')
  fitGymShoreline(coastline, root.position)

  const seaLight = section('Faisceau, reflet et clapot de Razor')
  const [beam, reflection, ...ripples] = seaLight.children
  const impact = worldPoint(caveEntrance, oceanLevel + 0.03).sub(root.position)
  const origin = new THREE.Vector3(0, gym.towerHeight - 0.12, 0)
  const direction = origin.clone().sub(impact)
  if (beam instanceof THREE.Mesh && beam.geometry instanceof THREE.CylinderGeometry) {
    beam.scale.y = direction.length() / beam.geometry.parameters.height
    beam.position.copy(origin).lerp(impact, 0.5)
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  }
  reflection.position.copy(impact)
  for (const [index, wave] of ripples.entries()) {
    wave.position.set(impact.x + (index % 2) * 1.7, impact.y, impact.z - 5.2 + index * 1.68)
  }
  root.add(hall, ring, coastline, seaLight)
  roofDetails.add(tower, towers, markAtlasModel(lantern, '68', '95'))
}

export function makeRazorGym(site: Building) {
  const root = new THREE.Group()
  root.name = razorGymParts.root
  const front = new THREE.Group(),
    ceiling = new THREE.Group()
  front.name = 'soufrabi-gym-front'
  ceiling.name = 'soufrabi-gym-roof'
  root.add(front, ceiling)
  root.position.copy(worldPoint(site.center, foundationHeight(site.center)))
  courtMarkings(root)
  walls(root, front, site)
  sideBays(root)
  roof(ceiling)
  addRazorReference(root, ceiling)
  equipment(root)
  lighting(root)
  const sign = guideSign({ label: 'Phare de Razor', arrow: '↑', width: 2.15, color: '#50413e' })
  sign.position.set(-2.01, 0, gym.depth / 2 + 0.42)
  atlasShopfront(root, '67', {
    size: [gym.width, gym.depth],
    doorWidth: gym.doorWidth,
    doorHeight: 2.63,
  })
  const storefront = root.children.find((part) => part.userData.atlasEntries?.includes('67'))
  if (storefront) front.add(storefront)
  front.add(sign)
  return { root: markAtlasModel(root, '67') }
}
