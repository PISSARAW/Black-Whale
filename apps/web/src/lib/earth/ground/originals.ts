import { landscape } from './meteor/landscape'
import { itinerary, street, panorama } from './meteor/visit'
import { Color, Group, Scene, HemisphereLight, DirectionalLight, InstancedMesh } from 'three'
import { disposeBanquetDetails } from '../../tour/banquetDetailBuilder'
import { buildNeighborhood } from '../../../../demos/sarasa/meteor-city/neighborhood'
import { buildChurchApproach } from '../../../../demos/sarasa/meteor-city/churchApproach'
import { buildDump } from '../../../../demos/sarasa/meteor-city/dump'
import { createLighting } from '../../../../demos/sarasa/meteor-city/lighting'
import { clip } from '../../../routes/tour/meteor-city/clip'
import { placements, starts } from '../../../routes/tour/meteor-city/walking'
import { addCrossings } from '../../../routes/tour/meteor-city/crossings'
import { terrain } from '../../../../demos/tome-0/terrain'
import { homes, study, villageHomes } from '../../../../demos/tome-0/villageHomes'
import { batch } from '../../../../demos/tome-0/forms'
import { archive, villageDetail } from '../../../../demos/tome-0/dressing'
import { marketSquare } from '../../../../demos/tome-0/marketSquare'
import { cityBuildings } from '../../../routes/greed-island/cityPlaces'
import { buildCity, cityWalkable } from '../../../routes/greed-island/cityScenery'
import { populateIsland } from '../../../routes/greed-island/scenery'
import { waypoints } from '../../../routes/greed-island/course'
import type { Point } from './metres'

import type { PerspectiveCamera } from 'three'
import type { Eye } from './render'
import type { DeckNavigation } from './deckNavigation'
export type ViewStop = { label: [string, string]; x: number; z: number; yaw: number; look: number }
export type Original = {
  stops?: ViewStop[]
  nav?: DeckNavigation
  frame?: (camera: PerspectiveCamera, v: Eye) => void
  floor?: (p: Point) => number
  look?: number
  names?: [string, string]
  source: string
  at: [number, number, number]
  extent: number
  accepts: (p: Point) => boolean
  dispose: () => void
}
function release(model: Group) {
  model.traverse((o) => {
    if (o instanceof InstancedMesh) o.dispose()
  })
  disposeBanquetDetails(model)
}
export function meteor(scene: Scene, id: number, late: boolean): Original {
  const model = new Group()
  model.name = 'meteor-streets'
  function add(name: string, part: Group) {
    const at = placements[name]!
    part.position.set(at.x, 0, at.z)
    part.rotation.y = (at.turn * Math.PI) / 2
    part.name = name
    clip(part, at.bounds)
    model.add(part)
  }
  add('quartier', buildNeighborhood())
  if (late) {
    add('abords', buildChurchApproach())
    add('decharge', buildDump())
    addCrossings(model)
  }
  const key = id === 61 ? 'abords' : id === 62 ? 'decharge' : 'quartier'
  const stops = itinerary(key, late)
  const [x, z, turn] = starts[key]!
  const light = createLighting(scene)
  light.shadeModel(model)
  light.setLighting('exterior', model)
  model.add(landscape(late))
  scene.add(model)
  return {
    source: 'meteor-city/' + key,
    stops,
    frame: panorama,
    look: stops[0]?.look ?? 0,
    at: stops[0] ? [stops[0].x, stops[0].z, stops[0].yaw] : [x, z, Math.PI + (turn * Math.PI) / 2],
    extent: late ? 93 : 37,
    accepts: (p) => street(p, late),
    dispose() {
      light.dispose()
      release(model)
    },
  }
}
const trunks = [
  [-4.7, 3.3, 0.81],
  [4.3, 2, 0.73],
  [-5.65, -4, 0.71],
  [3.35, -7, 0.65],
] as const
function inClearing({ x, z }: Point) {
  if (Math.hypot(x, z) > 8.4) return false
  const path = 0.42 * Math.sin(((z + 1.42) * 0.5) / 0.9)
  if (z > -1.7 && z < 6.2 && (z < 0.7 || z > 5.5) && Math.abs(Math.abs(x - path) - 2.34) < 0.35)
    return false
  return (
    !homes.some(([a, b, r]) => Math.hypot(x - a, z - b) < 2.7 * r + 0.22) &&
    !trunks.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.22)
  )
}
function elderHouse(scene: Scene): Original {
  const root = new Group()
  const land = new Group()
  study(land)
  batch(land)
  root.add(land)
  archive(root)
  scene.background = new Color(0x46352c)
  const light = new DirectionalLight(0xffebcf, 1.8)
  light.position.set(3, 6, 3)
  scene.add(root, light, new HemisphereLight(0xfff0ce, 0x92745f, 1.8))
  return {
    source: 'tome-0/study',
    at: [0, 3.2, Math.PI],
    extent: 14,
    look: 0.12,
    accepts: ({ x, z }) =>
      Math.hypot(x, z) < 4.4 && z > -3.1 && (Math.abs(x) > 1.95 || Math.abs(z + 0.85) > 0.95),
    dispose: () => release(root),
  }
}
function kurta(scene: Scene, id: number): Original {
  const root = new Group()
  if (id === 131) return elderHouse(scene)
  const market = id === 65
  if (market) marketSquare(root)
  else {
    terrain(root, false)
    villageDetail(root, true)
    const land = new Group()
    villageHomes(land)
    batch(land)
    root.add(land)
  }
  scene.background = new Color(market ? 0xb7d2dc : 0xb6c4ac)
  const sun = new DirectionalLight(0xffe6bc, 2.1)
  sun.position.set(-14, 22, 10)
  scene.add(root, sun, new HemisphereLight(0xfff4db, 0x646548, 1.65))
  return {
    source: market ? 'tome-0/nancha' : 'tome-0/village',
    at: [0, 7, Math.PI],
    extent: 48,
    accepts: market ? (p) => Math.abs(p.x) < 2.5 && Math.abs(p.z) < 10 : inClearing,
    dispose: () => release(root),
  }
}
function greed(scene: Scene, id: number): Original {
  if (id === 67 || id === 71) {
    const route = populateIsland(scene)
    route.placeCompanion(null)
    scene.background = new Color(0xe4c89e)
    return {
      source: 'greed-island/route',
      at: [0, id === 67 ? -15 : 3 - waypoints.badlands, id === 67 ? 0 : Math.PI],
      extent: 160,
      accepts: (p) => Math.abs(p.x) < 2 && p.z < -8 && p.z > -171,
      dispose: route.dispose,
    }
  }
  const city = id === 68 ? 'antokiba' : 'masadora'
  const shop = cityBuildings.spellShop
  const model = buildCity(scene, city)
  return {
    source: 'greed-island/' + city,
    look: id === 70 ? -0.12 : 0,
    at: city === 'antokiba' ? [0, -5, Math.PI] : [shop.x - 6, shop.z + 19, Math.PI - 0.3],
    extent: 1400,
    accepts: (p) => cityWalkable({ ...p, city, yaw: 0 }, model.obstacles),
    dispose: model.dispose,
  }
}
export function builder(id: number) {
  if ([60, 61, 62].includes(id)) return meteor
  if ([63, 64, 65, 131].includes(id)) return kurta
  if ([67, 68, 70, 71].includes(id)) return greed
}
