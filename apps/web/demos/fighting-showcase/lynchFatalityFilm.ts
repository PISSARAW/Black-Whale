import { showcaseDuel, finishWithHeavy } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import { askLynchQuestion } from '@black-whale/clash/lynchAction'
import { privateLynchReplies } from '@black-whale/clash/lynchInterrogation'
import { lynchTargetConscious } from '@black-whale/clash/lynchRules'
import { performAuraAttack } from '@black-whale/clash/engine'
import { LYNCH_DURATION, LYNCH_TIMING } from '../../src/lib/fighting/victory/lynchTiming'
import type { FighterId, FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'

function interrogate(f: ContinuousDirector, side: FightSide) {
  const other = side === 'player' ? 'opponent' : 'player'
  f.until(() => f.free(side) && f.free(other), 300)
  f.close(side, 5)
  f.state = askLynchQuestion({ state: f.state, side, question: 'identity' }, performAuraAttack)
  const answers = []
  for (let i = 0; i < 6; i++) {
    f.until(() => f.free(side) && f.free(other), 300)
    f.close(side, 5)
    const before = privateLynchReplies(f.state, side).at(-1)?.frame
    f.hit(side, 'standingLight')
    const reply = privateLynchReplies(f.state, side).at(-1)
    if (!reply || reply.frame === before || !lynchTargetConscious(f.state[other]))
      throw new Error('Lynch requires six real conscious fist-contact replies')
    answers.push(reply)
  }
  return answers
}
export function createLynchFilm(
  options: { target?: FighterId; side?: FightSide; stageId?: FightStageId } = {},
) {
  const f = new ContinuousDirector()
  const { side, loser, target, stageId, player, opponent } = showcaseDuel('lynch', options, {
    target: 'hisoka',
    stageId: 'vip-casino',
  })
  f.cut({
    player,
    opponent,
    stageId,
    gap: 5,
    title: 'LYNCH',
    subtitle: 'La Trahison parfaite',
    tags: [],
    ren: false,
  })
  f.advance()
  const answers = interrogate(f, side)
  finishWithHeavy(f, side, { attempts: 60, gap: 5, wait: 300 })
  const privateAnswers = privateLynchReplies(f.state).length === 0
  const noReplyAfterKo = privateLynchReplies(f.state, side).every((r) => r.frame < f.state.frame)
  if (f.state.winner !== side || f.state[loser].health !== 0 || !privateAnswers || !noReplyAfterKo)
    throw new Error(
      'Lynch demo requires a native physical knockout and no answer from an unconscious body',
    )
  return {
    state: f.state,
    report: {
      ...f.report(),
      duration: LYNCH_DURATION,
      frameCount: LYNCH_DURATION * 60,
      hero: 'lynch',
      target,
      stageId,
      winner: side,
      answers: answers.length,
      truthfulIdentity: answers.every((r) => r.identity === target),
      consciousAnswers: true,
      privateAnswers,
      noReplyAfterKo,
      physicalKnockout: true,
      soulDamage: false,
      futureReading: false,
      timings: LYNCH_TIMING,
      source:
        'A spoken native identity question precedes six real conscious fist contacts and their private replies. Ordinary heavy punches earn the knockout; the final blow extracts no answer. The post-verdict film is a scripted reconstruction adapted to the opposing fighter; the gameplay interrogation retains its native answer rules.',
    },
  }
}
