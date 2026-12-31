import { startTeamFight, createTeamFight, requestTeamAssist, tickTeamFight } from './teamMatch'
import { protectiveRelay } from './protectiveRelay'
import { performOpponentArsenalMove } from '@black-whale/clash/arsenalAiNen'
import { moveForSlot } from '@black-whale/clash/movesets'
import { expect, it } from 'vitest'
import {
  beginFight,
  createFight,
  performAuraAttack,
  performMove,
  tickFight,
} from '@black-whale/clash/engine'
import { encounterChoices, encounterStep } from '@black-whale/clash/encounterDecisions'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import { planOpponentNen } from '@black-whale/clash/opponentNenPlan'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
import { createPredatorState } from '@black-whale/clash/predatorTypes'
import { emptyPredatorSheet } from '@black-whale/clash/predatorSheet'
import { fightImpactPunctuation } from '@black-whale/clash/fightImpactPunctuation'
import { fightSituation } from '@black-whale/clash/fightSituationalExpressions'
import { combatRoute } from '@black-whale/clash/combatRoutes'
import { EMPTY_INPUT, type FighterId, type FightState } from '@black-whale/clash/types'

const group = ['mizaistom', 'rihan', 'camilla', 'lynch', 'bill'] as const
function duel(id: FighterId, other: FighterId = 'hisoka', facing: 1 | -1 = -1) {
  const s = beginFight(createFight(other, id, { mode: 'versus-ai' }))
  s.opponent = { ...s.opponent, x: 50, facing }
  s.player = { ...s.player, x: 50 + facing * 10, facing: facing === 1 ? -1 : 1 }
  return s
}
function special(s: FightState) {
  return performMove({ state: s, side: 'opponent', action: 'special', input: EMPTY_INPUT })
}

it('leaves time for compliance without stalling the round indefinitely', () => {
  const s = special(duel('mizaistom'))
  expect(s.player.crossGame?.phase).toBe('warning')
  expect(encounterChoices(s, 10)).toBeNull()
  expect(chooseMovesetAttack(s, 0.3, 10)).toBeNull()
  expect(encounterChoices({ ...s, frame: s.frame + 50 }, 5)?.[0]).toBe('throw')
  expect(fightSituation(s.opponent)).toBe('vigilance')
})

it('tests a missing distance from the observed sheet and stops once covered', () => {
  const { opponent: f, player } = duel('rihan')
  const spacing = { min: 9, max: 10 }
  f.predator = {
    ...createPredatorState(),
    watching: true,
    analysis: {
      owner: 'player',
      preyId: 'blinky',
      observedFrames: 3,
      sheet: { ...emptyPredatorSheet(), spacing },
    },
  }
  expect(encounterStep(f, player, 10)).toBe(-1)
  expect(encounterStep({ ...f, x: 93 }, player, 10)).toBe(1)
  spacing.max = 13
  expect(encounterStep(f, player, 13)).toBe(1)
  spacing.min = 7
  expect(encounterStep(f, player, 7)).toBeUndefined()
  f.predator.sealFrames = 5
  expect(encounterTiming(f)).toBeUndefined()
})

it('permits a voluntary exposed advance but does not cast post-mortem Nen', () => {
  const s = planOpponentNen({ ...duel('camilla'), frame: 12 })
  expect(s.opponent.nen.mode).toBe('zetsu')
  expect(encounterStep(s.opponent, s.player, 10)).toBe(1)
  expect(s.catsName).toBeFalsy()
  expect(encounterChoices(s, 10)).not.toContain('neutralSpecial')
  expect(fightSituation({ ...s.opponent, blockStun: 2 })).toBe('determination')
})

it('breaks from conversation to a fist without inventing a reply', () => {
  const s = duel('lynch')
  const asked = special(s)
  expect(asked.opponent.lynchQuestion).toBeDefined()
  expect(encounterTiming(s.opponent)).toBeUndefined()
  expect(encounterTiming(asked.opponent)?.drive).toBeLessThan(1)
  expect(encounterChoices(asked, 10)?.[0]).toBe('forwardLight')
  expect(asked.opponent.bodyAndSoulReplies ?? []).toHaveLength(0)
})

it('uses ordinary Ken on guard then creates room, with no free support target', () => {
  const s = duel('bill')
  s.opponent.blocking = true
  const guarded = planOpponentNen(s)
  expect(guarded.opponent.nen.ken).toBe(true)
  expect(fightSituation(guarded.opponent)).toBe('vigilance')
  expect(fightSituation({ ...guarded.opponent, blockStun: 2 })).toBe('determination')
  s.opponent.ryuWindow = 8
  expect(encounterChoices(s, 5)?.[0]).toBe('throw')
  expect(encounterChoices(s, 8)?.[0]).toBe('forwardLight')
})

it('separates the first five confirms and reserves accents for actual physical hits', () => {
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

it('holds a real guard against a visible windup during a requested team assist', () => {
  let s = startTeamFight(
    createTeamFight({
      player: ['theta', 'bill', 'lynch'],
      opponent: ['benjamin', 'rihan', 'camilla'],
    }),
  )
  s.player.x = 7
  s.opponent.x = 20
  s = requestTeamAssist(s, 'player', 1)
  expect(s.player.id).toBe('bill')
  expect(protectiveRelay(s, 'player')).toBeUndefined()
  s = performMove({ state: s, side: 'opponent', action: 'heavy', input: EMPTY_INPUT })
  s.opponent.attack!.frame = 6
  expect(protectiveRelay(s, 'player')?.guard).toBe(true)
  const guarded = tickTeamFight(s, { player: EMPTY_INPUT, opponent: EMPTY_INPUT }, 1 / 60)
  expect(guarded.player.blocking).toBe(true)
  s.opponent.attack!.concealed = true
  expect(protectiveRelay(s, 'player')).toBeUndefined()
})

it('changes question only after receiving a personal reply', () => {
  const s = special(duel('lynch'))
  const move = moveForSlot('lynch', 'neutralSpecial')!
  s.frame += 15
  s.opponent.bodyAndSoulReplies = [
    {
      frame: s.frame - 1,
      question: 'identity',
      questioner: 'opponent',
      target: 'player',
      identity: 'hisoka',
    },
  ]
  expect(encounterChoices(s, 8)?.[0]).toBe('neutralSpecial')
  const next = performOpponentArsenalMove({ state: s, move, roll: 0.3 }, performAuraAttack)
  expect(next.opponent.lynchQuestion?.id).toBe('nen')
  expect(encounterChoices(next, 8)?.[0]).toBe('standingLight')
})
