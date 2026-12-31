import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { performOpponentArsenalMove } from '@black-whale/clash/arsenalAiNen'
import { moveForSlot } from '@black-whale/clash/movesets'
import { expect, it } from 'vitest'
import { beginFight, createFight, performAuraAttack } from '@black-whale/clash/engine'
import {
  encounterNen,
  encounterChoices,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
import { duel, checkOpenings } from './openingTestCases'
import { type FightState } from '@black-whale/clash/types'
import { createFightEnvironment } from '@black-whale/clash/fightEnvironment'
import { respondMoonlightContract } from '@black-whale/clash/moonlightContract'
import { missionSway, declinedOffer } from '@black-whale/clash/missionDecisions'
const group = ['furykov', 'cluck', 'beyond', 'longhi', 'musse'] as const
checkOpenings(group)

function guards(s: FightState) {
  s.opponent.observedHabits = {
    lastFrame: 30,
    sightings: [],
    seenAttackFrame: null,
    firstSeenAt: 0,
    exchanges: [
      { at: 10, sequence: 1, blocked: true, zone: 'torso' },
      { at: 25, sequence: 2, blocked: true, zone: 'torso' },
    ],
  }
}
it('Furykov tests a different line and checks an anonymous alert without identifying it', () => {
  const s = duel('furykov')
  guards(s)
  expect(encounterChoices(s, 5)?.[0]).toBe('lowLight')
  expect(encounterNen(s, 5)).toBeUndefined()
  s.opponent.comboMaster = { alert: { incoming: true, signature: null, affected: [] } }
  expect(encounterNen(s, 5)).toEqual({ gyo: true })
  expect(encounterStep(s.opponent, s.player, 5)).toBe(-1)
  expect(s.opponent.comboMaster.alert?.signature).toBeNull()
})
it('Cluck needs an actual bird before choosing the courier', () => {
  const s = duel('cluck')
  expect(encounterChoices(s, 10)).not.toContain('neutralSpecial')
  s.opponent.ryuWindow = 4
  expect(encounterChoices(s, 10)?.[0]).toBe('forwardLight')
  const environment = createFightEnvironment({
    preparation: { mode: 'scenario', resources: ['birds'], cohorts: [] },
  })
  const prepared = beginFight(createFight('hisoka', 'cluck', { mode: 'versus-ai', environment }))
  expect(encounterChoices(prepared, 10)?.[0]).toBe('neutralSpecial')
})
it('Beyond switches from forward pressure to closing for a throw only on recent blocks', () => {
  const s = duel('beyond')
  expect(encounterNen(s, 12)).toEqual({ aura: true })
  guards(s)
  expect(encounterNen(s, 12)).toBeUndefined()
  expect(encounterStep(s.opponent, s.player, 9)).toBe(1)
  expect(encounterChoices(s, 5)?.[0]).toBe('throw')
  s.opponent.observedHabits!.lastFrame = 250
  expect(encounterChoices(s, 5)).not.toContain('throw')
})
it.each([
  [100, 'bare-hands'],
  [40, 'truce'],
] as const)('Longhi negotiates at %i aura and honours a refusal after cooldown', (aura, clause) => {
  const state = duel('longhi')
  state.opponent.aura = aura
  const move = moveForSlot('longhi', 'neutralSpecial')!
  const offered = performOpponentArsenalMove({ state, move, roll: 0.5 }, performAuraAttack)
  expect(offered.moonlight?.offer?.clause).toBe(clause)
  const refused = respondMoonlightContract({ state: offered, side: 'player', accept: false })
  refused.moonlight!.cooldownFrames = 0
  expect(declinedOffer(refused)).toBe(true)
  expect(encounterChoices(refused, 6)?.[0]).toBe('backHeavy')
  for (const roll of [0, 0.5, 0.99])
    expect(chooseMovesetAttack(refused, roll, 6)?.slot).not.toBe('neutralSpecial')
})
it('Musse leaves contact and ignores outdated, substitute or audio-only observations', () => {
  const s = duel('musse')
  expect(encounterChoices(s, 5)?.[0]).toBe('neutralSpecial')
  s.frame = 30
  const feed = (s.opponent.secretWindow = {
    target: 'player',
    attachedAt: 0,
    observation: { action: 'guard', frame: 25 },
  } as const)
  expect(encounterChoices(s, 5)?.[0]).toBe('lowLight')
  expect(encounterStep(s.opponent, s.player, 5)).toBe(-1)
  s.frame = 50
  expect(encounterChoices(s, 5)).toEqual([])
  s.frame = 30
  s.opponent.secretWindow = { ...feed, targetMember: 1 }
  expect(encounterChoices(s, 5)).toEqual([])
  s.opponent.secretWindow = { ...feed, mode: 'listening' }
  expect(encounterChoices(s, 5)).toEqual([])
})

it.each(group)('%s commits to a particular tempo and recovery on both sides', (id) => {
  for (const facing of [1, -1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    if (id === 'cluck') f.motion = { ...motionOf(f), heldDirection: facing }
    else if (id === 'beyond') f.nen = { ...f.nen, mode: 'ren' }
    else f.ryuWindow = 6
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'beyond' ? 1 : -1)
  }
})
it('guards the courier exit and keeps Beyond committed against repeated blocks', () => {
  const cluck = duel('cluck')
  expect(missionSway(cluck.opponent)).toBe(true)
  cluck.opponent.ryuWindow = 8
  expect(missionSway(cluck.opponent)).toBe(false)
  const beyond = duel('beyond')
  guards(beyond)
  expect(missionSway(beyond.opponent)).toBe(false)
})
