import { trades, type Shop } from './plan'
export function opposite(shops: Shop[], shop: Shop, fr: boolean) {
  const other = shops.find((s) => s.z === shop.z && s.side === -shop.side)
  if (!other) return
  const label = trades[other.trade]![fr ? 1 : 0]
  return {
    other,
    label,
    text: fr
      ? 'Juste en face, tu trouveras cette enseigne.'
      : 'Look for this sign just across the street.',
  }
}
