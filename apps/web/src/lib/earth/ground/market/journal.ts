import { trades } from './plan'
const key = (city: number) => 'hunter-earth.market.v1.' + city
export function visits(city: number, storage?: Pick<Storage, 'getItem'>): number[] {
  try {
    const list: unknown = JSON.parse((storage ?? localStorage).getItem(key(city)) ?? '[]')
    return Array.isArray(list)
      ? Array.from(
          new Set<number>(list.filter((i) => Number.isInteger(i) && i >= 0 && i < trades.length)),
        )
      : []
  } catch {
    return []
  }
}
export function record(city: number, seen: number[], storage?: Pick<Storage, 'setItem'>) {
  try {
    ;(storage ?? localStorage).setItem(key(city), JSON.stringify(seen))
    return true
  } catch {
    return false
  }
}
