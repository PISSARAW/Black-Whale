import { tourCharacters, type TourCharacterId } from './tourCharacters'
import { createBook, type Book } from './cards/book'
import { restoreBook } from './cards/restore'
import {
  aiai,
  bunzen,
  dorias,
  easternIslet,
  eastMarker,
  hisokaBank,
  lakeOverlook,
  limeiro,
  northernCape,
  port,
  razorLighthouseApproach,
  rockyArea,
  rubicuta,
  shiso,
  soufrabi,
} from '@black-whale/island-kit/geography'
import {
  antokibaCard,
  castleGate,
  castleGoal,
  masadoraCard,
  offset,
} from '@black-whale/island-kit/placeLayout'
import { shopFixtures } from '@black-whale/island-kit/shopInteriors'
import { grandInterior } from '@black-whale/island-kit/grandInteriors'
import { caveRoom } from '@black-whale/island-kit/relativeTerrain'
import { distance, walkable, type Point } from './terrain'
import { visitRoomAt } from './worldBuildings'
import { restoreUrbanPoint } from './urbanInterior'
import { urbanDoor, urbanPlotAt, urbanRoomAt } from './urbanLayout'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import {
  clearLegacyCityPosition,
  outerCity,
  savedCityPosition,
  savedOuterCity,
} from './outerCities'
import { outerSpawn, outerWorldPoint } from './outerCityWorld'

export type CardId = 'beacon' | 'tidal-key' | 'echo'
export type Placement =
  'Carte du manga' | 'Position approximative' | 'Emplacement proposé' | 'Site de jeu'

type Place = Point & {
  name: string
  shortName: string
  description: string
  placement: Placement
  card?: CardId
}

