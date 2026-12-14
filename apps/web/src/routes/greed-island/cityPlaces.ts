import type { CityDestination, CityId } from './cityMap'

export type DistrictStyle =
  'tournament' | 'gardens' | 'market' | 'homes' | 'lanterns' | 'arcades' | 'terraces'

const districts: Record<DistrictStyle, string> = {
  tournament: 'Quartier du tournoi',
  gardens: 'Quartier des jardins',
  market: 'Quartier du marché',
  homes: 'Quartier des maisons basses',
  lanterns: 'Quartier des lanternes',
  arcades: 'Quartier des arcades',
  terraces: 'Quartier des terrasses',
}

export function districtStyle(city: CityId, x: number, z: number): DistrictStyle {
  if (city === 'antokiba') {
    if (x <= -110) return 'gardens'
    if (x >= 110) return 'market'
    return Math.abs(z) < 130 ? 'tournament' : 'homes'
  }
  if (x <= -110) return 'lanterns'
  if (x >= 110) return 'arcades'
  return z < -170 ? 'terraces' : 'market'
}

export function districtName(style: DistrictStyle) {
  return districts[style]
}

export type CityBuilding = {
  city: CityId
  name: string
  x: number
  z: number
  trim: number
  furniture: 'benches' | 'stalls' | 'plants' | 'shelves' | 'lanterns' | 'exhibits'
  station: string
  description: string
  destination?: CityDestination
}

export const cityBuildings = {
  tournamentHouse: {
    city: 'antokiba',
    name: 'Maison du tournoi',
    x: 54,
    z: -16,
    trim: 0xa65543,
    furniture: 'benches',
    station: 'Table des inscriptions',
    description:
      'Les concurrents s’inscrivent ici. Observe la main de ton adversaire avant de jouer.',
    destination: 'tournament',
  },
  marketHall: {
    city: 'antokiba',
    name: 'Halle des concours',
    x: 318,
    z: 32,
    trim: 0xbf774c,
    furniture: 'stalls',
    station: 'Registre des concours',
    description: 'Consulte le calendrier des épreuves et les cartes remises aux vainqueurs.',
    destination: 'notice',
  },
  greenhouse: {
    city: 'antokiba',
    name: 'Serre des jardins',
    x: -318,
    z: 224,
    trim: 0x567957,
    furniture: 'plants',
    station: 'Carnet des jardiniers',
    description:
      'Les jardiniers font pousser ici les jeunes arbres des promenades. Les bacs près des vitres sont réservés aux semis.',
  },
  spellShop: {
    city: 'masadora',
    name: 'Boutique de sorts',
    x: 52,
    z: -52,
    trim: 0x795277,
    furniture: 'shelves',
    station: 'Comptoir des sorts',
    description: 'Les sachets de sorts et les exemplaires offerts se retirent au comptoir.',
    destination: 'shop',
  },
  lanternWorkshop: {
    city: 'masadora',
    name: 'Atelier des lanternes',
    x: -518,
    z: -175,
    trim: 0xb25e65,
    furniture: 'lanterns',
    station: 'Établi des lanternes',
    description:
      'Les artisans assemblent les cadres ici. Les verres ambrés éclairent les rues, les verres violets marquent les portes.',
  },
  arcadeGallery: {
    city: 'masadora',
    name: 'Galerie des arcades',
    x: 518,
    z: 220,
    trim: 0x578397,
    furniture: 'exhibits',
    station: 'Maquette de Masadora',
    description:
      'La maquette montre le marché au centre, les ateliers à l’ouest et la promenade des arcades à l’est.',
  },
} as const satisfies Record<string, CityBuilding>

export type BuildingId = keyof typeof cityBuildings
export const buildingEntries = Object.entries(cityBuildings) as [BuildingId, CityBuilding][]
export const roomWidth = 22
export const roomDepth = 28

export function restoreBuilding(value: unknown, city: CityId): BuildingId | null {
  return (
    buildingEntries.find(([id, building]) => id === value && building.city === city)?.[0] ?? null
  )
}
