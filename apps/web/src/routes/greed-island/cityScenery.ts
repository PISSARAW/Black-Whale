import {
  BoxGeometry,
  Color,
  Fog,
  HemisphereLight,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Scene,
} from 'three'
import { blockSize, cities, roadWidth, type CityId, type CityPose } from './cityMap'
import {
  buildingEntries,
  districtStyle,
  roomDepth,
  roomWidth,
  type DistrictStyle,
} from './cityPlaces'

export type Footprint = { x: number; z: number; w: number; d: number }
type Box = Footprint & { y: number; h: number }
export type PlaceBox = (box: Box, color: number) => void

const looks = {
  tournament: { wall: 0xd8b38b, roof: 0x9b5140, ground: 0xcbb38f, height: 7 },
  gardens: { wall: 0xb9c79d, roof: 0x637b58, ground: 0x8caa75, height: 5 },
  market: { wall: 0xe7bd87, roof: 0xb35755, ground: 0xc5a584, height: 9 },
  homes: { wall: 0xd0a47c, roof: 0x86513d, ground: 0xb5a18a, height: 6 },
  lanterns: { wall: 0xb0809f, roof: 0x684363, ground: 0x97798d, height: 13 },
  arcades: { wall: 0xd6d2c2, roof: 0x507682, ground: 0xa2ada9, height: 10 },
  terraces: { wall: 0xe6d6bc, roof: 0xb28879, ground: 0xc2b0a1, height: 15 },
} satisfies Record<DistrictStyle, { wall: number; roof: number; ground: number; height: number }>

export function buildCity(scene: Scene, city: CityId) {
  const { halfWidth, halfDepth, landmarks } = cities[city]
  const { add, mount } = boxScene(scene)
  const obstacles: Footprint[] = []
  const sky = city === 'antokiba' ? 0xe4c89e : 0xe3c4bd
  scene.background = new Color(sky)
  scene.fog = new Fog(sky, 240, 860)
  scene.add(new HemisphereLight(0xffedd5, 0x5e4d72, 2.5))
  add({ x: 0, y: -0.5, z: 0, w: halfWidth * 2, h: 1, d: halfDepth * 2 }, 0x988a78)
  for (let x = -halfWidth + 50; x < halfWidth; x += blockSize) {
    for (let z = -halfDepth + 50; z < halfDepth; z += blockSize) {
      buildBlock({ city, x, z, add, obstacles })
    }
  }
  for (const { x, z } of landmarks) {
    add({ x, z, y: 0.1, w: 12, h: 0.16, d: 10 }, 0xe8c686)
    add({ x: x - 5, z: z - 2, y: 1.6, w: 0.45, h: 3.2, d: 0.45 }, 0x534450)
    add({ x: x - 5, z: z - 2, y: 3.1, w: 1.4, h: 0.9, d: 0.75 }, 0xf2cc81)
  }
  buildLandmarks(city, add, obstacles)
  buildFacades(city, add, obstacles)
  return { obstacles, ...mount() }
}

export function boxScene(scene: Scene) {
  const boxes = new Map<number, Box[]>()
  const add: PlaceBox = (box, color) => {
    const group = boxes.get(color) ?? []
    group.push(box)
    boxes.set(color, group)
  }

  function mount() {
    const geometry = new BoxGeometry()
    const transform = new Object3D()
    const meshes = [...boxes].map(([color, instances]) => {
      const mesh = new InstancedMesh(
        geometry,
        new MeshStandardMaterial({ color }),
        instances.length,
      )
      instances.forEach(({ x, y, z, w, h, d }, index) => {
        transform.position.set(x, y, z)
        transform.scale.set(w, h, d)
        transform.updateMatrix()
        mesh.setMatrixAt(index, transform.matrix)
      })
      mesh.computeBoundingSphere()
      scene.add(mesh)
      return mesh
    })
    return {
      dispose() {
        geometry.dispose()
        for (const mesh of meshes) {
          mesh.material.dispose()
          mesh.dispose()
        }
      },
    }
  }

  return { add, mount }
}

