import { showcaseDuel, weakenWithHeavy } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import { createBattlefield, entitiesFor, readyCohort } from '@black-whale/clash/preparationWorld'
import { COHORT_WILL_FRAMES } from '@black-whale/clash/preparationTuning'
import { exchangeParticipant } from '@black-whale/clash/halkenburgCanonicalExchange'
import type { FighterId, FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'

/** Explicit consenting cohort at setup; the production engine charges and resolves Grimmel. */
export function createHalkenburgFatalityFilm(
  options: { target?: FighterId; stageId?: FightStageId; side?: FightSide } = {},
) {
  const f = new ContinuousDirector()
  const { side, loser, target, stageId, player, opponent } = showcaseDuel('halkenburg', options, {
    target: 'hisoka',
    stageId: 'halkenburg-salon',
  })
  f.cut({
    player,
    opponent,
    stageId,
    gap: 4,
    title: 'HALKENBURG — UNE SEULE VOLONTÉ',
    subtitle: 'Grimmel the Dissonance',
    tags: ['SHARED WILL', 'GRIMMEL'],
    ren: false,
  })
  f.state.environment = {
    ...f.state.environment,
    preparation: { mode: 'scenario', resources: [], cohorts: [side] },
  }
  f.state.battlefield = createBattlefield(f.state.environment)
  f.state.rng = 0
  const cohort = entitiesFor(f.state, side, 'supporter').filter((entry) => entry.consenting).length
  f.advance()
  weakenWithHeavy(f, side, 18)
  f.until(() => f.free(side) && f.free(loser))
  f.held[side] = f.direction(side, true)
  f.until(() => readyCohort(f.state, side).length === cohort)
  f.held[side] = {}
  f.until(
    () => f.state[side].hatsuEffects.cohortWillFrames >= COHORT_WILL_FRAMES,
    COHORT_WILL_FRAMES,
  )
  f.hit(side, 'neutralSpecial')
  f.until(() => f.state.phase === 'finished', f.state.remainingFrames + 60)
  const donor = f.state[loser].halkenburgSoul?.donor
  if (f.state.winner !== side || f.state[loser].health <= 0 || !donor)
    throw new Error(
      `Halkenburg requires a charged native Grimmel verdict: ${JSON.stringify({ winner: f.state.winner, health: f.state[loser].health, effects: f.state[side].hatsuEffects, supporter: f.state[side].halkenburgSupporter })}`,
    )
  return {
    state: f.state,
    report: {
      ...f.report(),
      frameCount: 600,
      duration: 10,
      character: 'Halkenburg',
      target,
      stageId,
      winner: side,
      consentingSupporters: cohort,
      chosenSupporter: exchangeParticipant(donor),
      possessionFrames: f.state[loser].hatsuEffects.possessedFrames,
      source:
        'Native shared-will scenario with three consenting feather bearers. Grimmel swaps consciousness without damage; the ordinary round timer adjudicates the competitive verdict. The following ten seconds portray the transfer without extra damage or ability acquisition.',
      victory: {
        cohortFrame: 66,
        fullDrawFrame: 258,
        releaseFrame: 300,
        impactFrame: 324,
        transferFrame: 362,
        hostAwakensFrame: 410,
        announcementFrame: 480,
      },
    },
  }
}
