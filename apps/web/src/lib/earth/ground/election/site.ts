import type { Scene } from 'three'
import type { Original, ViewStop } from '../originals'
import { sceneryView } from '../sceneryView'
import { District } from '../york/city'
import { city, election, hospital } from './city'
import { parasta } from './parasta'
import { worldTree, treeStops } from './tree'
const cityStops: ViewStop[] = [
  { label: ['Headquarters', 'Siège'], x: 0, z: -32, yaw: 0, look: -0.35 },
  { label: ['Hospital', 'Hôpital'], x: -44, z: -20, yaw: 0, look: -0.22 },
]
const airportStops: ViewStop[] = [
  { label: ['Parasta', 'Parasta'], x: 0, z: -44, yaw: 0, look: -0.12 },
  { label: ['Terminal', 'Terminal'], x: 0, z: 3, yaw: 0, look: -0.22 },
]
type Site = [string, (p: District) => void, number, number, number, ViewStop[]?]
const sites: Record<number, Site> = {
  103: ['swardani', city, 0, 0, 190, cityStops],
  104: ['election', election, -16, -0.13, 15],
  105: ['hospital', hospital, -3.3, 0.055, 5],
  106: ['parasta', parasta, 0, 0, 155, airportStops],
  107: ['airport', parasta, 0, 0, 155, [airportStops[1]!, airportStops[0]!]],
  108: ['world-tree', worldTree, 0, 0, 2750, treeStops],
}
export function electionSite(scene: Scene, id: number): Original {
  const [name, build, z, look, extent, stops] = sites[id]!
  const p = new District()
  build(p)
  p.skyline()
  const start = stops?.[0]
  const model = sceneryView(scene, p, {
    source: 'election/' + name,
    at: start ? [start.x, start.z, start.yaw] : [0, z, 0],
    look: start?.look ?? look,
    extent,
    onFrame: (v) => {
      p.night.value = v.darkness ?? Number(!!v.night)
    },
  })
  return { ...model, stops }
}
