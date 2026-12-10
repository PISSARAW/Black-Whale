export const antokibaExchange = {
  entry: '39',
  label: 'Comptoir d’échange',
  width: 7.6,
  depth: 7.6,
  ceiling: 3.78,
  doorway: 2.04,
  doorHeight: 2.84,
  aisle: { axis: 'z', x: 0, z: 0.02, opening: 2.08, height: 2.91 },
  cases: { xScale: 1.27, zShift: 1.96, sourceCenter: -2.485 },
  counter: { x: 0, z: -1.904, width: 4.55, depth: 0.89, height: 1.16 },
} as const

export const masadoraExchange = {
  entry: '52',
  label: 'Comptoir de Masadora',
  width: 6.35,
  depth: 6.7,
  ceiling: 3.63,
  doorway: 1.94,
  doorHeight: 2.64,
  threshold: 1.96,
  counter: { x: 0, z: -1.5, width: 3.86, depth: 0.94, height: 1.08 },
} as const

export function exchangeInterior(entry?: string) {
  if (entry === antokibaExchange.entry) return antokibaExchange
  if (entry === masadoraExchange.entry) return masadoraExchange
}

export function isExchangeBuilding(label?: string) {
  return label === antokibaExchange.label || label === masadoraExchange.label
}

const { width, aisle, cases } = antokibaExchange
export const exchangePartitions = [-1, 1].map((side) => ({
  x: (side * (width + aisle.opening)) / 4,
  z: aisle.z,
  width: (width - aisle.opening) / 2,
  depth: 0.23,
}))

const antokibaFixtures = [
  ...[-3.82, -1.15].map((x) => ({
    x: (x - cases.sourceCenter) * cases.xScale,
    z: cases.zShift - 0.32,
    width: 1.19 * cases.xScale,
    depth: 2.12,
    height: 1.12,
  })),
  antokibaExchange.counter,
]

export const exchangeFixtures = (entry: string) => {
  if (entry === antokibaExchange.entry) return antokibaFixtures
  if (entry === masadoraExchange.entry) return [masadoraExchange.counter]
}

export function exchangeRoom(entry: string, z: number) {
  if (entry === antokibaExchange.entry)
    return {
      entry,
      name: z > aisle.z ? 'Salle de vente d’Antokiba' : 'Poste de renseignements d’Antokiba',
    }
  if (entry === masadoraExchange.entry)
    return {
      entry,
      name:
        z > masadoraExchange.threshold
          ? 'Seuil du dôme de Masadora'
          : 'Comptoir d’échange de Masadora',
    }
}
