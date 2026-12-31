import { arsenalAttackSlots } from '@black-whale/clash/arsenalAi'
import { expect, it } from 'vitest'
import { duel, checkOpenings } from './openingTestCases'
import { beginFight, createFight, performAttack, tickFight } from '@black-whale/clash/engine'
import {
  encounterChoices,
  encounterNen,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { BASHO_POEMS } from '@black-whale/clash/bashoPoem'
import { advanceMelodyHearing } from '@black-whale/clash/melodyHearing'
import { MELODY_LISTEN_FRAMES } from '@black-whale/clash/melodyRules'
import { COHORT_WILL_FRAMES } from '@black-whale/clash/preparationTuning'
import { luiniAction } from '@black-whale/clash/luiniSpatial'
import { FIRST_ARSENAL_AI } from '@black-whale/clash/arsenalAiFirst'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'
const group = ['melody', 'basho', 'luini', 'halkenburg', 'kurapika'] as const
checkOpenings(group)

function preparedPoem() {
  return {
    text: BASHO_POEMS.fr,
    effect: 'ignite-punched-target' as const,
    ready: true,
    writingFrames: 0,
    originX: 50,
  }
}
it.each(group)('%s changes the recovery of an ordinary strike in both orientations', (id) => {
  for (const facing of [1, -1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    if (id === 'luini' || id === 'halkenburg')
      f.motion = { ...motionOf(f), heldDirection: id === 'luini' ? facing : facing === 1 ? -1 : 1 }
    else if (id === 'basho') f.bashoPoem = preparedPoem()
    else f.ryuWindow = 4
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'basho' ? 1 : -1)
  }
})
it('Melody listens for a full interval and loses the cue when covering her ears', () => {
  let s = duel('melody')
  s.player.hitStun = 4
  for (let i = 0; i < MELODY_LISTEN_FRAMES - 1; i++) s = advanceMelodyHearing(s)
  expect(encounterStep(s.opponent, s.player, 7)).toBeUndefined()
  s = advanceMelodyHearing(s)
  expect(encounterStep(s.opponent, s.player, 7)).toBe(-1)
  expect(encounterChoices(s, 7)?.[0]).toBe('backHeavy')
  s.opponent.coveringEars = true
  expect(encounterChoices(s, 7)).toEqual([])
  expect(encounterStep(s.opponent, s.player, 7)).toBeUndefined()
})
it('Basho only commits to the matching complete verse', () => {
  const s = duel('basho')
  const f = s.opponent
  f.bashoPoem = { ...preparedPoem(), writingFrames: 1, ready: false }
  expect(encounterChoices(s, 6)).toEqual([])
  f.bashoPoem = { ...preparedPoem(), effect: 'ignite-liar' }
  expect(encounterChoices(s, 6)?.[0]).toBe('backHeavy')
  f.bashoPoem = preparedPoem()
  expect(encounterChoices(s, 6)?.[0]).toBe('standingHeavy')
  expect(encounterNen(s, 6)).toEqual({ aura: true, focusHands: true })
})
function recover(state: FightState) {
  for (let i = 0; i < 18; i++)
    state = tickFight(state, EMPTY_INPUT, { dt: 1 / 60, opponentInput: EMPTY_INPUT })
  return state
}
it('Luini needs an actual room, anchors before departing and returns when pressed', () => {
  expect(encounterChoices(duel('luini'), 35)).toEqual([])
  const s = beginFight(
    createFight('hisoka', 'luini', {
      mode: 'versus-local',
      environment: { preparation: { mode: 'scenario', resources: ['rooms'], cohorts: [] } },
    }),
  )
  s.opponent.aura = 100
  expect(encounterChoices(s, 40)).toEqual(['neutralSpecial'])
  const anchored = recover(performAttack(s, 'opponent', 'special'))
  expect(luiniAction(anchored, 'opponent')).toBe('depart')
  expect(anchored.opponent.x).toBe(s.opponent.x)
  expect(encounterChoices(anchored, 6)).toEqual([])
  expect(encounterChoices(anchored, 40)).toEqual(['neutralSpecial'])
  const away = recover(performAttack(anchored, 'opponent', 'special'))
  expect(luiniAction(away, 'opponent')).toBe('return')
  expect(encounterChoices(away, 6)).toEqual(['neutralSpecial'])
})
it('Halkenburg protects gathering and cannot convert a full counter without supporters', () => {
  const s = duel('halkenburg')
  s.opponent.hatsuEffects.cohortWillFrames = COHORT_WILL_FRAMES
  expect(encounterChoices(s, 18)).toEqual([])
  const team = beginFight(
    createFight('hisoka', 'halkenburg', {
      mode: 'versus-ai',
      environment: { preparation: { mode: 'scenario', resources: [], cohorts: ['opponent'] } },
    }),
  )
  team.opponent.hatsuEffects.cohortWillFrames = COHORT_WILL_FRAMES - 1
  expect(encounterStep(team.opponent, team.player, 8)).toBe(-1)
  expect(encounterChoices(team, 18)).toEqual([])
  team.opponent.hatsuEffects.cohortWillFrames++
  expect(encounterChoices(team, 18)).toEqual(['neutralSpecial'])
})
it('Kurapika closes on a bound target, keeps the vow and only seeks judgment once', () => {
  const state = duel('kurapika', 'phinks')
  state.opponent.aura = 100
  const plan = (gap: number) => FIRST_ARSENAL_AI.kurapika({ state, gap, roll: 0.2 })
  state.player.chainJail = { owner: 'opponent', x: 40, y: 0 }
  expect(plan(14)).not.toContain('finisher')
  expect(plan(6)[0]).toBe('finisher')
  state.player.judgmentChain = { owner: 'opponent', rule: 'zetsu' }
  expect(plan(6)[0]).toBe('standingLight')
  const other = duel('kurapika', 'leorio')
  expect(chooseMovesetAttack(other, 0.2, 10)?.slot).not.toBe('neutralSpecial')
})

it.each(['luini', 'halkenburg', 'melody'] as const)(
  '%s abandons a stale special plan at the next decision',
  (id) => {
    const state = duel(id)
    state.opponent.nenTactics = {
      goal: 'prepare',
      slots: ['neutralSpecial'],
      range: [5, 16],
      reserve: 40,
    }
    state.player.coveringEars = true
    expect(arsenalAttackSlots({ state, gap: 16, roll: 0.1 })).not.toContain('neutralSpecial')
  },
)
it('A prepared poem cannot supply a missing sheet', () => {
  const s = duel('basho')
  s.opponent.bashoPoem = { ...preparedPoem(), paperCopyId: 'missing-copy' }
  expect(encounterChoices(s, 6)?.[0]).toBe('backHeavy')
  expect(encounterNen(s, 6)).toBeUndefined()
})
