import { site } from './site'
import { streets } from './streets'
import { blocks } from './blocks'
import { buildings } from './buildings'
import { facilities } from './facilities'
const styles = {
  metropolis: { lit: '#aac8ce', dark: '#486481', roof: '#dce4da', scale: 1.1, tier: true },
  island: { lit: '#f5cf95', dark: '#98584c', roof: '#c76e48', scale: 0.42, tier: true },
  eastern: { lit: '#e5c7a2', dark: '#9c6655', roof: '#387477', scale: 0.7, tier: true },
  salvage: { lit: '#b39a81', dark: '#635963', roof: '#885541', scale: 0.36, tier: false },
  town: { lit: '#e2d7b6', dark: '#8c8777', roof: '#839d93', scale: 0.56, tier: false },
}
function style(n: number) {
  if ([47, 103].includes(n)) return styles.metropolis
  if (n === 60) return styles.salvage
  if (n === 97) return styles.eastern
  if (n >= 68 && n <= 80) return styles.island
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
  return { s, roads, pads, hubs, style: style(s.seed) }
}
export type City = ReturnType<typeof generate>
