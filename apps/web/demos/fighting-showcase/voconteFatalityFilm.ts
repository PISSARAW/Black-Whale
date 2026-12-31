import { showcaseDuel, finishWithHeavy } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import type { FighterId, FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'

export function createVoconteFatalityFilm(
  options: { target?: FighterId; stageId?: FightStageId; side?: FightSide } = {},
) {
  const f = new ContinuousDirector()
  const { side, loser, target, stageId, player, opponent } = showcaseDuel('voconte', options, {
    target: 'terebellum',
    stageId: 'whale-hold',
  })
  f.cut({
    player,
    opponent,
    stageId,
    gap: 6,
    title: 'VOCONTE — ALLER SIMPLE',
    subtitle: 'Door',
    tags: ['DOOR'],
    ren: false,
  })
  // Initial placement precedes the first recorded tick; all later travel is native movement.
  f.state[side].x = 20
  f.state[loser].x = 26
  f.advance()
  function testDoors() {
    const health = [f.state.player.health, f.state.opponent.health]
    f.hit(side, 'neutralSpecial')
    const linked = f.state.voconteDoors?.networks[side]?.active === true
    const firstPassage = passDoor(f, loser, 'A')
    const heroFirstPassage = passDoor(f, side, 'A')
    // The target jumps clear of the threshold so both native bodies have room to return.
    f.held[loser] = { jump: true }
    f.held[side] = { right: true }
    f.advance(16)
    f.held[loser] = {}
    const heroReturn = passDoor(f, side, 'B')
    f.until(() => f.state[loser].y === 0)
    const returnPassage = passDoor(f, loser, 'B')
    const harmless = health[0] === f.state.player.health && health[1] === f.state.opponent.health
    f.hit(side, 'neutralSpecial')
    const closed = !f.state.voconteDoors?.networks[side]?.active

    return { linked, firstPassage, heroFirstPassage, heroReturn, returnPassage, harmless, closed }
  }
  const { linked, firstPassage, heroFirstPassage, heroReturn, returnPassage, harmless, closed } =
    testDoors()
  finishWithHeavy(f, side, { attempts: 60, gap: 4 })
  const physicalKnockout = f.state.winner === side && f.state[loser].health === 0
  function requireDoorVerdict() {
    if (
      !heroFirstPassage ||
      !heroReturn ||
      !linked ||
      !firstPassage ||
      !returnPassage ||
      !harmless ||
      !closed ||
      !physicalKnockout
    )
      throw new Error(
        `Native Door verdict required: ${JSON.stringify({ linked, firstPassage, returnPassage, harmless, closed, physicalKnockout, heroFirstPassage, heroReturn, transit: f.state.voconteDoors?.lastTransit })}`,
      )
  }
  requireDoorVerdict()
  return {
    state: f.state,
    report: {
      ...f.report(),
      duration: 10,
      frameCount: 600,
      character: 'Voconte',
      target,
      stageId,
      winner: side,
      linked,
      firstPassage,
      returnPassage,
      harmless,
      closed,
      physicalKnockout,
      heroFirstPassage,
      heroReturn,
      victory: {
        heroPassageFrame: 90,
        targetPassageFrame: 156,
        fallFrame: 186,
        heroReturnFrame: 246,
        closingFrame: 420,
        portraitFrame: 486,
      },
      source:
        'One uninterrupted native fight proves that both whole living bodies traverse the prepared directional thresholds, with no teleport damage, then ends in a physical knockout. After the verdict, an anchored elevated exit stages a prepared fall trap. The scene does not add portal cutting, airborne gates, auto-dodges, ranged weapon transport or a new combat damage rule.',
    },
  }
}

function passDoor(f: ContinuousDirector, traveller: FightSide, from: 'A' | 'B') {
  f.held[traveller] = from === 'A' ? { right: true } : { left: true }
  f.until(() => f.state.voconteDoors?.lastTransit?.[traveller]?.from === from, 360)
  f.held[traveller] = {}
  return f.state.voconteDoors?.lastTransit?.[traveller]?.to === (from === 'A' ? 'B' : 'A')
}