const landmarks = {
  shiso: {
    ...shiso,
    name: 'Arbre de Shiso',
    shortName: 'Shiso',
    placement: 'Carte du manga',
    description:
      'Monte l’escalier de la tour pour entrer chez Eta. Antokiba est au nord et Rubicuta au sud.',
  },
  lookout: {
    ...antokibaCard,
    name: 'Antokiba',
    shortName: 'Antokiba',
    placement: 'Carte du manga',
    description:
      'Les concours de la ville sont annoncés sur la place. Une carte flotte au pied du tableau.',
    card: 'beacon',
  },
  rubicuta: {
    ...rubicuta,
    name: 'Rubicuta',
    shortName: 'Rubicuta',
    placement: 'Position approximative',
    description:
      'Au sud de Shiso, la rue pavée monte jusqu’à la terrasse. Le manga situe Rubicuta sur son plan local.',
  },
  rock: {
    ...rockyArea,
    name: 'Zone rocheuse',
    shortName: 'Zone rocheuse',
    placement: 'Position approximative',
    description:
      'Les formations rocheuses et les galeries se trouvent sur le trajet vers Masadora. Leurs positions sont estimées.',
  },
  pool: {
    ...masadoraCard,
    name: 'Masadora',
    shortName: 'Masadora',
    placement: 'Position approximative',
    description:
      'Les tours rondes encadrent le parvis à damier. Cherche le comptoir de cartes de sort.',
    card: 'tidal-key',
  },
  lake: {
    ...lakeOverlook,
    name: 'Lac de l’itinéraire',
    shortName: 'Lac',
    placement: 'Position approximative',
    description:
      'Le plan du lac guide l’arrivée par le nord-ouest vers Masadora. La rive est accessible à pied.',
  },
  quay: {
    ...port,
    name: 'Port de sortie',
    shortName: 'Port de sortie',
    placement: 'Position approximative',
    description:
      'Le quai et la tour d’Elena occupent la baie à l’ouest de Masadora. Le secteur de la baie est estimé.',
  },
  dorias: {
    ...dorias,
    name: 'Dorias',
    shortName: 'Dorias',
    placement: 'Position approximative',
    description: 'Les tourelles du casino se dressent au bout de l’allée boisée, au sud de Shiso.',
  },
  soufrabi: {
    ...soufrabi,
    name: 'Soufrabi',
    shortName: 'Soufrabi',
    placement: 'Emplacement proposé',
    description:
      'Le phare et les étals de poissons rythment le littoral de Soufrabi. La côte précise reste inconnue.',
  },
  razor: {
    ...razorLighthouseApproach,
    name: 'Phare de Razor',
    shortName: 'Phare de Razor',
    placement: 'Emplacement proposé',
    description: 'Le sentier du quai longe la côte et tourne vers le perron du gymnase fortifié.',
  },
  seaCave: {
    ...caveRoom,
    name: 'Grotte du dieu de la mer',
    shortName: 'Grotte du dieu de la mer',
    placement: 'Emplacement proposé',
    description:
      'Depuis le perron du phare, suis la rive puis descends dans le passage sous-marin.',
  },
  aiai: {
    ...aiai,
    name: 'Aiai',
    shortName: 'Aiai',
    placement: 'Emplacement proposé',
    description:
      'Le ballon en cœur indique l’entrée de la ville de l’amour. Le manga ne situe pas Aiai sur la carte.',
  },
  hisoka: {
    ...hisokaBank,
    name: 'Rive où le groupe retrouve Hisoka',
    shortName: 'Rive de Hisoka',
    placement: 'Emplacement proposé',
    description:
      'Au-delà de la promenade d’Aiai, le sentier longe la lisière et rejoint le plan d’eau.',
  },
  bunzen: {
    ...bunzen,
    name: 'Bunzen',
    shortName: 'Bunzen',
    placement: 'Emplacement proposé',
    description:
      'Deux piliers marquent l’entrée de Bunzen et le chemin vers la clairière du rituel.',
  },
  limeiro: {
    ...limeiro,
    name: 'Limeiro',
    shortName: 'Limeiro',
    placement: 'Emplacement proposé',
    description:
      'Le château domine les toitures de la ville. Le jeu place ici le sceau de l’expédition.',
  },
  bridge: {
    ...offset(castleGate, 0, 1.4),
    name: 'Porte du château',
    shortName: 'Porte du château',
    placement: 'Site de jeu',
    description: 'Le sceau de l’expédition réagit à la carte du Parvis, disponible à Masadora.',
  },
  shrine: {
    ...castleGoal,
    name: 'Cour du château',
    shortName: 'Cour du château',
    placement: 'Site de jeu',
    description: 'La dernière carte de l’expédition flotte dans la cour intérieure.',
    card: 'echo',
  },
  east: {
    ...eastMarker,
    name: 'Repère oriental',
    shortName: 'Repère oriental',
    placement: 'Position approximative',
    description: 'Le plan montre un symbole dans ce secteur. Son identité reste ouverte.',
  },
  north: {
    ...northernCape,
    name: 'Rivage nord',
    shortName: 'Rivage nord',
    placement: 'Site de jeu',
    description: 'Depuis la péninsule, on voit les îlots du nord dessinés sur la carte.',
  },
  islet: {
    ...easternIslet,
    name: 'Îlot du sud-est',
    shortName: 'Îlot du sud-est',
    placement: 'Carte du manga',
    description:
      'Ce rivage insulaire est dessiné au large. Utilise le déplacement rapide pour revenir sur le continent.',
  },
} satisfies Record<string, Place>

export type PlaceId = keyof typeof landmarks
export const places: Record<PlaceId, Place> = landmarks
export const placeIds = Object.keys(landmarks) as PlaceId[]
export const mapPlaces = placeIds.filter((id) => id !== 'bridge' && id !== 'shrine')

export const cards: { id: CardId; name: string; hint: string; detail: string; symbol: string }[] = [
  {
    id: 'beacon',
    name: 'Insigne du concours',
    hint: 'À Antokiba, près du tableau des concours.',
    detail: 'Le tableau de la place annonce les épreuves du mois.',
    symbol: '✦',
  },
  {
    id: 'tidal-key',
    name: 'Carte du Parvis',
    hint: 'À Masadora, sur le parvis des cartes de sort.',
    detail: 'Son aura est accordée au sceau de la porte du château.',
    symbol: '≋',
  },
  {
    id: 'echo',
    name: 'Sceau de Limeiro',
    hint: 'Dans la cour du château de Limeiro, après la porte scellée.',
    detail: 'La troisième carte de l’expédition.',
    symbol: '◇',
  },
]

