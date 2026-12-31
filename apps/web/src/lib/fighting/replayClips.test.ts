import { guardAlternative, incomingContact } from './replayGuardProbe'
import { get } from 'svelte/store'
import { it, expect } from 'vitest'
import { coachFixtureReplay } from '../../../ui-tests/fighting-coach/scenarios'
import { createReplayCoachScan } from './replayCoach'
import { createFightReplayController } from './fightReplayController'
import { createReplayPlayer } from './fightReplayPlayer'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
import type { FightSide } from '@black-whale/clash/types'

function analyse(side: FightSide, batch: number, highGuard = true) {
  const { replay } = coachFixtureReplay({ side, batch, highGuard })
  const scan = createReplayCoachScan(replay, side)
  let report = scan.current
  while (report.status === 'running') report = scan.step()
  expect(report.status).toBe('complete')
  return report.findings.filter((note) => note.kind === 'guard-opportunity')
}
it.each(['player', 'opponent'] as const)(
  'verifies a low guard for %s on a visible low hit',
  (side) => {
    const findings = analyse(side, 1)
    expect(findings).toHaveLength(1)
    const note = findings[0]
    expect(note.alternative?.guard).toBe('low')
    expect(note.alternative!.guardDamage).toBeLessThan(note.alternative!.damage)
    expect(note.leadPacket).toBeLessThan(note.stopPacket)
    expect(analyse(side, 3)[0].alternative).toEqual(note.alternative)
    expect(analyse(side, 1, false)).toEqual([])
  },
)
it('stops at the recorded boundary, discards surplus time and keeps practice isolated', async () => {
  const { replay } = coachFixtureReplay({ batch: 3 })
  const controller = createFightReplayController()
  const saved = await controller.import(JSON.stringify(replay))
  controller.open(saved!.id, null)
  controller.seek(2)
  expect(controller.playUntil(2)).toBe(false)
  expect(controller.playUntil(91)).toBe(false)
  expect(controller.playUntil(19)).toBe(true)
  controller.advance(0.06)
  expect(get(controller).playback?.packet).toBe(2)
  const end = controller.advance(80)!
  expect(get(controller).playback).toMatchObject({ packet: 19, running: false, finished: false })
  const expected = createReplayPlayer(replay)
  expected.seek(19)
  expect(fightReplayHash(end)).toEqual(fightReplayHash(expected.advance(0)))
  expect(controller.takeover()?.replayPractice?.packet).toEqual(19)
  controller.returnToReplay()
  controller.toggle()
  controller.advance(0.01)
  expect(get(controller).playback?.packet).toBe(19)
  controller.seek(3)
  controller.playUntil(12)
  controller.seek(6)
  expect(get(controller).playback?.clipEnd).toBeUndefined()
})

it('withholds guard suggestions until the final checkpoint is verified', () => {
  const { replay } = coachFixtureReplay({ highGuard: true })
  replay.checkpoints[replay.checkpoints.length - 1].hash = '00000000'
  const scan = createReplayCoachScan(replay)
  let report = scan.current
  while (report.status === 'running') {
    expect(report.findings).toEqual([])
    report = scan.step()
  }
  expect(report.status).toBe('invalid')
  expect(report.findings).toEqual([])
})

it('does not suggest a defense for hidden or non-visible attacks', () => {
  const { replay } = coachFixtureReplay({ highGuard: true })
  let inspected = false
  const player = createReplayPlayer(replay, (before, after) => {
    const hit = after.impact
    if (!hit || hit.sequence === before.impact?.sequence || !incomingContact(hit, 'player')) return
    expect(incomingContact({ ...hit, concealed: true }, 'player')).toBe(false)
    expect(incomingContact({ ...hit, projectileId: 7 }, 'player')).toBe(false)
    const blind = { ...before, player: { ...before.player, parallelEyesClosed: true } }
    expect(guardAlternative(blind, 'player', hit)).toBeNull()
    inspected = true
  })
  player.advance(10)
  expect(inspected).toBe(true)
})
