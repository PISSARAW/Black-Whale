import { showcaseDuel, finishWithHeavy } from './showcaseDuel'
import { ContinuousDirector } from './continuousDirector'
import type { FighterId, FightSide } from '@black-whale/clash/types'
import type { FightStageId } from '@black-whale/clash/stages'

/** The native engine proves the real carried cuff, harmless capture and physical verdict. */
export function createHinrighFatalityFilm(
  options: { target?: FighterId; stageId?: FightStageId; side?: FightSide } = {},
) {
  const f = new ContinuousDirector()
  const { side, loser, target, stageId, player, opponent } = showcaseDuel('hinrigh', options, {
    target: 'padaille',
    stageId: 'vip-casino',
  })
  f.cut({
    player,
    opponent,
    stageId,
    gap: 28,
    title: 'HINRIGH — PIÈCE À CONVICTION',
    subtitle: 'Biohazard',
    tags: ['MATÉRIALISATION'],
    ren: false,
  })
  f.advance()
  const inventory = f.state[side].biohazard?.objects.length === 2
  const health = f.state[loser].health
  f.hit(side, 'neutralSpecial')
  f.until(() => Boolean(f.state[loser].biohazardRestraint), 180)
  const capture = f.state[loser].biohazardRestraint?.owner === side
  const harmless = f.state[loser].health === health
  finishWithHeavy(f, side, { attempts: 60, gap: 4 })
  if (!inventory || !capture || !harmless || f.state.winner !== side)
    throw new Error(
      `Native Biohazard capture and physical victory required: ${JSON.stringify({ inventory, capture, harmless, winner: f.state.winner })}`,
    )
  return {
    state: f.state,
    report: {
      ...f.report(),
      duration: 10,
      frameCount: 600,
      character: 'Hinrigh',
      target,
      stageId,
      winner: side,
      inventory,
      capture,
      harmless,
      victory: {
        cameraFrame: 30,
        pigeonFrame: 54,
        snakeFrame: 78,
        wristFrame: 174,
        ankleFrame: 222,
        shotFrame: 360,
        fallFrame: 372,
        catFrame: 474,
        portraitFrame: 486,
      },
      source:
        'One native fight transforms a real carried pair into pigeons, records a harmless physical capture, then earns an ordinary physical knockout. The camera-cat and ordinary pistol-snake are a manga-inspired post-verdict staging, without adding weapons, damage, permanent restraint or a new combat Hatsu to the simulation.',
    },
  }
}
