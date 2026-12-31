import { inside } from './journey/coasts'
import type { Atlas, Pin, Pose, XY } from './types'

export type GroundKind =
  'town' | 'woods' | 'desert' | 'deck' | 'tower' | 'palace' | 'tree' | 'port' | 'marsh'
const themes: Partial<Record<GroundKind, number[]>> = {
  woods: [
    1, 2, 17, 20, 27, 28, 36, 82, 84, 91, 92, 110, 120, 121, 122, 123, 126, 127, 129, 130, 141, 142,
    160, 161, 164, 170, 180, 181, 184,
  ],
  desert: [58, 71, 140],
  deck: [109, 115, 116, 117, 118, 172],
  tower: [29, 44, 45, 46, 77, 79],
  palace: [37, 41, 81, 98, 99, 100, 101, 152, 162, 165, 169, 185],
  tree: [108],
  port: [14, 15, 19, 30, 78, 90, 114, 119, 132, 171],
  marsh: [18, 26, 125, 146],
}
const sectors: Record<string, GroundKind> = {
  sea: 'deck',
  mobius: 'deck',
  coast: 'port',
  landing: 'port',
  wood: 'woods',
  wild: 'woods',
  pap: 'woods',
  brion: 'town',
  hellbell: 'marsh',
  ai: 'marsh',
  zobae: 'desert',
}
// The local scene range sits between registered places and free-roam hashes.
const sectorBase = 900
const sectorNames = Object.keys(sectors)
export function sectorName(seed: number) {
  return sectorNames[seed - sectorBase]
}
// The two charts locate the same island differently. Keep the atlas coordinates
// distinct while sharing the port scene already assigned to both destinations.
function sectorScene(id: string) {
  return id === 'sector-passenger-chart' ? 'landing' : id.slice(7)
}
export function terrain(id: string): GroundKind {
  if (id.startsWith('sector-')) return sectors[sectorScene(id)] ?? 'woods'
  if (id.startsWith('free-')) return id.split('-')[1] as GroundKind
  const n = Number(id.slice(3))
  for (const [key, ids] of Object.entries(themes)) if (ids.includes(n)) return key as GroundKind
  return 'town'
}
export function seedId(id: string) {
  const sector = sectorNames.indexOf(sectorScene(id))
  if (id.startsWith('sector-') && sector !== -1) return 'he-' + (sectorBase + sector)
  if (id.startsWith('he-')) return id
  let hash = 0
  for (const c of id) hash = (hash * 31 + c.charCodeAt(0)) % 999983
  return 'he-' + (1000 + hash)
}
function land(a: Atlas, p: XY) {
  const ocean = a.patches.find((r) => r.band === 'ocean')
  if (ocean && !inside(p, ocean.ring)) return true
  return a.patches.some((r) => (r.band === 'land' || r.band === 'isle') && inside(p, r.ring))
}
export function everywhere(a: Atlas, p: Pose): Pin {
  const at: XY = [p.x, p.y]
  const dry = land(a, at)
  const kind = dry ? 'woods' : 'deck'
  const label = dry
    ? a.fr
      ? 'Terres libres'
      : 'Open countryside'
    : a.fr
      ? 'Pleine eau'
      : 'Open water'
  const id = ['free', kind, Math.round(p.x * 10000), Math.round(p.y * 10000)].join('-')
  return { id, label, at, estimated: true, group: 'site', zoom: 35, chapter: 0 }
}
