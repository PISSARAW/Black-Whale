import { expect, it } from 'vitest'
import { createFightState } from '@black-whale/clash/fightState'
import { performAttack, performAuraAttack } from '@black-whale/clash/engine'
import { duelCameraAccent, REST_CAMERA_ACCENT } from './combatCameraAccent'
import { gumNetwork } from '@black-whale/clash/bungeeNetwork'
import { nenConstraintPlan } from '@black-whale/clash/nenImpactResponse'
import { withNenCommitment } from '@black-whale/clash/nenCommitment'
import { attackData } from '@black-whale/clash/frameData'
import { THROW_PERFORMANCES } from '@black-whale/clash/throws/catalogue'
import { absorbThrowLanding, landingSupport, throwLanding } from '@black-whale/clash/throws/landing'
import { physicalHold } from '@black-whale/clash/throws/coupling'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import type { BodyPlan } from '@black-whale/clash/fightPose'

const base = createFightState('bill', 'gel')
it.each(FIGHTING_ROSTER.map((f) => f.id))(
  '%s preserves the release pose and only anticipates an actual ranged action',
  (id) => {
    const state = createFightState(id, 'gel')
    const { player } = performAuraAttack({
      state: { ...state, phase: 'fighting' },
      kind: 'ranged',
      side: 'player',
      auraCharged: false,
    })
    const plan: BodyPlan = { key: 'cast', pose: {}, plant: true, blend: 0 }
    const attack = player.attack
    if (!attack || attack.kind !== 'ranged') {
      expect(['bonolenov', 'machi', 'leorio']).toContain(id)
      expect(withNenCommitment(plan, player)).toBe(plan)
      return
    }
    const data = attackData(attack.kind, player)
    const pose = (frame: number, projectileSpawned = false) =>
      withNenCommitment(plan, { ...player, attack: { ...attack, frame, projectileSpawned } })!
    expect(pose(data.startup / 2).pose.pelvis![0]).toBeGreaterThan(0)
    expect(pose(data.startup, true)).toBe(plan)
    expect(pose(data.startup + data.active / 2)).toBe(plan)
    expect(pose(data.startup + data.active / 2, true).pose.pelvis![0]).toBeLessThan(0)
  },
)
it.each([1, -1] as const)(
  'uses the real anchor even behind the airborne owner facing %i',
  (facing) => {
    const state = createFightState('hisoka', 'gel')
    state.player = { ...state.player, facing, y: 6 }
    state.gumNetwork = {
      ...gumNetwork(state),
      links: [
        {
          id: 1,
          owner: 'player',
          limb: 'hand-right',
          hidden: false,
          motion: 'rebound',
          target: {
            kind: 'surface',
            surface: 'floor',
            stage: state.environment.stageId,
            x: state.player.x - facing * 12,
            y: 0,
          },
        },
      ],
    }
    const plan = nenConstraintPlan(state, 'player')!
    expect(plan.plant).toBe(false)
    expect(plan.pose.body![0]).toBeLessThan(0)
    expect(nenConstraintPlan(state, 'opponent')).toBeNull()
    state.gumNetwork.links[0].motion = 'idle'
    expect(nenConstraintPlan(state, 'player')).toBeNull()
  },
)
it('keeps the side view until a confirmed visible finisher', () => {
  const state = performAttack({ ...base, phase: 'fighting' }, 'player', 'heavy')
  const attack = state.player.attack!
  const accent = { push: 0.66, look: 0.1, tilt: 0.15, lead: 0.12, side: 'player' as const }
  const read = () => duelCameraAccent(state, accent)
  expect(read()).toEqual(REST_CAMERA_ACCENT)
  attack.confirmedHit = true
  expect(read().push).toBeLessThan(0.15)
  expect(read().tilt).toBe(0)
  attack.moveId = 'bill:finisher'
  expect(read()).toEqual(accent)
  attack.concealed = true
  expect(read().tilt).toBe(0)
  attack.confirmedBlock = true
  expect(read()).toEqual(REST_CAMERA_ACCENT)
})
it.each(THROW_PERFORMANCES)(
  '$id uses the authored touchdown and releases the landing pose',
  (performance) => {
    const landing = throwLanding(performance)
    if (['remote', 'blood', 'chain', 'gum', 'thread'].includes(performance.effect))
      expect(physicalHold(performance)).toBe(false)
    if (!landing) {
      expect(performance.beats.every((b) => b.path[1] <= 0)).toBe(true)
      return
    }
    const { at, duration } = landing
    expect(landingSupport(performance, at - duration)).toBeCloseTo(0)
    expect(landingSupport(performance, at)).toBe(1)
    expect(absorbThrowLanding(performance, at, {})).toEqual({})
    if (at < 1)
      expect(absorbThrowLanding(performance, at + (1 - at) * 0.3, {}).chest![0]).toBeGreaterThan(0)
    expect(absorbThrowLanding(performance, 1, {})).toEqual({})
  },
)
