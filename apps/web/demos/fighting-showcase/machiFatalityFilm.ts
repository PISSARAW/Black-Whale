import { showcaseDuel, weakenWithHeavy } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import { machiBindReady } from '@black-whale/clash/machiThread'
import type { FighterId, FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'

/** Tracking, a maintained bind and a real tension finisher precede the cosmetic surgery. */
export function createMachiFatalityFilm(
  options: { target?: FighterId; stageId?: FightStageId; side?: FightSide } = {},
) {
  const f = new ContinuousDirector()
  const { side, loser, target, stageId, player, opponent } = showcaseDuel('machi', options, {
    target: 'hisoka',
    stageId: 'heavens-arena',
  })
  f.cut({
    player,
    opponent,
    stageId,
    gap: 4,
    title: 'MACHI — LE DERNIER POINT',
    subtitle: 'Nenshi Hōgō',
    tags: ['NEN STITCHES'],
    ren: false,
  })
  f.advance()
  weakenWithHeavy(f, side, 45)
  f.until(() => f.free(side) && f.free(loser))
  f.hit(side, 'forwardSpecial')
  f.advance(50)
  const tracking = f.state[loser].machiThread?.kind === 'mark'
  function repeatBinding() {
    let maintainedBind = false
    for (let i = 0; f.state.phase === 'fighting' && i < 4; i++) {
      f.until(() => f.free(side) && f.free(loser))
      if (f.state[side].aura < 65) {
        f.held[side] = { down: true, aura: true }
        f.until(() => f.state[side].aura >= 99, 600)
        f.held[side] = {}
        f.advance()
      }
      f.close(side, 4)
      f.hit(side, 'downSpecial')
      f.ready(side)
      maintainedBind ||= machiBindReady(f.state, side)
      f.hit(side, 'finisher')
      f.advance(75)
    }

    return maintainedBind
  }
  const maintainedBind = repeatBinding()
  if (!tracking || !maintainedBind || f.state.winner !== side || f.state[loser].health !== 0)
    throw new Error(
      `Machi requires a real tracking mark, maintained bind and tension knockout: ${JSON.stringify({ tracking, maintainedBind, winner: f.state.winner, health: f.state[loser].health, aura: f.state[side].aura })}`,
    )
  return {
    state: f.state,
    report: {
      ...f.report(),
      frameCount: 600,
      duration: 10,
      character: 'Machi',
      target,
      stageId,
      winner: side,
      tracking,
      maintainedBind,
      nativeFinisher: 'machi:finisher',
      source:
        'Native tracking and a short maintained binding resolve the tension-finisher knockout. The subsequent puppet, sectioning and suture are cosmetic after the verdict, without healing or changing the simulation.',
      victory: {
        captureFrame: 72,
        puppetFrame: 126,
        closeFrame: 270,
        cutFrame: 282,
        stitchFrame: 306,
        rejoinFrame: 378,
        unpickFrame: 420,
        fallEndFrame: 486,
        sectionCount: 4,
      },
    },
  }
}
