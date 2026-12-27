import { site } from './site'
import { streets } from './streets'
import { blocks } from './blocks'
import { buildings } from './buildings'
import { facilities } from './facilities'
const styles = {
  forest: { lit: '#c7a375', dark: '#664833', roof: '#62563b', scale: 0.35, tier: false },
  metropolis: { lit: '#aac8ce', dark: '#486481', roof: '#dce4da', scale: 1.1, tier: true },
  island: { lit: '#f5cf95', dark: '#98584c', roof: '#c76e48', scale: 0.42, tier: true },
  eastern: { lit: '#e5c7a2', dark: '#9c6655', roof: '#387477', scale: 0.7, tier: true },
  salvage: { lit: '#b39a81', dark: '#635963', roof: '#885541', scale: 0.36, tier: false },
  town: { lit: '#e2d7b6', dark: '#8c8777', roof: '#839d93', scale: 0.56, tier: false },
}
function style(n: number) {
  if ([23, 33, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 103, 104, 105, 111, 112].includes(n))
    return styles.metropolis
  if ([35, 38, 39, 40, 63, 64, 89, 94, 131].includes(n)) return styles.forest
  if ([60, 61, 62].includes(n)) return styles.salvage
  if ([8, 9, 97, 113, 128, 143, 144, 145].includes(n)) return styles.eastern
  if ([14, 15, 19, 30, 66, 67, 106, 107, 119].includes(n) || (n >= 68 && n <= 80))
    return styles.island
  return styles.town
}
export function generate(id: string) {
  const s = site(id),
    roads = streets(s),
    wards = blocks(s, roads)
  const hubs = facilities(s, wards)
  const pads = wards.map((block) => ({
    block,
    facility: hubs.get(block.i),
    houses: hubs.has(block.i) ? [] : buildings(s, block),
  }))
  return { s, roads, pads, hubs, style: s.village ? styles.forest : style(s.seed) }
}
export type City = ReturnType<typeof generate>
