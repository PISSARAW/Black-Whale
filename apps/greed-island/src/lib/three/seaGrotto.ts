import * as THREE from 'three'
import { caveShore, groundPoint } from '@black-whale/island-kit/geography'
import {
  caveEntrance,
  caveHalfWidth,
  caveRoom,
  grottoLookout,
} from '@black-whale/island-kit/relativeTerrain'
import { offset } from '@black-whale/island-kit/placeLayout'
import { razorGymSite } from '@black-whale/island-kit/settlementLayout'
import { razorGym } from '@black-whale/island-kit/visitLayout'
import { guideSign } from '@black-whale/island-kit/three/props'
import {
  buildGrottoShore,
  buildLookoutGallery,
  buildSubmergedPanel,
  buildSurfaceReflection,
} from './atlasPlaces/grotte-dieu-mer'
import { markAtlasModel } from './atlasPlacement'
import { foundationHeight, grottoLookoutBase, oceanLevel, worldPoint } from './terrainSurface'

const basalt = new THREE.MeshStandardMaterial({ color: '#304645', flatShading: true })
const shell = new THREE.DodecahedronGeometry(1, 0)
const glow = new THREE.MeshBasicMaterial({ color: '#8de8d1' })
const mineral = new THREE.OctahedronGeometry(0.25)

function addShoreMarker(group: THREE.Group) {
  const sign = guideSign({
    label: 'Grotte du dieu de la mer',
    arrow: '→',
    width: 3,
    color: '#304e50',
  })
  sign.position.copy(worldPoint(offset(caveShore, -0.75, 1.45)))
  group.add(sign)

  const beacon = buildSurfaceReflection()
  beacon.position.copy(worldPoint(caveEntrance, oceanLevel + 0.04))
  group.add(beacon)

  const { center } = razorGymSite
  const light = worldPoint(center, foundationHeight(center) + razorGym.towerHeight - 0.15)
  const { rocks, waves, beams, length } = buildGrottoShore()
  const axis = light.clone().sub(beacon.position)
  for (const beam of beams.children) {
    beam.position.copy(light).lerp(beacon.position, 0.5)
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize())
    beam.scale.set(0.74, axis.length() / length, 0.74)
  }
  const edge = worldPoint(caveShore)
  for (const rock of rocks.children) {
    const x = edge.x + 0.3 + rock.position.x * 0.38
    const z = edge.z + Math.sign(rock.position.z) * 2.9 + rock.position.z * 0.52
    rock.scale.multiplyScalar(0.52)
    rock.position.set(x, foundationHeight(groundPoint(x, z)) + rock.scale.y * 0.26, z)
  }
  for (const ripple of waves.children) {
    const x = beacon.position.x + (ripple.position.x - 4.1) * 0.83
    const z = beacon.position.z + ripple.position.z * 1.08
    ripple.position.set(x, oceanLevel + 0.012, z)
    ripple.scale.set(0.64, 1, 1)
  }
  group.add(beams, rocks, waves)
}

function rocksAlongPassage(group: THREE.Group) {
  for (let x = 285; x <= 301; x += 1.6) {
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(shell, basalt)
      const width = caveHalfWidth(x)
      const point = offset({ x, y: caveRoom.y }, 0, (width + 0.57) * side)
      const floor = worldPoint({ x, y: caveRoom.y }).y
      wall.position.copy(worldPoint(point, floor + 0.75))
      wall.rotation.set(x % 1, side * x, x % 2)
      wall.scale.set(1.25, 1.65 + (x % 1), 0.82)
      group.add(wall)

      const crystal = new THREE.Mesh(mineral, glow)
      crystal.position.copy(worldPoint(point, floor + 0.9))
      crystal.position.z -= side * 0.75
      crystal.rotation.z = side * 0.33
      group.add(crystal)
    }
  }
}

