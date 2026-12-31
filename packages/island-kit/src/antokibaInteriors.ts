export const wigAndPen = {
  entry: '35',
  width: 5.7,
  depth: 5.9,
  ceiling: 3.34,
  doorway: 1.73,
  doorHeight: 2.67,
  threshold: 1.78,
  writingTable: { x: 1.66, z: -1.14, width: 1.35, depth: 0.71, height: 0.89 },
  cabinet: { x: -2.37, z: -1.34, width: 0.57, depth: 1.72, height: 1.16 },
} as const

export const amandine = {
  entry: '36',
  width: 5.7,
  depth: 6.6,
  ceiling: 3.56,
  doorway: 1.82,
  threshold: 1.64,
  passage: { x: 0.19, z: 1.64, width: 1.87, height: 2.49 },
  display: { x: -1.73, z: -0.5, width: 1.13, depth: 1.51, height: 0.94 },
  counter: { x: 1.77, z: -2.12, width: 1.29, depth: 0.68, height: 1.01 },
  cabinet: { x: -1.12, z: -2.93, width: 2.67, depth: 0.48, height: 1.42 },
} as const

export function antokibaInterior(entry?: string) {
  if (entry === wigAndPen.entry) return wigAndPen
  if (entry === amandine.entry) return amandine
}

export function isAntokibaShop(label?: string) {
  return label === 'Wig & Pen' || label === 'Amandine'
}

const { passage } = amandine
export const amandinePartitions = [
  [-amandine.width / 2, passage.x - passage.width / 2],
  [passage.x + passage.width / 2, amandine.width / 2],
].map(([start, end]) => ({
  x: (start + end) / 2,
  z: passage.z,
  width: end - start,
  depth: 0.23,
}))

export function antokibaFixtures(entry: string) {
  if (entry === wigAndPen.entry) return [wigAndPen.writingTable, wigAndPen.cabinet]
  if (entry === amandine.entry) return [amandine.display, amandine.counter, amandine.cabinet]
}

export function antokibaRoom(entry: string, z: number) {
  if (entry === wigAndPen.entry)
    return { entry, name: z > wigAndPen.threshold ? 'Seuil de Wig & Pen' : 'Wig & Pen' }
  if (entry === amandine.entry)
    return { entry, name: z > amandine.threshold ? 'Porche d’Amandine' : 'Amandine' }
}
