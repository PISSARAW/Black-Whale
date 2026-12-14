export const lotteryPrizes = {
  '003': { name: 'Vase de la fontaine', rank: 'A', effect: 'Produit de l’eau jour après jour.' },
  '025': {
    name: 'Dé du risque',
    rank: 'B',
    effect: 'Ce dé à vingt faces peut porter chance ou provoquer un grave revers.',
  },
  '027': {
    name: 'Carnet de laissez-passer',
    rank: 'B',
    effect: 'Ses tickets ouvrent des lieux normalement interdits d’accès.',
  },
} as const

export type LotteryPrizeId = keyof typeof lotteryPrizes
const prizeIds = Object.keys(lotteryPrizes) as LotteryPrizeId[]

export function drawLotteryPrize(): LotteryPrizeId {
  return prizeIds[Math.floor(Math.random() * prizeIds.length)]
}

export function restoreLotteryPrize(value: unknown): LotteryPrizeId | null {
  return prizeIds.find((id) => id === value) ?? null
}
