import { probeGroundedExchange } from './exchangeProbe'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'
import { FIGHT_JOINTS } from '@black-whale/clash/fightPose'
import { MOTION_AUDIT_SLOTS } from './rosterMotionScorecard'
import { describe, expect, it } from 'vitest'
import { combatPattern } from '@black-whale/clash/combatPatterns'
import { directionalSlot } from '@black-whale/clash/directionalChain'
import { beginFight, createFight, performMove, tickFight } from '@black-whale/clash/engine'
import { advanceFighterAttack, startFighterAttack } from '@black-whale/clash/fighterAttacks'
import { attackData, INPUT_BUFFER_FRAMES } from '@black-whale/clash/frameData'
import { moveById, moveForSlot } from '@black-whale/clash/movesets'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { EMPTY_INPUT, type FighterId, type FightState } from '@black-whale/clash/types'

type Button = 'light' | 'heavy'
const ids = FIGHTING_ROSTER.map(({ id }) => id)

function duel(id: FighterId, facing: 1 | -1 = 1, distance = 6) {
  const state = beginFight(
    createFight(id, id === 'bill' ? 'basho' : 'bill', {
      mode: 'versus-local',
      formatId: 'knockout',
    }),
  )
  const x = facing === 1 ? 50 : 7
  return {
    ...state,
    player: {
      ...state.player,
      facing,
      x: x - facing * distance,
      aura: 0,
      weaponsConfiscated: id === 'theta',
    },
    opponent: { ...state.opponent, facing: facing === 1 ? (-1 as const) : (1 as const), x },
  }
}

function tap(state: FightState, action: Button) {
  return performMove({ state, side: 'player', action, input: EMPTY_INPUT })
}

function tick(state: FightState, guard: boolean) {
  return tickFight(state, EMPTY_INPUT, {
    dt: 1 / 60,
    ai: false,
    opponentInput: { ...EMPTY_INPUT, guard },
  })
}

function hit(state: FightState, count: number) {
  for (let n = 0; n < 90 && (state.impact?.comboHits ?? 0) < count; n++)
    state = tick(state, count > 1)
  expect(state.impact, state.player.id + ' hit ' + count).toMatchObject({
    comboHits: count,
    blocked: false,
  })
  return state
}

describe.each(ids)('%s consecutive ground inputs', (id) => {
  const style = combatPattern(id)!
  it.each([1, -1] as const)(
    'connects both routes and honours their endings, facing %s',
    (facing) => {
      const start = duel(id, facing)
      const second = hit(tap(hit(tap(start, 'light'), 1), 'light'), 2)
      expect(moveById(second.player.attack?.moveId)?.slot).toBe(style.link)
      const third = hit(tap(second, 'light'), 3)
      expect(third.player.attack?.directionalChain).toBe(style.light)
      const heavy = hit(tap(hit(tap(start, 'heavy'), 1), 'heavy'), 2)
      expect(heavy.player.attack?.directionalChain).toBe(style.heavy)
      expect(moveById(heavy.player.attack?.moveId)?.slot).toBe(directionalSlot(style.heavy))
      for (const result of [third, heavy]) {
        const ending = result.player.attack!.directionalChain
        if (ending === 'ground') expect(result.opponent.knockdownFrames).toBeGreaterThan(0)
        if (ending === 'air') expect(result.opponent.velocityY).toBeGreaterThan(0)
        expect(result.player.x).toBeGreaterThanOrEqual(7)
        expect(result.player.x).toBeLessThanOrEqual(93)
      }
    },
  )
  it('allows the cornered opponent to escape a repeated heavy sequence', () => {
    const result = probeGroundedExchange({
      fighter: id,
      defender: 'bill',
      slot: 'standingHeavy',
      position: 'right',
      frames: 195,
    })
    expect(result.hits).toBeGreaterThanOrEqual(2)
    expect(result.maxCombo).toBeLessThanOrEqual(6)
    expect(result.actionableFrames).toBeGreaterThan(0)
  })

  it('only spends a queued second heavy on a clean hit', () => {
    for (const outcome of ['hit', 'block', 'miss']) {
      let state = tap(duel(id, 1, outcome === 'miss' ? 28 : 6), 'heavy')
      const first = state.player.attack!
      state = bufferWindow(state, outcome === 'block')
      state = tap(state, 'heavy')
      expect(state.player.bufferedAttack?.cancelFrom).toBe(first.moveId)
      for (let n = 0; n < 72 && state.player.attack?.moveId === first.moveId; n++)
        state = tick(state, outcome === 'block')
      expect(state.player.bufferedAttack).toBeNull()
      if (outcome === 'hit') expect(state.player.attack?.directionalChain).toBe(style.heavy)
      else expect(state.player.attack).toBeNull()
    }
  })
})

// Compare physical traces only. A different name, pose, colour or id cannot
// distinguish two fighters here.
function trace(id: FighterId, button: Button) {
  let actor = tap(duel(id), button).player
  const frames = attackData(button, actor)
  const origin = actor.x
  const path = []
  while (actor.attack && path.length < 90) {
    if (actor.attack.frame === frames.startup)
      actor = { ...actor, attack: { ...actor.attack, confirmedHit: true, impacted: true } }
    actor = advanceFighterAttack(actor)
    path.push(Number((actor.x - origin).toFixed(2)))
  }
  expect(actor.attack).toBeNull()
  return path.join(',')
}

it.each(['light', 'heavy'] as const)(
  'gives each %s a distinct physical path through recovery',
  (button) => {
    const paths = ids.map((id) => trace(id, button))
    expect(new Set(paths).size).toBe(ids.length)
  },
)

it('never gives two fighters the same pair of routes and exit', () => {
  const routes = ids.map((id) => {
    const { link, light, heavy, footwork } = combatPattern(id)!
    return [link, light, heavy, footwork].join()
  })
  expect(new Set(routes).size).toBe(ids.length)
})

it.each(MOTION_AUDIT_SLOTS)('renders 40 distinct %s strikes for the same command', (slot) => {
  const silhouettes = ids.map((id) => {
    const move = moveForSlot(id, slot)!
    const actor = startFighterAttack({
      fighter: {
        ...duel(id).player,
        y: move.variant === 'air' ? 3 : 0,
        crouching: move.variant === 'low',
      },
      kind: move.kind,
      variant: move.variant,
      moveId: move.id,
      auraCharged: false,
      concealed: false,
    })
    const { startup } = attackData(move.kind, actor)
    return [Math.floor(startup / 2), startup]
      .map((frame) => {
        const fighter = { ...actor, attack: { ...actor.attack!, frame } }
        const pose = bodyPlan(fighter, { seconds: 0, progress: 0 })!.pose
        return FIGHT_JOINTS.flatMap((joint) =>
          (pose[joint] ?? [0, 0, 0]).map((value) => Math.round(value * 10)),
        ).join()
      })
      .join('|')
  })
  expect(new Set(silhouettes).size).toBe(ids.length)
})

function bufferWindow(state: FightState, guard: boolean) {
  const start = attackData('heavy', state.player).startup - INPUT_BUFFER_FRAMES
  for (let n = 0; n < 18 && state.player.attack!.frame < start; n++) state = tick(state, guard)
  return state
}
