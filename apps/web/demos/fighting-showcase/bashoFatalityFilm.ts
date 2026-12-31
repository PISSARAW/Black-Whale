import { showcaseDuel } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import {
  BASHO_FIRE_FRAMES,
  BASHO_POEMS,
  BASHO_WRITING_FRAMES,
  recognizedBashoPoem,
} from '@black-whale/clash/bashoPoem'
import { composeBashoPoem } from '@black-whale/clash/bashoAction'
import { performAuraAttack } from '@black-whale/clash/engine'
import { hatsuDefenceFactor } from '@black-whale/clash/hatsu'
import { nenDamageFactor } from '@black-whale/clash/nen'
import { BASHO_DURATION, BASHO_TIMING } from '../../src/lib/fighting/victory/bashoTrack'
import type { FighterId, FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'

function ready(f: ContinuousDirector, side: FightSide) {
  const other = side === 'player' ? 'opponent' : 'player'
  f.until(() => f.free(side) && f.free(other), 300)
  f.close(side, 5)
}
function prepare(f: ContinuousDirector, side: FightSide) {
  const other = side === 'player' ? 'opponent' : 'player'
  ready(f, side)
  const initial = f.state[other].health
  f.hit(side, 'standingLight')
  const punchDamage = initial - f.state[other].health
  const tick = Math.max(
    0,
    Math.round(2 * nenDamageFactor(f.state[other], 'torso') * hatsuDefenceFactor(f.state[other])),
  )
  if (punchDamage <= 0 || tick <= 0)
    throw new Error('Basho requires a real punch and finite native burn damage')
  for (let i = 0; f.state[other].health > 40 && f.state.phase === 'fighting' && i < 40; i++) {
    ready(f, side)
    f.hit(side, 'standingHeavy')
  }
  for (
    let i = 0;
    f.state[other].health > punchDamage + tick * 3 && f.state.phase === 'fighting' && i < 20;
    i++
  ) {
    ready(f, side)
    f.hit(side, 'standingLight')
  }
  ready(f, side)
  f.advance(30)
  return { punchDamage, tick }
}
export function createBashoFilm(
  options: { target?: FighterId; side?: FightSide; stageId?: FightStageId } = {},
) {
  const f = new ContinuousDirector()
  const { side, loser, target, stageId, player, opponent } = showcaseDuel('basho', options, {
    target: 'yokotani',
    stageId: 'whale-hold',
  })
  f.cut({
    player,
    opponent,
    stageId,
    gap: 5,
    title: 'BASHO',
    subtitle: 'Le Dernier Haïku',
    tags: [],
    ren: false,
  })
  f.advance()
  const damage = prepare(f, side)
  function writeAndIgnite() {
    const health = f.state[loser].health,
      x = f.state[side].x
    f.state = composeBashoPoem({ state: f.state, side, text: BASHO_POEMS.fr }, performAuraAttack)
    f.advance(BASHO_WRITING_FRAMES)
    const written = f.state[side].bashoPoem?.ready === true
    const stationary = f.state[side].x === x,
      harmlessWriting = f.state[loser].health === health
    f.hit(side, 'standingLight')
    const ignited = f.state[loser].bashoBurn?.owner === side,
      aliveOnContact = f.state[loser].health > 0

    return { written, stationary, harmlessWriting, ignited, aliveOnContact }
  }
  const { written, stationary, harmlessWriting, ignited, aliveOnContact } = writeAndIgnite()
  function isBurnTick(before: typeof f.state) {
    const burn = before[loser].bashoBurn
    return (
      burn?.owner === side &&
      (burn.remainingFrames - 1) % 30 === 0 &&
      f.state[loser].health === Math.max(0, before[loser].health - damage.tick) &&
      f.state.impact?.sequence === before.impact?.sequence
    )
  }
  function advanceFire() {
    let heatDeath = false
    for (let i = 0; f.state.phase === 'fighting' && i < BASHO_FIRE_FRAMES + 30; i++) {
      const before = f.state
      f.advance()
      if (before[loser].health > 0 && f.state[loser].health === 0) {
        heatDeath = isBurnTick(before)
      }
    }
    const burnKnockout = f.state.winner === side && f.state[loser].health === 0 && heatDeath

    return { heatDeath, burnKnockout }
  }
  const { heatDeath, burnKnockout } = advanceFire()
  if (!written || !stationary || !harmlessWriting || !ignited || !aliveOnContact || !burnKnockout)
    throw new Error(
      `Basho native fire verdict required: ${JSON.stringify({ written, stationary, harmlessWriting, ignited, aliveOnContact, burnKnockout, health: f.state[loser].health })}`,
    )
  return {
    state: f.state,
    report: {
      ...f.report(),
      duration: BASHO_DURATION,
      frameCount: BASHO_DURATION * 60,
      hero: 'basho',
      target,
      stageId,
      winner: side,
      written,
      stationary,
      harmlessWriting,
      ignited,
      aliveOnContact,
      burnKnockout,
      heatDeath,
      recognizedPoem: recognizedBashoPoem(BASHO_POEMS.fr),
      arbitrarySpell: false,
      ...damage,
      timings: BASHO_TIMING,
      source:
        'One uninterrupted native fight first weakens the target physically, then completes the attested fire poem while stationary. A real fist contact ignites a still-living target; native periodic heat damage earns the knockout. The after-verdict film stages an original haiku, a dodge, one fist contact, and a fire rendered as an ink print. It does not change the native verdict or the attested combat composition.',
    },
  }
}