function caveCeiling(group: THREE.Group) {
  const positions: number[] = []
  const faces: number[] = []
  const sides = 10
  for (let section = 0; section <= 15; section++) {
    const x = 285 + section * 1.12
    const width = caveHalfWidth(x) + 0.6
    const floor = foundationHeight({ x, y: caveRoom.y })
    for (let rib = 0; rib <= sides; rib++) {
      const angle = (Math.PI * rib) / sides
      const distortion = 1 + 0.075 * Math.sin(section * 1.9 + rib * 1.7)
      const point = offset({ x, y: caveRoom.y }, 0, Math.cos(angle) * width * distortion)
      const rise = 0.27 + Math.sin(angle) * (2.65 + 0.24 * Math.sin(section))
      positions.push(...worldPoint(point, floor + rise).toArray())
      const vertex = section * (sides + 1) + rib
      if (section < 15 && rib < sides) {
        const next = vertex + sides + 1
        faces.push(vertex, vertex + 1, next, next, vertex + 1, next + 1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  group.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: '#304d4b',
        side: THREE.DoubleSide,
        roughness: 0.96,
        flatShading: true,
      }),
    ),
  )
}

function observationGallery() {
  const { center, halfWidth, stair } = grottoLookout
  const floor = 3.51
  const height = stair.count * stair.rise
  const base = grottoLookoutBase()
  const gallery = buildLookoutGallery()
  gallery.scale.set(0.74, 0.94, 0.8)
  gallery.rotation.y = Math.PI / 2
  gallery.position.copy(worldPoint(offset(center, 0.65 * gallery.scale.z, -3.68 * gallery.scale.x)))
  gallery.position.y = base + height - floor * gallery.scale.y
  gallery.getObjectByName('Pilier de l’escalier du belvédère')!.position.x -= 1.11

  const stairRoot = new THREE.Group()
  stairRoot.name = 'Escalier du belvédère'
  stairRoot.position.copy(worldPoint(center, base))
  for (let index = 0; index < stair.count; index++) {
    const step = gallery.getObjectByName(`Marche du belvédère ${index + 1}`)!
    const rise = stair.rise * (index + 1)
    step.position.set(stair.start + stair.tread * (index + 0.5), rise / 2, stair.z)
    step.rotation.set(0, 0, 0)
    step.scale.set(stair.tread / 0.9, rise / 0.12, stair.width / 0.28)
    stairRoot.add(step)
  }
  for (const name of ['Mur arrière du belvédère', 'Couvertine arrière du belvédère']) {
    const wall = gallery.getObjectByName(name) as THREE.Mesh<THREE.BoxGeometry>
    const min = -halfWidth
    const max = halfWidth
    const openingMin = stair.z - stair.width / 2 - 0.09
    const openingMax = stair.z + stair.width / 2 + 0.09
    const shortWall = wall.clone()
    for (const [part, from, to] of [
      [wall, min, openingMin],
      [shortWall, openingMax, max],
    ] as const) {
      part.position.x = -3.68 - (from + to) / (2 * gallery.scale.x)
      part.scale.x = (to - from) / (wall.geometry.parameters.width * gallery.scale.x)
    }
    gallery.add(shortWall)
  }
  stairRoot.attach(gallery)
  // Both groups have world-space origins at this point.
  return stairRoot
}

export function makeSeaGrotto(scene: THREE.Scene) {
  const group = new THREE.Group()
  addShoreMarker(group)
  group.add(observationGallery())
  caveCeiling(group)
  rocksAlongPassage(group)
  const panel = buildSubmergedPanel()
  const recess = offset(caveRoom, 0.18, -1.57)
  panel.position.copy(worldPoint(recess, foundationHeight(recess) + 1.36))
  panel.scale.set(0.49, 0.55, 0.49)
  group.add(panel)
  const back = new THREE.Mesh(shell, basalt)
  back.position.copy(worldPoint({ x: 301.65, y: caveRoom.y }, -3.48))
  back.scale.set(0.77, 2.4, 3.22)

  const vault = new THREE.Mesh(shell, basalt)
  vault.position.copy(worldPoint({ x: 296.4, y: caveRoom.y }, -1.72))
  vault.rotation.y = 0.3
  vault.scale.set(1.6, 0.75, 3.35)
  group.add(back, vault)
  for (const [x, tint] of [
    [292.6, '#77cec5'],
    [298.35, '#a2f1e0'],
  ] as const) {
    const light = new THREE.PointLight(tint, 14, 6.4, 1.65)
    const point = offset({ x, y: caveRoom.y }, 0, 0.94)
    light.position.copy(worldPoint(point, foundationHeight(point) + 1.5))
    group.add(light)
  }
  scene.add(markAtlasModel(group, '68', '95'))
}
