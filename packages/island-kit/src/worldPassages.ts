import {
  aiaiPromenadeGate,
  antokiba,
  bunzenGateCenter,
  caveShore,
  doriasTrailArrival,
  lakeOverlook,
  limeiroLowerTownArrival,
  mapPoint,
  masadora,
  port,
  rockyArea,
  rubicuta,
  rubicutaParapetArrival,
  rubicutaTerraceArrival,
  shiso,
  soufrabi,
  soufrabiCoastalArrival,
  type Point,
} from './geography'
import { localLandmarks } from './localLandmarks'
import { atlasRoomEntries } from './atlasRoomLayout'
import { offset } from './placeLayout'
import { caveRoom } from './relativeTerrain'
import { buildings } from './settlementLayout'
import { exchangeInterior } from './exchangeInteriors'
import { antokibaInterior } from './antokibaInteriors'
import { civicInterior, portOffice } from './civicInteriors'
import { goreinuRestaurant, nickes, nickesArrival } from './narrativeInteriors'
import { shopFixtures } from './shopInteriors'
import { streetInterior } from './streetInteriors'
import { harborInterior } from './harborInteriors'
import { grandInterior, limeiroCastle } from './grandInteriors'
import { sectorArrival } from './sectorEntrances'

type Building = (typeof buildings)[number]

type LocalEntrance = {
  entry: string
  node?: string
  label: string
  point: Point
  sealed?: boolean
}

type Destination = [entry: string, node?: string]

const buildingTargets: Record<string, Destination> = {
  [goreinuRestaurant.label]: [goreinuRestaurant.entry, goreinuRestaurant.label],
  'Maison commune': ['15', 'Maison commune'],
  'Accueil d’Eta': ['32', 'Salle d’Eta'],
  'Caveau de Riquewihr': ['34', 'Caveau de Riquewihr'],
  'Comptoir d’échange': ['39', 'Comptoir'],
  'Wig & Pen': ['35', 'Wig & Pen'],
  Amandine: ['36', 'Amandine'],
  'Cartes de sort': ['50', 'Boutique de sorts'],
  'Comptoir de Masadora': ['52', 'Comptoir d’échange'],
  Casino: ['57', 'Machines à sous'],
  'Bureau du port': ['54', 'Bureau du port'],
  'Tour d’Elena': ['54', 'Tour d’Elena'],
  'Bar de Bopobo': ['64', 'Bar de Bopobo'],
  'Marché aux poissons': ['65', 'Commerce de poisson'],
  'Phare de Razor': ['67', 'Gymnase'],
  'Édifice de la princesse': ['73', 'Édifice de la princesse'],
  'Château de Limeiro': ['85', 'Hall de Limeiro'],
}

export function buildingPassage(site: Building): LocalEntrance | undefined {
  const name = site.label
  const destination = name && buildingTargets[name]
  if (!destination) return
  const [entry, node] = destination
  return {
    entry,
    node,
    label: name,
    point: offset(site.center, 0, site.kind === 'eta' ? 0.4 : site.size[2] / 2 + 0.38),
    sealed: entry === '85',
  }
}

function trail(entry: string, label: string, point: Point) {
  return { entry, label, point }
}

const galleryApproach = offset(rockyArea, -2.05, -2.15)

// Entrances use the current game geography. The atlas documents the precision of each anchor.
export const worldTrails = [
  trail('11', 'Prairie de Shiso', offset(shiso, 3.2, 4.0)),
  trail('12', 'Rues d’Antokiba', offset(antokiba, -0.8, -8.35)),
  trail('13', 'Terrasse de Rubicuta', offset(rubicuta, 2.2, 4.5)),
  trail('14', 'Forêt vers Masadora', offset(mapPoint([342, 654]), -2, 0)),
  trail('15', 'Village des faux bandits', mapPoint([351, 639])),
  trail('16', 'Traversée rocheuse', offset(rockyArea, -1.6, 3.9)),
  trail('45', 'Passage des galeries', galleryApproach),
  trail('17', 'Berge du petit lac', offset(lakeOverlook, -3.2, 1.35)),
  trail('18', 'Abords de Masadora', offset(masadora, -1.9, 5.3)),
  trail('19', 'Baie du port', offset(port, -1.1, 3.1)),
  trail('20', 'Entrée de Bunzen', bunzenGateCenter),
  trail('21', 'Allée de Dorias', doriasTrailArrival),
  trail('22', 'Littoral de Soufrabi', soufrabiCoastalArrival),
  trail('71', 'Rive boisée près du phare', offset(soufrabi, -2.2, 8.15)),
  trail('23', 'Promenade d’Aiai', aiaiPromenadeGate),
  trail('24', 'Ville basse de Limeiro', limeiroLowerTownArrival),
]

const doors = buildings.flatMap((site) => {
  const passage = buildingPassage(site)
  return passage ? [passage] : []
})
const castle = buildings.find((site) => site.label === 'Château de Limeiro')!

function hasFurnishedInterior(entrance: LocalEntrance) {
  return (
    harborInterior(entrance.label) ||
    antokibaInterior(entrance.entry) ||
    exchangeInterior(entrance.entry) ||
    streetInterior(entrance.entry) ||
    shopFixtures(entrance.entry) ||
    grandInterior(entrance.entry)
  )
}

function arrival(entrance: LocalEntrance) {
  const civic = civicInterior(entrance.label)
  if (civic) return offset(entrance.point, 0, civic.arrival)
  if (hasFurnishedInterior(entrance)) return offset(entrance.point, 0, 0.65)
  if (entrance.entry === '67') return offset(entrance.point, 0, -0.65)
  const entersRoom = atlasRoomEntries.has(entrance.entry)
  const reach = entrance.entry === '32' ? 2.5 : entersRoom ? -0.73 : 1.15
  return offset(entrance.point, 0, reach)
}

// Entries with no supported relation to an existing region stay in the atlas.
export const worldSites = new Map([
  ...worldTrails.map(({ entry, point }) => [entry, point] as const),
  ...localLandmarks.map(({ entry, point }) => [entry, point] as const),
  ...doors
    .filter(({ label }) => label !== portOffice.label)
    .map((entrance) => [entrance.entry, arrival(entrance)] as const),
  ['11', shiso],
  [nickes.entry, nickesArrival],
  ['41', offset(localLandmarks.find(({ entry }) => entry === '41')!.point, 0.95, 0.6)],
  ['45', galleryApproach],
  ['68', caveShore],
  ['87', offset(castle.center, 0, limeiroCastle.choice.z - 1.15)],
  ['95', caveRoom],
  ['repere-s', offset(mapPoint([353, 595]), 3.0, 0)],
])

const officeEntrance = doors.find(({ label }) => label === portOffice.label)!
const officeStop = arrival(officeEntrance)

export function visitDestination(id: string) {
  if (id === '13') return rubicutaTerraceArrival
  if (id === '38') return rubicutaParapetArrival
  return id === portOffice.visit ? officeStop : (sectorArrival(id) ?? worldSites.get(id))
}

const visitEntrances = [
  nickesArrival,
  ...doors.map(({ entry }) => worldSites.get(entry)!),
  officeStop,
  worldSites.get('87')!,
]

export function isVisitEntrance(point: Point) {
  return visitEntrances.some(({ x, y }) => point.x === x && point.y === y)
}
