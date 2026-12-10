import { mapPoint } from './geography'
import { offset } from './placeLayout'
import { goreinuRestaurant, restaurantFixtures } from './narrativeInteriors'

export const commonHouse = {
  entry: '15',
  label: 'Maison commune',
  center: offset(mapPoint([351, 639]), 5.5, 9),
  width: 7,
  depth: 7.25,
  ceiling: 3.24,
  doorway: 1.67,
  arrival: 1.65,
  bed: { x: 2.03, z: -1.48, width: 1.57, depth: 2.59, height: 0.63 },
  bench: { x: -2.24, z: -2.94, width: 1.63, depth: 0.59, height: 0.54 },
  chest: { x: -2.87, z: -0.75, width: 0.58, depth: 1.23, height: 0.66 },
  jars: [
    { x: 2.8, z: 0.72, radius: 0.22 },
    { x: 2.99, z: 1.13, radius: 0.16 },
  ],
  villagers: { x: -1.14, z: -1.55 },
} as const

export const portOffice = {
  entry: '54',
  label: 'Bureau du port',
  visit: 'bureau-du-port',
  width: 6.65,
  depth: 6.6,
  ceiling: 3.59,
  doorway: 1.82,
  arrival: 1.1,
  doorHeight: 2.72,
  counter: { x: 0.03, z: -0.76, width: 3.61, depth: 0.83, height: 1.07 },
  cabinets: [
    { x: -2.42, z: -2.96, width: 1.25, depth: 0.36, height: 1.42 },
    { x: 2.41, z: -2.96, width: 1.26, depth: 0.36, height: 1.42 },
  ],
  bench: { x: -2.81, z: 0.72, width: 0.55, depth: 1.53, height: 0.51 },
} as const

export function civicInterior(label?: string) {
  if (label === commonHouse.label) return commonHouse
  if (label === portOffice.label) return portOffice
  if (label === goreinuRestaurant.label) return goreinuRestaurant
}

export function civicFixtures(label?: string) {
  if (label === goreinuRestaurant.label) return restaurantFixtures()
  if (label === commonHouse.label)
    return [
      commonHouse.bed,
      commonHouse.bench,
      commonHouse.chest,
      ...commonHouse.jars.map(({ x, z, radius }) => ({
        x,
        z,
        width: radius * 2,
        depth: radius * 2,
        height: 0.45,
      })),
    ]
  if (label === portOffice.label)
    return [portOffice.counter, portOffice.bench, ...portOffice.cabinets]
}
