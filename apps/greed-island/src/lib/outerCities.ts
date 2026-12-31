import { aspect } from '@black-whale/island-kit/geography'

export type CityDistrict = {
  name: string
  z: number
  style: 'market' | 'gardens' | 'terraces' | 'civic' | 'park'
}
type OuterCity = {
  id: string
  town: '12' | '18'
  name: string
  gate: { x: number; y: number }
  districts: CityDistrict[]
}

export const cityLimits = { width: 110, south: -380, north: 422 }
export const cityEntrance = { x: 0, z: -360 }
export const outerCities: OuterCity[] = [
  {
    id: 'antokiba-faubourgs',
    town: '12',
    name: 'Les grands faubourgs d’Antokiba',
    gate: { x: 258, y: 207 * aspect },
    districts: [
      { name: 'Porte du Levant', z: -347, style: 'market' },
      { name: 'Quartier des moulins', z: -189, style: 'terraces' },
      { name: 'Les longues halles', z: -18, style: 'market' },
      { name: 'Verger du nord', z: 162, style: 'gardens' },
      { name: 'Place des remparts', z: 375, style: 'civic' },
    ],
  },
  {
    id: 'masadora-faubourgs',
    town: '18',
    name: 'Les grandes avenues de Masadora',
    gate: { x: 233, y: 153.5 * aspect },
    districts: [
      { name: 'Porte des Observatoires', z: -347, style: 'terraces' },
      { name: 'Les grandes serres', z: -180, style: 'gardens' },
      { name: 'Place des horloges', z: -7, style: 'civic' },
      { name: 'Promenade des canaux', z: 170, style: 'park' },
      { name: 'Quartier des grandes coupoles', z: 375, style: 'civic' },
    ],
  },
]

export const outerCity = (id?: string) => outerCities.find((city) => city.id === id)
export type OuterCityPlan = NonNullable<ReturnType<typeof outerCity>>
export type CityPosition = { x: number; z: number }

const activeCityKey = 'ville:quartiers-exterieurs'
const positionKey = (id: string) => 'ville:position:' + id

export function savedOuterCity(fields: Record<string, string>) {
  return outerCity(fields[activeCityKey])?.id
}

export function savedCityPosition(fields: Record<string, string> | undefined, id: string) {
  const pair = fields?.[positionKey(id)]?.split(',')
  if (pair?.length !== 2) return
  const [x, z] = pair.map(Number)
  if (Math.abs(x) < cityLimits.width && z > cityLimits.south && z < cityLimits.north)
    return { x, z }
}

export function clearLegacyCityPosition(fields: Record<string, string>, id: string) {
  delete fields[activeCityKey]
  delete fields[positionKey(id)]
}
