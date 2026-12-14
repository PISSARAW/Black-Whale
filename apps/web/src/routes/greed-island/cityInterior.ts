import { Color, HemisphereLight, PointLight, Scene } from 'three'
import {
  cityBuildings,
  roomDepth,
  roomWidth,
  type BuildingId,
  type CityBuilding,
} from './cityPlaces'
import { boxScene, type Footprint, type PlaceBox } from './cityScenery'

const furnitureColors: Record<CityBuilding['furniture'], number> = {
  benches: 0xad7a54,
  stalls: 0xbd925d,
  plants: 0x7d7452,
  shelves: 0x795b70,
  lanterns: 0xa66b61,
  exhibits: 0x768c91,
}

export function buildInterior(scene: Scene, room: BuildingId) {
  const building = cityBuildings[room]
  const { trim } = building
  const { add, mount } = boxScene(scene)
  const obstacles: Footprint[] = []
  scene.background = new Color(0x302a30)
  scene.add(new HemisphereLight(0xffe6be, 0x8c777f, 2.45))
  const light = new PointLight(0xffdb9c, 48, 23)
  light.position.set(0, 4.3, -6)
  scene.add(light)
  const wall = room === 'greenhouse' ? 0xb5cdaf : 0xe4c6a9
  add({ x: 0, z: 0, y: -0.15, w: roomWidth, h: 0.3, d: roomDepth }, 0xa4846d)
  add({ x: 0, z: 0, y: 5.3, w: roomWidth, h: 0.4, d: roomDepth }, 0xb59681)
  add({ x: 0, z: -roomDepth / 2, y: 2.5, w: roomWidth, h: 5, d: 0.4 }, wall)
  for (const x of [-1, 1]) {
    add({ x: (x * roomWidth) / 2, z: 0, y: 2.5, w: 0.4, h: 5, d: roomDepth }, wall)
    add({ x: x * 6.5, z: roomDepth / 2, y: 2.5, w: 9, h: 5, d: 0.4 }, wall)
    for (const z of [-8, 0, 8]) {
      add({ x: x * 10.77, z, y: 3.1, w: 0.1, h: 2.4, d: 2.2 }, 0xb9d7bd)
      add({ x: 0, z, y: 0.025, w: 3.4, h: 0.05, d: 7.8 }, trim)
    }
  }
  add({ x: 0, z: 13.9, y: 3.45, w: 4.2, h: 1.1, d: 0.6 }, trim)
  const desk = { x: 0, z: -10, w: 6, d: 2 }
  obstacles.push(desk)
  add({ ...desk, y: 0.65, h: 1.3 }, trim)
  add({ x: 0, z: -10, y: 1.4, w: 1.1, h: 0.18, d: 0.8 }, 0xffd791)
  buildFurniture(building.furniture, add, obstacles)
  return {
    obstacles,
    ...mount(),
    setStationActive(active: boolean) {
      if (room === 'lanternWorkshop') light.intensity = active ? 175 : 9
    },
  }
}

function buildFurniture(kind: CityBuilding['furniture'], add: PlaceBox, obstacles: Footprint[]) {
  const h = kind === 'shelves' ? 3.8 : kind === 'benches' ? 0.8 : 1.4
  for (const x of [-6.4, 6.4]) {
    for (const z of [-6, 1, 7]) {
      const base = { x, z, w: 3, d: 2.8 }
      obstacles.push(base)
      add({ ...base, y: h / 2, h }, furnitureColors[kind])
      if (kind === 'benches') continue
      for (const shift of [-0.75, 0.75]) {
        const color = kind === 'plants' ? 0x668269 : kind === 'lanterns' ? 0xf3b068 : 0xe3b98e
        add({ x: x + shift, z, y: h + 0.45, w: 0.8, h: 0.9, d: 0.72 }, color)
      }
    }
  }
}
