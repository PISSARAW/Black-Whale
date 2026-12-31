import { finishWithHeavy } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import type { FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'
import type { BeyondCurseCarrier } from '../../src/lib/fighting/victory/beyondCurseSelection'
import { BEYOND_CURSE_PRINCES } from '../../src/lib/fighting/victory/beyondCurseSelection'
import { BEYOND_CURSE_TIMING } from '../../src/lib/fighting/victory/beyondCursePose'

export function createBeyondCurseFilm(
  options: {
    carrier?: BeyondCurseCarrier
    prince?: (typeof BEYOND_CURSE_PRINCES)[number]
    side?: FightSide
    stageId?: FightStageId
  } = {},
) {
  const f = new ContinuousDirector()
  function castDuel() {
    const side = options.side ?? 'player'
    const loser: FightSide = side === 'player' ? 'opponent' : 'player'
    const carrier = options.carrier ?? 'furykov',
      prince = options.prince ?? 'benjamin'
    const stageId = options.stageId ?? 'whale-hold'

    return { side, loser, carrier, prince, stageId }
  }
  const { side, loser, carrier, prince, stageId } = castDuel()
  f.cut({
    player: side === 'player' ? prince : carrier,
    opponent: side === 'player' ? carrier : prince,
    stageId,
    gap: 4,
    title: 'L’HÉRITAGE DE BEYOND',
    subtitle: 'Nen post mortem',
    tags: [],
    ren: false,
  })
  f.advance()
  finishWithHeavy(f, side, { attempts: 90, gap: 4 })
  const physicalKnockout =
    f.state.winner === side && f.state[loser].health === 0 && f.state.finishReason === 'knockout'
  if (!physicalKnockout) throw new Error('Beyond cinematic requires a native princely knockout')
  return {
    state: f.state,
    report: {
      ...f.report(),
      duration: 10,
      frameCount: 600,
      carrier,
      prince,
      stageId,
      winner: side,
      physicalKnockout,
      fictionalTargetAssignment: true,
      postVerdictOnly: true,
      victory: BEYOND_CURSE_TIMING,
      source:
        'Native physical knockout, followed by an explicitly fictional post-verdict target assignment. The prince was designated before the duel. No damage, resurrection, winner reversal or new Hatsu command is sent to the simulation.',
    },
  }
}
