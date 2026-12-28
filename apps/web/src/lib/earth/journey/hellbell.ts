import { sites } from './sites'
import type { Sector } from './guide.server'
export function hellbell(fr: boolean): Sector {
  return {
    id: 'hellbell',
    chapter: 344,
    scene: 'marsh',
    at: sites.hellbell,
    name: fr ? 'Hellbell · marais du sud-est' : 'Hellbell · southeastern marshes',
    note: fr
      ? 'Expédition à la recherche du riz Nitro. Les chenaux du marais sont imaginés.'
      : 'Expedition for Nitro Rice. Marsh channels are illustrative.',
  }
}
export function channels() {
  return Array.from({ length: 6 }, (_, i) => 'M' + i * 55 + ' 0 q-48 40 0 80 t0 80')
}
