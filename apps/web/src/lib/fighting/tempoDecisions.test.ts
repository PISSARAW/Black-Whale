import { expect, it } from 'vitest'
import { duel, checkOpenings } from './openingTestCases'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import {
  encounterChoices,
  encounterNen,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { missionSway } from '@black-whale/clash/missionDecisions'
import { styleReactionFrames } from '@black-whale/clash/styleMobility'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
import { createPainPacker } from '@black-whale/clash/feitanPain'
import type { ArcadeFighter } from '@black-whale/clash/types'

const group = ['tserriednich', 'feitan', 'theta', 'phinks', 'machi'] as const
checkOpenings(group)

it.each(group)('%s varies the commitment of an ordinary attack facing either way', (id) => {
  for (const facing of [1, -1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    if (id === 'feitan' || id === 'phinks') f.motion = { ...motionOf(f), heldDirection: facing }
    else f.ryuWindow = 4
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'theta' || id === 'phinks' ? 1 : -1)
  }
})
function seen(f: ArcadeFighter, frames: number) {
  f.pressureRead = { clock: 30, seen: frames, attackFrame: frames, lastHit: -100, impact: -1 }
}
function blocked(f: ArcadeFighter, age: number) {
  f.observedHabits = {
    lastFrame: 30 + age,
    seenAttackFrame: null,
    firstSeenAt: 0,
    sightings: [],
    exchanges: [{ at: 30, sequence: 1, blocked: true, zone: 'torso' }],
  }
}
it('Tserriednich pauses after a blocked probe, re-enters and forgets the exchange', () => {
  const s = duel('tserriednich')
  blocked(s.opponent, 25)
  expect(chooseMovesetAttack(s, 0.5, 8)).toBeNull()
  expect(encounterStep(s.opponent, s.player, 8)).toBe(0)
  expect(encounterNen(s, 8)).toEqual({ gyo: true })
  blocked(s.opponent, 26)
  expect(encounterStep(s.opponent, s.player, 8)).toBe(1)
  expect(encounterChoices(s, 8)?.[0]).toBe('lowLight')
  blocked(s.opponent, 46)
  expect(encounterChoices(s, 8)).toEqual([])
})
it('visible pressure interrupts appraisal without cancelling Zetsu', () => {
  const s = duel('tserriednich')
  blocked(s.opponent, 5)
  s.opponent.nen.mode = 'zetsu'
  expect(encounterNen(s, 8)).toBeUndefined()
  seen(s.opponent, styleReactionFrames(s.opponent))
  expect(encounterChoices(s, 8)?.[0]).toBe('backHeavy')
})
it('Feitan uses recorded injuries, never missing health alone, to make space', () => {
  const s = duel('feitan')
  const f = s.opponent
  f.health = f.maxHealth / 2
  f.hatsuEffects.painPacker = createPainPacker()
  expect(encounterStep(f, s.player, 8)).toBeUndefined()
  f.hatsuEffects.painPacker.injuries = f.maxHealth / 2
  expect(encounterStep(f, s.player, 8)).toBe(-1)
  expect(encounterChoices(s, 14)?.[0]).toBe('neutralSpecial')
  f.hatsuEffects.painPacker.armour = true
  f.hatsuEffects.painPacker.packedDamage = 25
  expect(encounterChoices(s, 8)?.[0]).toBe('finisher')
})
it('Theta waits for a readable approach and then closes instead of retreating', () => {
  const s = duel('theta')
  const reaction = styleReactionFrames(s.opponent)
  seen(s.opponent, reaction - 1)
  expect(encounterChoices(s, 8)).toEqual([])
  seen(s.opponent, reaction)
  expect(encounterChoices(s, 8)?.[0]).toBe('forwardLight')
  expect(encounterStep(s.opponent, s.player, 8)).toBe(1)
  expect(missionSway(s.opponent)).toBe(false)
})
it('Phinks needs a complete rotation and does not spend it on a movement decision', () => {
  const s = duel('phinks')
  const f = s.opponent
  blocked(f, 8)
  expect(encounterChoices(s, 5)?.[0]).toBe('throw')
  f.cyclotronWindup = { frame: 1 }
  expect(encounterStep(f, s.player, 10)).toBeUndefined()
  f.cyclotronWindup = undefined
  f.hatsuEffects.cyclotronTurns = 1
  expect(encounterStep(f, s.player, 10)).toBe(1)
  expect(encounterNen(s, 13)).toEqual({ aura: true })
  expect(f.hatsuEffects.cyclotronTurns).toBe(1)
})
it('Machi distinguishes a mark, a maintained bind and a slack or foreign thread', () => {
  const s = duel('machi')
  s.player.machiThread = { owner: 'opponent', kind: 'mark', x: 40, y: 0 }
  expect(encounterChoices(s, 10)?.[0]).toBe('downSpecial')
  s.player.machiThread.kind = 'bind'
  expect(encounterChoices(s, 10)?.[0]).toBe('finisher')
  s.player.machiThread.attached = false
  expect(encounterChoices(s, 10)).toEqual([])
  s.player.machiThread.attached = true
  s.player.machiThread.length = 5
  expect(encounterChoices(s, 10)).toEqual([])
  s.player.machiThread.length = 16
  s.player.machiThread.owner = 'player'
  expect(encounterChoices(s, 10)).toEqual([])
})
