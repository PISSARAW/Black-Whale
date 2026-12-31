import { secondaryCitySites } from './secondaryCitySites'
import { atlasDistricts, districtPoint } from '@black-whale/island-kit/atlasDistricts'
import { rubicuta, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { dock } from './portDock'
import { antokibaTowerCenter, antokibaTowerScale, rubicutaScale } from './terrainModels'
import { atlasDistrictSources } from './three/atlasDistrictSources'
import { atlasHouses, type AtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import { portFrontage } from '@black-whale/island-kit/three/atlasPlaces/port-de-sortie'
import { build as buildRubicuta } from '@black-whale/island-kit/three/atlasPlaces/rubicuta'

export type HomeSite = AtlasHouse & {
  point: Point
  town: string
  key: string
  scale: number
  angle: number
  additional?: true
}

function stableIndex(houses: readonly AtlasHouse[], index: number) {
  return houses.slice(0, index).filter(({ key }) => !key).length
}

function homesForDistrict(district: (typeof atlasDistricts)[number]) {
  const town = district.entry === '48' ? '18' : district.entry
  const homes = atlasHouses(atlasDistrictSources[district.entry](true))
  return homes.map((house, index): HomeSite => ({
    ...house,
    point: districtPoint(district, house.at),
    town,
    key:
      town +
      '-' +
      (district.entry === '48' ? 'rempart-' + index : (house.key ?? stableIndex(homes, index))),
    ...((house.key || district.entry === '48') && { additional: true as const }),
    scale: district.scale,
    angle: (district.turn ?? 0) + (house.yaw ?? 0),
  }))
}

function portHomes(): HomeSite[] {
  const { edge } = dock()
  const at: [number, number] = [0, -1.65]
  const scale = 0.47
  const frontage = offset(edge, 3.8, -3.2)
  return [
    {
      point: offset(edge, 4.45 - at[1] * 0.37, -2.35),
      town: '19',
      key: '19-terminal',
      at,
      size: [8.4, 3.38, 4.7],
      scale: 0.37,
      angle: -Math.PI / 2,
      floors: 1,
      wall: '#e8d9c2',
      roof: '#a86760',
      name: 'Terminal de départ',
      use: 'hall',
    },
    {
      point: offset(frontage, 12.7 * scale, -6.25 * scale),
      town: '19',
      key: '19-tour',
      at: [-6.25, -12.7],
      size: [3.45, 8.3, 3.9],
      scale,
      angle: -Math.PI / 2,
      floors: 2,
      wall: '#e5d1b1',
      roof: '#775762',
      name: 'Tour de la baie',
      use: 'hall',
      shell: 'hip',
    },
    ...portFrontage.map(({ x, z, height }, index): HomeSite => ({
      point: offset(frontage, -z * scale, x * scale),
      town: '19',
      key: '19-' + index,
      at: [x, z],
      size: [3.15, height, 3.6],
      scale,
      angle: -Math.PI / 2,
      floors: height > 4 ? 2 : 1,
      use: index % 2 ? 'home' : 'shop',
      wall: index % 2 ? '#d0b9a2' : '#bf8a68',
      roof: index % 3 ? '#955a54' : '#775762',
    })),
  ]
}

let cached: HomeSite[] | undefined

export function atlasHomeSites() {
  cached ??= [
    {
      point: antokibaTowerCenter,
      town: '12',
      key: '12-tour-est',
      at: [0, 0],
      size: [8.6, 13, 9.3],
      wall: '#dbbf9c',
      roof: '#8f5648',
      scale: antokibaTowerScale,
      floors: 4,
      angle: 0,
      shell: 'hip',
      use: 'hall',
      name: 'Tour de l’est',
    },
    ...portHomes(),
    ...secondaryCitySites(),
    ...atlasDistricts.flatMap(homesForDistrict),
    ...atlasHouses(buildRubicuta(true)).map((house, index): HomeSite => ({
      ...house,
      point: offset(rubicuta, house.at[0] * rubicutaScale, house.at[1] * rubicutaScale),
      town: '13',
      key: '13-' + index,
      scale: rubicutaScale,
      angle: house.yaw ?? 0,
    })),
  ]
  return cached
}
