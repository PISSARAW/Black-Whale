import { moveOpponent } from '@black-whale/clash/opponentMovement'
import { expect, it } from 'vitest'
import { duel, checkOpenings } from './openingTestCases'
import {
  encounterChoices,
  encounterNen,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import { missionSway } from '@black-whale/clash/missionDecisions'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { illumiState } from '@black-whale/clash/illumiState'
import { maryState } from '@black-whale/clash/bloodyMary'
import { projectHanzo } from '@black-whale/clash/hanzoProjection'
import { createBiohazardInventory } from '@black-whale/clash/biohazard'
import { selectPaperTarget } from '@black-whale/clash/kallutoPaper'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
import { withNenTactics } from '@black-whale/clash/nenTacticalIntent'
import { arsenalAttackSlots } from '@black-whale/clash/arsenalAi'

const group = ['illumi', 'kalluto', 'hinrigh', 'hanzo', 'zakuro'] as const
checkOpenings(group)
it.each(group)('%s changes the recovery of an ordinary strike in both orientations', (id) => {
  for (const facing of [1, -1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    if (id === 'illumi' || id === 'kalluto')
      f.motion = { ...motionOf(f), heldDirection: id === 'illumi' ? facing : facing === 1 ? -1 : 1 }
    else f.ryuWindow = 4
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'illumi' ? 0 : id === 'hinrigh' ? 1 : -1)
  }
})
it('Illumi stops after closing and keeps his approach compact while disguised', () => {
  const s = duel('illumi')
  s.opponent.illumi = { ...illumiState(s.opponent), disguised: true }
  expect(encounterChoices(s, 7)?.[0]).toBe('standingLight')
  s.opponent.ryuWindow = 5
  expect(encounterStep(s.opponent, s.player, 8)).toBe(1)
  expect(encounterStep(s.opponent, s.player, 5)).toBe(0)
  expect(missionSway(s.opponent)).toBe(false)
})
it.each(['feet', 'hands', 'head', 'torso'] as const)(
  'Kalluto uses the current %s selection in the live planner',
  (zone) => {
    let s = duel('kalluto')
    s.player.x = 30
    s.opponent.aura = 100
    s = selectPaperTarget(withNenTactics(s), 'opponent', zone)
    expect(chooseMovesetAttack(s, 0.75, 20)?.slot).toBe(
      zone === 'feet' ? 'downSpecial' : 'neutralSpecial',
    )
    s.player.plantedPaper = [{ owner: 'opponent', zone }]
    expect(encounterNen(s, 20)).toEqual({ gyo: true })
    expect(chooseMovesetAttack(s, 0.75, 20)?.slot).toBe('forwardSpecial')
    s.player.plantedPaper = [{ owner: 'opponent', zone, listening: true }]
    expect(encounterNen(s, 20)).toBeUndefined()
  },
)
it('Kalluto does not back into a wall under close pressure', () => {
  const s = duel('kalluto')
  expect(encounterStep(s.opponent, s.player, 5)).toBe(-1)
  s.opponent.x = 92
  expect(encounterStep(s.opponent, s.player, 5)).toBeUndefined()
})
it('Hinrigh changes the approach for a real deployment, then exploits the restraint', () => {
  const s = duel('hinrigh')
  const f = s.opponent
  f.aura = 100
  f.biohazard = createBiohazardInventory(0)
  expect(encounterChoices(s, 15)).not.toContain('neutralSpecial')
  f.biohazard = createBiohazardInventory(1)
  expect(encounterChoices(s, 15)?.[0]).toBe('neutralSpecial')
  f.biohazard.objects[0].phase = 'flying'
  expect(encounterStep(f, s.player, 11)).toBe(1)
  expect(encounterChoices(s, 6)?.[0]).toBe('backHeavy')
  f.biohazard.objects[0].phase = 'bound'
  expect(encounterChoices(s, 6)?.[0]).toBe('standingHeavy')
})
it('Hanzo rechecks distance before leaving his body and can only rejoin it nearby', () => {
  const s = duel('hanzo')
  const f = s.opponent
  f.nenTactics = { goal: 'prepare', range: [30, 35], reserve: 40, slots: ['neutralSpecial'] }
  expect(arsenalAttackSlots({ state: s, roll: 0.99, gap: 10 })).not.toContain('neutralSpecial')
  expect(chooseMovesetAttack(s, 0.99, 10)?.slot).not.toBe('neutralSpecial')
  expect(arsenalAttackSlots({ state: s, roll: 0.99, gap: 35 })).toContain('neutralSpecial')
  s.opponent = projectHanzo(f)
  expect(encounterChoices(s, 6)).toEqual([])
  s.opponent.hanzoProjection!.startupFrames = 0
  expect(encounterChoices(s, 6)?.[0]).toBe('neutralSpecial')
  s.opponent.x += 10
  expect(encounterChoices(s, 6)).toEqual([])
})
it('Zakuro covers deployed drops without restoring a depleted reserve', () => {
  const s = duel('zakuro')
  const f = s.opponent
  f.bloodyMary = { ...maryState(f), available: 0, bags: 0 }
  expect(encounterChoices(s, 6)?.[0]).toBe('lowLight')
  f.bloodyMary.drops = [{ id: 1, x: 35, y: 0, direction: 1, remainingFrames: 20, reformFrames: 0 }]
  f.blocking = true
  expect(encounterNen(s, 7)).toEqual({ guard: true, aura: true })
  expect(encounterStep(f, s.player, 7)).toBe(-1)
  expect(f.bloodyMary.available).toBe(0)
})

it.each([1, -1] as const)(
  'Hanzo turns back when the rival passes the sleeping body facing %s',
  (facing) => {
    const s = duel('hanzo', 'hisoka', facing)
    const f = projectHanzo(s.opponent)
    f.hanzoProjection!.startupFrames = 0
    f.aura = 80
    f.x = 50 + facing * 6
    f.y = 5
    s.player.x = 50 + facing * 8
    const next = moveOpponent(f, s.player)
    expect(Math.abs(next.x - 50)).toBeLessThan(6)
    expect(next.y).toBeLessThan(5)
    expect(next.hanzoProjection?.bodyX).toBe(50)
  },
)
