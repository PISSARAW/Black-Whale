import { otherSide } from '@black-whale/clash/frameData'
import type { FightSide, FighterId } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'
import type { ContinuousDirector } from './continuousDirector'

type Settings = { target: FighterId; stageId: FightStageId }

export function showcaseDuel(
  hero: FighterId,
  options: Partial<Settings> & { side?: FightSide },
  defaults: Settings,
) {
  const side = options.side ?? 'player'
  const loser = otherSide(side)
  const target = options.target ?? defaults.target
  const stageId = options.stageId ?? defaults.stageId
  const player = side === 'player' ? hero : target
  const opponent = side === 'player' ? target : hero
  return { side, loser, target, stageId, player, opponent }
}

export function weakenWithHeavy(f: ContinuousDirector, side: FightSide, health: number) {
  const loser = otherSide(side)
  for (let i = 0; f.state[loser].health > health && i < 65; i++) {
    f.until(() => f.free(side) && f.free(loser))
    f.close(side, 4)
    f.hit(side, 'standingHeavy')
  }
}

export function finishWithHeavy(
  f: ContinuousDirector,
  side: FightSide,
  options: { attempts: number; gap: number; wait?: number },
) {
  const loser = otherSide(side)
  for (let i = 0; f.state.phase === 'fighting' && i < options.attempts; i++) {
    f.until(() => f.free(side) && f.free(loser), options.wait)
    f.close(side, options.gap)
    f.hit(side, 'standingHeavy')
  }
}
