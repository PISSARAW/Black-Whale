import { aspect, type Point } from './geography'

// These entrances connect the existing quest scenes to the playable island.
// The placements are part of the game geography.
const locations = [
  ['60', 'Manoir', 146.5, 391],
  ['61', 'Quartier des marchands', 134.5, 407],
  ['74', 'Rivage de la Brigade', 261, 351.5],
  ['93', 'Jardin du dieu de la montagne', 134.5, 372.45],
  ['94', 'Village de l’ancien', 124, 390],
  ['96', 'Source thermale', 127.5, 318],
  ['97', 'Cavité de la disparition', 138, 369],
  ['98', 'Source de fermentation', 138, 317],
  ['99', 'Étang mystérieux', 135, 322],
  ['100', 'Arbre des récoltes', 127, 408],
  ['101', 'Boutique de la vengeance', 134.5, 403],
  ['102', 'Studio photo', 139, 438],
  ['103', 'Agence des refuges', 134, 444],
  ['104', 'Vidéoclub', 124.5, 464],
  ['105', 'École de langues', 269, 346.5],
  ['106', 'Cabine médicale', 131, 320],
  ['107', 'Club du roi', 130.5, 461],
  ['108', 'Restaurant virtuel', 87, 493],
] as const

export const sectorEntrances = locations.map(([entry, label, x, y]) => ({
  entry,
  label,
  point: { x, y },
}))

const arrivals = new Map<string, Point>(sectorEntrances.map(({ entry, point }) => [entry, point]))

export function sectorArrival(id: string) {
  return arrivals.get(id)
}

export function sectorEntranceAt({ x, y }: Point) {
  return sectorEntrances.find(({ point }) => Math.hypot(x - point.x, (y - point.y) / aspect) < 1.05)
}
