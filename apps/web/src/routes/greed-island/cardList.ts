import type { AntokibaSave } from './antokibaSave'
import { isCalendarContest, type PlayableContest } from './course'
import { demoPlayerOptions } from './demoPlayers'

export type CardListReading = {
  contest: PlayableContest
  ownCopy: boolean
}

export function readCardList(
  contest: PlayableContest,
  inventory: Pick<AntokibaSave, 'rewards' | 'swordOwned' | 'paladinNecklaceMaterialized'>,
): CardListReading {
  const ownsPrize = contest === 'september' ? inventory.swordOwned : inventory.rewards[contest]
  const inObjectForm = contest === 'january' && inventory.paladinNecklaceMaterialized
  return { contest, ownCopy: ownsPrize && !inObjectForm }
}

export function listHolders(reading: CardListReading) {
  const others = demoPlayerOptions.flatMap((player) => {
    const copies = player.prizes[reading.contest]
    return copies ? [{ name: player.name, copies }] : []
  })
  return reading.ownCopy ? [{ name: 'Toi', copies: 1 }, ...others] : [...others]
}

export function restoreCardList(value: unknown): CardListReading | null {
  if (!value || typeof value !== 'object' || !('contest' in value)) return null
  const { contest } = value
  if (contest !== 'september' && !isCalendarContest(contest)) return null
  return { contest, ownCopy: 'ownCopy' in value && value.ownCopy === true }
}