function buildFacades(city: CityId, add: PlaceBox, obstacles: Footprint[]) {
  for (const [, building] of buildingEntries) {
    if (building.city !== city) continue
    const { x, z, trim } = building
    const footprint = { x, z: z - 11, w: 25, d: 19 }
    obstacles.push(footprint)
    add({ ...footprint, y: 4.5, h: 9 }, 0xddc3a0)
    add({ ...footprint, w: 28, d: 21, y: 9.2, h: 1.4 }, trim)
    add({ x, z: z - 1.4, y: 2, w: 4, h: 4, d: 0.3 }, 0x3f3741)
    add({ x, z: z + 0.25, y: 4.5, w: 8, h: 0.5, d: 4 }, trim)
    for (const shift of [-7, 7]) {
      add({ x: x + shift, z: z - 1.4, y: 3.8, w: 4, h: 3.5, d: 0.3 }, 0xb9d7c7)
    }
  }
}

function occupiedByBuilding(city: CityId, x: number, z: number) {
  return buildingEntries.some(
    ([, building]) =>
      building.city === city && Math.abs(building.x - x) < 29 && Math.abs(building.z - 7 - z) < 32,
  )
}

function buildLandmarks(city: CityId, add: PlaceBox, obstacles: Footprint[]) {
  const stone = city === 'antokiba' ? 0xb99d78 : 0xb4969e
  for (let offset = -88; offset <= 88; offset += 8) {
    add({ x: 0, z: offset, y: 0.12, w: 12, h: 0.06, d: 7.72 }, stone)
    if (Math.abs(offset) > 8) {
      add({ x: offset, z: 0, y: 0.12, w: 7.72, h: 0.06, d: 12 }, stone)
    }
  }
  for (const x of [-39, 39]) {
    for (const z of [-23, 16, 50]) {
      add({ x, z, y: 0.35, w: 6, h: 0.7, d: 6 }, stone)
      add({ x, z, y: 2, w: 1, h: 4, d: 1 }, 0x745744)
      add({ x, z, y: 5, w: 7, h: 4, d: 7 }, city === 'antokiba' ? 0x608362 : 0x7d8266)
      obstacles.push({ x, z, w: 6, d: 6 })
    }
  }
  const gate = city === 'antokiba' ? -475 : 675
  for (const x of [-12, 12]) {
    add({ x, z: gate, y: 7, w: 6, h: 14, d: 7 }, stone)
    add({ x, z: gate, y: 14.5, w: 8, h: 1.4, d: 9 }, 0x775263)
    obstacles.push({ x, z: gate, w: 6, d: 7 })
  }
  add({ x: 0, z: gate, y: 12, w: 25, h: 2.8, d: 3 }, 0x775263)

  buildPlaza(city, add, obstacles)
}

function buildPlaza(city: CityId, add: PlaceBox, obstacles: Footprint[]) {
  if (city === 'antokiba') {
    add({ x: 0, z: -35, y: 0.18, w: 42, h: 0.18, d: 36 }, 0xd9c298)
    for (const x of [-21, 21]) {
      add({ x, z: -32, y: 4, w: 1.4, h: 8, d: 1.4 }, 0x684d41)
    }
    add({ x: 0, z: -32, y: 7, w: 42, h: 2, d: 0.6 }, 0x9e473e)
    add({ x: -34, z: 35, y: 2, w: 5, h: 3, d: 0.55 }, 0x5d443c)
    add({ x: -34, z: 35.35, y: 2.1, w: 4.4, h: 2.5, d: 0.14 }, 0xe9c894)
  } else {
    for (const x of [-18, 18]) {
      add({ x, z: 28, y: 3.6, w: 11, h: 0.7, d: 8 }, 0x805a8c)
      add({ x, z: 28, y: 1.2, w: 9, h: 2.4, d: 6 }, 0xc9a48a)
      obstacles.push({ x, z: 28, w: 9, d: 6 })
    }
  }
}

interface Block {
  city: CityId
  x: number
  z: number
  add: PlaceBox
  obstacles: Footprint[]
}

function buildBlock(block: Block) {
  const { city, x, z, add } = block
  const central = Math.abs(x) < blockSize && Math.abs(z) < blockSize
  const seed = Math.abs(Math.round(x * 13 + z * 37 + x * z)) / 5
  const style = districtStyle(city, x, z)
  const park = !central && (style === 'gardens' ? seed % 4 !== 0 : seed % 13 === 0)
  const square = !central && style === 'market' && seed % 3 === 0
  const width = central ? blockSize : blockSize - roadWidth
  add(
    { x, z, y: 0.05, w: width, h: 0.1, d: width },
    central ? 0xcbb38f : park ? 0x889d71 : looks[style].ground,
  )
  if (central) return buildCentralBlock(block)
  buildLots(block, { park, square, style, seed })
}

