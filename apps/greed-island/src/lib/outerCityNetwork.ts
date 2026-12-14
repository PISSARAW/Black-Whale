import { cityLimits, outerCities } from './outerCities'
import {
  boulevardHalfWidth,
  outerCauseway,
  outerCitySideAvenues,
  outerFootprints,
  outerStreets,
  outerWorldPoint,
} from './outerCityWorld'
import {
  crossStreetPosition,
  mainStreetWidth,
  outerSideStreets,
  sideStreetWidth,
  sidewalkWidth,
  streetPosition,
} from './outerStreetPlan'

const crossingNames = {
  '12': [
    'Porte du levant',
    'Rue du cap',
    'Carrefour des ateliers',
    'Place aux Charrettes',
    'Traverse des halles',
    'Rue des vergers',
  ],
  '18': [
    'Porte des Observatoires',
    'Carrefour des relieurs',
    'Place des verriers',
    'Traverse des lanternes',
  ],
}

export function outerCityNetwork(town: string) {
  const city = outerCities.find((entry) => entry.town === town)
  if (!city) return { roads: [], stops: [], buildings: [] }
  const toWorld = (x: number, z: number) => outerWorldPoint(city, { x, z })
  const legs = outerStreets(city)
  const roads = [
    { points: outerCauseway(city), width: mainStreetWidth + 2 * sidewalkWidth, paved: true },
    ...outerSideStreets(legs).map((points) => ({ points, width: sideStreetWidth, paved: true })),
    ...[0, ...outerCitySideAvenues].map((x) => ({
      points: [toWorld(x, cityLimits.south), toWorld(x, cityLimits.north)],
      width: 2 * boulevardHalfWidth,
      paved: true,
    })),
    ...city.districts.map(({ z }) => ({
      points: [toWorld(-95, z), toWorld(95, z)],
      width: 13,
      paved: true,
    })),
  ]
  const districts = city.districts.map(({ name, z }, i) => ({
    id: city.id + '-' + i,
    name,
    point: toWorld(0, z),
    district: true,
  }))
  const crossings = legs.flatMap((leg, index) => {
    const along = crossStreetPosition(leg)
    if (along === undefined) return []
    return [
      {
        id: city.id + '-carrefour-' + index,
        name: crossingNames[city.town][index],
        point: streetPosition(leg, along),
        district: true,
      },
    ]
  })
  const buildings = outerFootprints(city)
    .filter(({ width }) => width >= 5)
    .map((lot) => ({
      center: outerWorldPoint(city, lot),
      width: lot.width,
      depth: lot.depth,
      angle: Math.PI / 2,
      roof: city.town === '12' ? '#845740' : '#655e84',
    }))
  return { roads, stops: [...crossings, ...districts], buildings }
}
