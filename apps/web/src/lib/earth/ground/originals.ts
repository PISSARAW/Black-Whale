import { landscape } from './meteor/landscape'
import { itinerary, street, panorama } from './meteor/visit'
import { Color, Group, Scene, InstancedMesh } from 'three'
import { disposeBanquetDetails } from '../../tour/banquetDetailBuilder'
import { buildNeighborhood } from '../../../../demos/sarasa/meteor-city/neighborhood'
import { buildChurchApproach } from '../../../../demos/sarasa/meteor-city/churchApproach'
import { buildDump } from '../../../../demos/sarasa/meteor-city/dump'
import { createLighting } from '../../../../demos/sarasa/meteor-city/lighting'
import { clip } from '../../../routes/tour/meteor-city/clip'
import { placements, starts } from '../../../routes/tour/meteor-city/walking'
import { addCrossings } from '../../../routes/tour/meteor-city/crossings'
import { kurta } from './kurta/site'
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
  indoor?: boolean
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
