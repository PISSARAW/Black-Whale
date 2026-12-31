import { expect, it } from 'vitest'
import { duel, checkOpenings } from './openingTestCases'
import { beginFight, createFight, performAuraAttack } from '@black-whale/clash/engine'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import {
  encounterChoices,
  encounterNen,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { missionSway } from '@black-whale/clash/missionDecisions'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { doorFramesFor } from '@black-whale/clash/voconteDoorSites'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
const group = ['padaille', 'sayird', 'terebellum', 'voconte', 'yokotani'] as const
checkOpenings(group)

it.each(group)('%s adjusts missed travel in both orientations', (id) => {
  for (const facing of [-1, 1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    if (id === 'padaille') f.padailleTool = 'hammer'
    else if (id === 'terebellum' || id === 'sayird') f.ryuWindow = 4
    else f.motion = { ...motionOf(f), heldDirection: facing }
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'sayird' || id === 'voconte' ? -1 : 1)
  }
})
it('Padaille commits after changing hand and changes approach on visible recovery', () => {
  const s = duel('padaille')
  expect(missionSway(s.opponent)).toBe(true)
  s.opponent.padailleTool = 'hammer'
  expect(missionSway(s.opponent)).toBe(false)
  expect(encounterStep(s.opponent, s.player, 10)).toBe(1)
  const a = performAuraAttack({ state: s, side: 'player', kind: 'heavy', auraCharged: false })
  a.player.attack!.frame = 45
  expect(encounterChoices(a, 10)?.[0]).toBe('forwardSpecial')
  a.player.attack!.concealed = true
  expect(encounterChoices(a, 10)?.[0]).toBe('forwardLight')
})
it('Sayird only sends Little Eye when an animal is available', () => {
  const s = duel('sayird')
  expect(encounterChoices(s, 5)?.[0]).toBe('standingLight')
  s.opponent.ryuWindow = 5
  expect(encounterStep(s.opponent, s.player, 8)).toBe(1)
  const ready = beginFight(
    createFight('hisoka', 'sayird', {
      mode: 'versus-ai',
      environment: { preparation: { mode: 'scenario', resources: ['animals'], cohorts: [] } },
    }),
  )
  expect(encounterChoices(ready, 10)?.[0]).toBe('neutralSpecial')
})
it('Terebellum needs the correct facing and actual reach even for an obvious threat', () => {
  const s = duel('terebellum')
  s.player.x = 45
  const a = performAuraAttack({ state: s, side: 'player', kind: 'heavy', auraCharged: false })
  expect(chooseMovesetAttack(a, 0.5, 5)?.slot).toBe('neutralSpecial')
  a.opponent.facing = 1
  expect(encounterChoices(a, 5)).not.toContain('neutralSpecial')
  expect(chooseMovesetAttack(a, 0.5, 5)?.slot).not.toBe('neutralSpecial')
  a.opponent.facing = -1
  a.player.x = 30
  expect(encounterChoices(a, 20)).not.toContain('neutralSpecial')
})
it('Voconte changes his close response at a linked threshold only', () => {
  const s = duel('voconte')
  s.opponent.x = doorFramesFor(s, 'opponent')[0].x
  s.player.x = s.opponent.x - 5
  s.opponent.blocking = true
  expect(encounterChoices(s, 5)?.[0]).toBe('standingLight')
  s.voconteDoors = { networks: { opponent: { active: true } }, transported: [] }
  expect(encounterChoices(s, 5)?.[0]).toBe('backHeavy')
  expect(encounterNen(s, 5)).toEqual({ guard: true, aura: true })
  s.opponent.x += 10
  expect(encounterChoices(s, 5)?.[0]).toBe('standingLight')
})
it.each([1, -1] as const)(
  'Yokotani pushes from inside and tries to turn when boxed in, facing %s',
  (facing) => {
    const s = duel('yokotani', 'hisoka', facing)
    expect(encounterChoices(s, 5)?.[0]).toBe('standingHeavy')
    s.opponent.x = 50 + facing * 24
    s.player.x = s.opponent.x + facing * 5
    expect(encounterChoices(s, 5)?.[0]).toBe('standingHeavy')
    expect(encounterStep(s.opponent, s.player, 10)).toBe(1)
    s.opponent.x = 50 - facing * 35
    s.player.x = s.opponent.x + facing * 5
    expect(encounterStep(s.opponent, s.player, 10)).toBeUndefined()
    expect(encounterChoices(s, 5)?.[0]).toBe('throw')
    const ready = beginFight(
      createFight('hisoka', 'yokotani', {
        mode: 'versus-ai',
        environment: {
          stageId: 'heilly-hideout',
          morenaPresent: true,
          unlawfulIntruders: { player: true, opponent: false },
        },
      }),
    )
    expect(encounterChoices(ready, 5)?.[0]).toBe('neutralSpecial')
  },
)
