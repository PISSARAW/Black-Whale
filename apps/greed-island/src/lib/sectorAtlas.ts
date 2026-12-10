import plans from './assets/sector-plans.json'
import type { PlaceId } from './island'

export type SectorEntry = {
  id: string
  name: string
  note: string
  links: string[][]
  board: string
}
export type Node = [
  name: string,
  x: number,
  y: number,
  kind: string,
  ids: string[],
  labelSide: string,
]
export type Board = {
  title: string
  note: string
  terrain: string
  nodes: Node[]
  edges: [number, number, string][]
}

export const sectorEntries = plans.entries as Record<string, SectorEntry>
export const boards = plans.boards as unknown as Record<string, Board>
export const boardTerrain = plans.terrain as unknown as Record<string, [string, string][]>
export const sectors = Object.entries(boards).map(([id, board]) => ({
  id,
  title: board.title,
  entries: Object.values(sectorEntries).filter((entry) => entry.board === id),
}))

export const sectorByPlace: Partial<Record<PlaceId, string>> = {
  shiso: '11',
  lookout: '12',
  rubicuta: '13',
  rock: '16',
  pool: '18',
  lake: '17',
  quay: '19',
  dorias: '21',
  soufrabi: '22',
  razor: '67',
  seaCave: '95',
  aiai: '23',
  hisoka: '69',
  bunzen: '20',
  limeiro: '24',
  shrine: '85',
  east: 'repere-e',
}

export function sectorEntry(id: string | null) {
  return id && Object.hasOwn(sectorEntries, id) ? sectorEntries[id] : undefined
}

export function relatedEntries(entry: SectorEntry) {
  const local = boards[entry.board].nodes.flatMap((node) => node[4])
  return [...new Set([entry.id, ...local])].map((id) => sectorEntries[id])
}

const roomBuildings = new Set([
  'Caveau de Riquewihr',
  'Comptoir',
  'Amandine',
  'Wig & Pen',
  'Boutique de sorts',
  'Comptoir d’échange',
  'Bureau du port',
  'Tour d’Elena',
  'Commerce de poisson',
  'Bar de Bopobo',
  'Édifice de la princesse',
  'Boutique',
  'Agence des refuges',
  'Vidéoclub',
  'École de langues',
])

export function roomNode(node: Node) {
  return node[3] === 'room' || roomBuildings.has(node[0])
}

export function entryNode(entry: SectorEntry) {
  const matches = boards[entry.board].nodes.filter((node) => node[4].includes(entry.id))
  return matches.find(roomNode) ?? matches[0]
}
