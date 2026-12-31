import { expect, it } from 'vitest'
import { duel, checkOpenings } from './openingTestCases'
import {
  encounterChoices,
  encounterNen,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { FIRST_ARSENAL_AI } from '@black-whale/clash/arsenalAiFirst'
import { SENSE_BITS } from '@black-whale/clash/saiyuSenses'

const group = ['franklin', 'saiyu', 'shizuku', 'gel', 'leorio'] as const
checkOpenings(group)
it.each(group)('%s varies commitment in both orientations without changing idle timing', (id) => {
  for (const facing of [1, -1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    if (id === 'leorio' || id === 'saiyu')
      f.motion = { ...motionOf(f), heldDirection: id === 'leorio' ? facing : facing === 1 ? -1 : 1 }
    else f.ryuWindow = 4
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'leorio' || id === 'shizuku' ? 1 : -1)
  }
})
it.each([1, -1] as const)('Franklin gives ground only when he has room, facing %s', (facing) => {
  const s = duel('franklin', 'hisoka', facing)
  const f = s.opponent
  f.aura = 80
  f.ryuWindow = 4
  expect([6, 14, 24].map((gap) => encounterStep(f, s.player, gap))).toEqual([-1, 0, 1])
  expect(encounterChoices(s, 5)?.[0]).toBe('standingHeavy')
  f.x = facing === 1 ? 8 : 92
  expect(encounterStep(f, s.player, 5)).not.toBe(-1)
  expect(encounterChoices(s, 5)?.[0]).toBe('throw')
  f.aura = 20
  expect(encounterStep(f, s.player, 14)).toBe(1)
})
it('Saiyu changes grip at close range and yields to the remaining seals', () => {
  const state = duel('saiyu')
  state.opponent.ryuWindow = 4
  expect(encounterChoices(state, 5)?.[0]).toBe('backHeavy')
  expect(encounterChoices(state, 11)?.[0]).toBe('forwardLight')
  state.player.hatsuEffects.senseSeals = SENSE_BITS.sight | SENSE_BITS.hearing
  expect(encounterChoices(state, 11)).toEqual([])
  expect(FIRST_ARSENAL_AI.saiyu({ state, gap: 11, roll: 0.2 })).toEqual(['downSpecial'])
  state.player.hatsuEffects.senseSeals |= SENSE_BITS.speech
  expect(encounterChoices(state, 5)).toEqual([])
})
it('Shizuku checks the actual wound before changing from contact to suction', () => {
  const state = duel('shizuku')
  state.opponent.x = 54
  state.opponent.aura = 100
  state.opponent.ryuWindow = 4
  const plan = () => FIRST_ARSENAL_AI.shizuku({ state, gap: 14, roll: 0.5 })
  expect(plan()).not.toContain('finisher')
  state.player.openWounds = 1
  expect(plan()[0]).toBe('finisher')
  state.player.pluggingWounds = true
  expect(plan()).not.toContain('finisher')
  expect(encounterChoices(state, 5)?.[0]).toBe('standingLight')
})
it('Gel leaves extension range when her arm is unavailable', () => {
  const s = duel('gel')
  const f = s.opponent
  f.aura = 100
  f.ryuWindow = 4
  expect(encounterChoices(s, 10)?.[0]).toBe('forwardLight')
  expect(encounterNen(s, 10)).toEqual({ aura: true, focusHands: true })
  f.hatsuEffects.forcedZetsuFrames = 30
  expect(encounterChoices(s, 10)).toEqual([])
  expect(encounterStep(f, s.player, 10)).toBe(1)
  expect(encounterNen(s, 10)).toBeUndefined()
})
it('Leorio boxes inside and closes distance when the floor punch is sealed', () => {
  const s = duel('leorio')
  expect(encounterChoices(s, 5)?.[0]).toBe('standingLight')
  s.opponent.ryuWindow = 3
  expect(encounterChoices(s, 5)?.[0]).toBe('backHeavy')
  expect(encounterChoices(s, 15)).toEqual([])
  s.opponent.hatsuEffects.hatsuStolen = 1
  expect(encounterStep(s.opponent, s.player, 15)).toBe(1)
  expect(encounterChoices(s, 15)?.[0]).toBe('forwardHeavy')
})

it('Shizuku falls back to ordinary moves if Blinky is sealed despite a stored object', () => {
  const state = duel('shizuku')
  state.opponent.blinky = { target: 'bullet', lastArenaObject: 'crate' }
  const plan = () => FIRST_ARSENAL_AI.shizuku({ state, gap: 14, roll: 0.2 })
  expect(plan()[0]).toBe('backSpecial')
  state.opponent.hatsuEffects.forcedZetsuFrames = 30
  expect(plan()).toEqual(['forwardHeavy', 'forwardLight'])
})