function buildCentralBlock({ x, z, city, add, obstacles }: Block) {
  const footprint = { x: x * 1.35, z: z * 1.35, w: 22, d: 18 }
  const h = city === 'antokiba' ? 7 : 12
  if (occupiedByBuilding(city, footprint.x, footprint.z)) return
  obstacles.push(footprint)
  add({ ...footprint, y: h / 2, h }, city === 'antokiba' ? 0xe3c499 : 0xb67e9a)
  add({ ...footprint, y: h + 1, h: 2 }, city === 'antokiba' ? 0x995648 : 0x64406b)
}

function buildLots(
  { x, z, city, add, obstacles }: Block,
  {
    park,
    square,
    style,
    seed,
  }: { park: boolean; square: boolean; style: DistrictStyle; seed: number },
) {
  for (const [ox, oz] of [
    [-21, -21],
    [21, -21],
    [-21, 21],
    [21, 21],
  ]) {
    const bx = x + ox
    const bz = z + oz
    const pattern = (seed + ox * oz + ox * 7) >>> 0
    if (occupiedByBuilding(city, bx, bz)) continue
    if (park) {
      add({ x: bx, z: bz, y: 2, w: 0.8, h: 4, d: 0.8 }, 0x765844)
      add({ x: bx, z: bz, y: 5, w: 8, h: 5, d: 8 }, 0x4c7555)
    } else if (square) {
      add({ x: bx, z: bz, y: 1, w: 8, h: 2, d: 6 }, 0xc29974)
      add({ x: bx, z: bz, y: 3.4, w: 11, h: 0.6, d: 9 }, pattern % 2 ? 0xa85148 : 0xdfa457)
      obstacles.push({ x: bx, z: bz, w: 8, d: 6 })
    } else {
      buildHouse({ style, x: bx, z: bz, pattern, add, obstacles })
    }
  }
}

function buildHouse({
  style,
  x,
  z,
  pattern,
  add,
  obstacles,
}: {
  style: DistrictStyle
  x: number
  z: number
  pattern: number
  add: PlaceBox
  obstacles: Footprint[]
}) {
  const w = 17 + (pattern % 11)
  const d = 17 + ((pattern >>> 2) % 12)
  const h = looks[style].height + (pattern % 8)
  obstacles.push({ x, z, w: w + 2, d: d + 2 })
  add({ x, z, w, d, y: h / 2, h }, looks[style].wall)
  add({ x, z, w: w + 2, d: d + 2, y: h + 0.7, h: 1.4 }, looks[style].roof)
  if (style === 'arcades') addArcade(x, z + d / 2, add)
  if (style === 'lanterns') addLantern(x, z + d / 2, add)
  for (const side of [-1, 1]) {
    for (const offset of [-0.28, 0, 0.28]) {
      add(
        { x: x + w * offset, z: z + side * (d / 2 + 0.1), w: 2.1, d: 0.2, y: 4.7, h: 2.4 },
        0x68585d,
      )
      add(
        { x: x + side * (w / 2 + 0.1), z: z + d * offset, w: 0.2, d: 2.1, y: 4.7, h: 2.4 },
        0x68585d,
      )
    }
  }
}

function addArcade(x: number, z: number, add: PlaceBox) {
  for (const shift of [-7, 0, 7]) {
    add({ x: x + shift, z: z + 3, y: 2.4, w: 1, h: 4.8, d: 1 }, 0xe6d9bb)
  }
  add({ x, z: z + 1.4, y: 4.8, w: 17, h: 0.7, d: 5 }, 0x638795)
}

function addLantern(x: number, z: number, add: PlaceBox) {
  for (const shift of [-5, 5]) {
    add({ x: x + shift, z: z + 1.5, y: 4.1, w: 1, h: 1.45, d: 1 }, 0xffc478)
  }
}

export function cityWalkable(pose: CityPose, obstacles: Footprint[]) {
  const { halfWidth, halfDepth } = pose.room
    ? { halfWidth: roomWidth / 2 - 0.7, halfDepth: roomDepth / 2 - 0.7 }
    : { halfWidth: cities[pose.city].halfWidth - 2, halfDepth: cities[pose.city].halfDepth - 2 }
  if (Math.abs(pose.x) >= halfWidth || Math.abs(pose.z) >= halfDepth) return false
  return !obstacles.some(
    ({ x, z, w, d }) =>
      Math.abs(pose.x - x) <= w / 2 + 0.65 && Math.abs(pose.z - z) <= d / 2 + 0.65,
  )
}