export type Expedition = {
  position: Point
  found: CardId[]
  bridgeOpen: boolean
  book: Book
  character?: TourCharacterId
}

export function describePlace(id: PlaceId | undefined, expedition: Expedition) {
  if (!id) return 'Suis les panneaux et franchis les passages balisés pour explorer les secteurs.'
  if (id === 'bridge' && expedition.bridgeOpen) return 'La porte est ouverte. Avance vers la cour.'
  if (id === 'bridge' && expedition.found.includes('tidal-key'))
    return 'Utilise la carte du Parvis pour dissiper le sceau.'
  return places[id].description
}

export function startExpedition(): Expedition {
  return { position: { ...shiso }, found: [], bridgeOpen: false, book: createBook() }
}

export function nearbyPlace(position: Point): PlaceId | undefined {
  let nearest: PlaceId | undefined
  let range = 4.5
  for (const id of placeIds) {
    const gap = distance(position, places[id])
    if (gap >= range) continue
    nearest = id
    range = gap
  }
  return nearest
}

function finiteCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function parsePoint(value: unknown): Point | undefined {
  if (!value || typeof value !== 'object' || !('x' in value) || !('y' in value)) return
  const { x, y } = value
  if (finiteCoordinate(x) && finiteCoordinate(y)) {
    const state = 'storey' in value ? parseStorey(value.storey) : undefined
    if (state) return restoreUrbanPoint({ x, y, storey: state })
    return { x, y }
  }
}

function parseStorey(value: unknown): Point['storey'] {
  if (!value || typeof value !== 'object' || !('entry' in value) || !('floor' in value)) return
  const { entry, floor } = value
  if (typeof entry !== 'string' || typeof floor !== 'number' || !Number.isInteger(floor)) return
  return { entry, floor, ...('stair' in value && value.stair === true && { stair: true }) }
}

function resumePosition(point: Point | undefined, bridgeOpen: boolean) {
  if (!point) return { ...shiso }
  if (walkable(point, bridgeOpen)) return point
  const lot = urbanRoomAt(point)
  if (lot) return urbanDoor(lot, 0.72)
  const frontage = urbanPlotAt(point, 0.13)
  if (frontage?.streetFront) return urbanDoor(frontage, 0.72)
  const findDoorstep = () => {
    const entry = visitRoomAt(point)
    const doorstep = entry && (shopFixtures(entry) || grandInterior(entry)) && worldSites.get(entry)
    return doorstep && walkable(doorstep, bridgeOpen) ? { ...doorstep } : { ...shiso }
  }
  return findDoorstep()
}

export function restoreExpedition(raw: string | null, legacy: boolean): Expedition {
  if (!raw) return startExpedition()
  const saved = JSON.parse(raw)
  if (!saved || typeof saved !== 'object') return startExpedition()
  const found = cards
    .filter(({ id }) => Array.isArray(saved.found) && saved.found.includes(id))
    .map(({ id }) => id)
  const book = restoreBook(saved.book)
  const bridgeOpen =
    saved.bridgeOpen === true &&
    (found.includes('tidal-key') || book.flags.includes('chateau-ouvert'))
  const position = migrateOuterPosition(book) ?? (legacy ? undefined : parsePoint(saved.position))
  const character = tourCharacters.find(({ id }) => id === saved.character)?.id

  return {
    position: resumePosition(position, bridgeOpen),
    character,
    found: bridgeOpen ? found : found.filter((id) => id !== 'echo'),
    bridgeOpen,
    book,
  }
}

function migrateOuterPosition(book: Book) {
  const fields = book.field.fields
  const city = outerCity(savedOuterCity(fields))
  if (!city) return
  const local = savedCityPosition(fields, city.id)
  clearLegacyCityPosition(fields, city.id)
  const world = local && outerWorldPoint(city, local)
  return world && walkable(world, false) ? world : outerSpawn(city)
}
