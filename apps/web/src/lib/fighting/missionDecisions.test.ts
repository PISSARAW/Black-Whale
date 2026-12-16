import { encounterTiming } from './encounterRhythm'
import { motionOf } from './fighterMovement'
import { performOpponentArsenalMove } from './arsenalAiNen'
import { moveForSlot } from './movesets'
import { expect, it } from 'vitest'
import { beginFight, createFight, performAuraAttack, performMove, tickFight } from './engine'
import { encounterNen, encounterChoices, encounterStep } from './encounterDecisions'
import { chooseMovesetAttack } from './movesetAi'
import { fightImpactPunctuation } from './fightImpactPunctuation'
import { combatRoute } from './combatRoutes'
import { EMPTY_INPUT, type FighterId, type FightState } from './types'
import { createFightEnvironment } from './fightEnvironment'
import { respondMoonlightContract } from './moonlightContract'
import { missionSway, declinedOffer } from './missionDecisions'
const group = ['furykov', 'cluck', 'beyond', 'longhi', 'musse'] as const
function duel(id: FighterId, other: FighterId = 'hisoka', facing: 1 | -1 = -1) {
  const s = beginFight(createFight(other, id, { mode: 'versus-ai' }))
  s.opponent = { ...s.opponent, x: 50, facing }
  s.player = { ...s.player, x: 50 + facing * 10, facing: facing === 1 ? -1 : 1 }
  return s
}
it('separates the five confirms and reserves accents for actual physical hits', () => {
  const confirms = group.map((id) => combatRoute(id + ':confirm').moves.join())
  expect(new Set(confirms).size).toBe(5)
  const hit = {
    kind: 'light',
    blocked: false,
    critical: false,
    counterHit: false,
    punish: false,
    knockdown: false,
    wallSplat: false,
    zone: 'torso',
  } as const
  const guard = { ...hit, blocked: true }
  const accents = group.map((id) => {
    const move = id + ':standingLight'
    expect(fightImpactPunctuation(guard, move)).toEqual(fightImpactPunctuation(guard))
    expect(fightImpactPunctuation(hit, id + ':neutralSpecial')).toEqual(fightImpactPunctuation(hit))
    return fightImpactPunctuation(hit, move).thumpHz
  })
  expect(new Set(accents).size).toBe(5)
})

for (const id of group)
  for (const other of group.filter((x) => x !== id)) {
    it.each([1, -1] as const)(id + ' vs ' + other + ' opening, facing %s', (facing) => {
      let s = duel(id, other, facing)
      for (let i = 0; i < 120 && s.phase === 'fighting'; i++) {
        const input = { ...EMPTY_INPUT, left: facing === 1, right: facing === -1 }
        if (i === 22 || i === 72)
          s = performMove({ state: s, side: 'player', action: 'light', input })
        s = tickFight(s, input, { dt: 1 / 60, ai: true })
      }
      expect(s.frame).toBeGreaterThan(0)
      for (const f of [s.player, s.opponent]) {
        expect(f.x).toBeGreaterThanOrEqual(7)
        expect(f.x).toBeLessThanOrEqual(93)
        expect(f.aura).toBeGreaterThanOrEqual(0)
        expect(Number.isFinite(f.health)).toBe(true)
      }
    })
  }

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
