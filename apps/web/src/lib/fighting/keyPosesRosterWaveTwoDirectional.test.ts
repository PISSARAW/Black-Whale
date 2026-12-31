import { expectDirectionalPoses } from './keyPoseExpectations'
import { describe, expect, it } from 'vitest'
import { createFightState } from '@black-whale/clash/fightState'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'
import { keyPoseSource, keyPoseTimeline } from '@black-whale/clash/keyPoseMoves'
import { ROSTER_WAVE_TWO_FIGHTERS } from '@black-whale/clash/keyPosesRosterWaveTwo'
import { ROSTER_WAVE_TWO_DIRECTIONAL_SLOTS } from '@black-whale/clash/keyPosesRosterWaveTwoDirectional'
import { moveForSlot } from '@black-whale/clash/movesets'
import { fighterMotionScore } from './rosterMotionScorecard'

describe('roster motion wave two directional attacks', () => {
  it('authors thirty distinct low, advancing and retreating timelines', () => {
    const signatures = new Set<string>()
    for (const id of ROSTER_WAVE_TWO_FIGHTERS) {
      for (const slot of ROSTER_WAVE_TWO_DIRECTIONAL_SLOTS) {
        const timeline = keyPoseTimeline(id, slot)!
        expect(keyPoseSource(id, slot), `${id}:${slot}`).toBe('dedicated')
        expect(timeline).toHaveLength(7)
        expect(timeline.filter(({ phase }) => phase === 'recovery')).toHaveLength(3)
        const contacts = timeline.filter(({ phase }) => phase === 'active')
        expect(contacts[1].pose).toEqual(contacts[0].pose)
        signatures.add(JSON.stringify(timeline))
      }
    }
    expect(signatures.size).toBe(30)
  })

  it('separates compression, forward drive and backward braking from generated poses', () => {
    for (const id of ROSTER_WAVE_TWO_FIGHTERS) {
      expectDirectionalPoses(id, true)
    }
  })

  it('routes every directional move through its semantic support', () => {
    for (const id of ROSTER_WAVE_TWO_FIGHTERS) {
      for (const slot of ROSTER_WAVE_TWO_DIRECTIONAL_SLOTS) {
        const move = moveForSlot(id, slot)!
        const fighter = createFightState(id, 'hisoka').player
        fighter.pose = move.kind
        fighter.crouching = move.variant === 'low'
        fighter.attack = {
          moveId: move.id,
          variant: move.variant,
          kind: move.kind,
          frame: move.tuning.startup,
          impacted: false,
          auraCharged: false,
          concealed: false,
          hatsuSource: null,
          projectileSpawned: false,
          reversal: false,
        }
        expect(bodyPlan(fighter, { seconds: 1, progress: 0 })).toMatchObject({
          supportFoot: slot === 'forwardHeavy' ? 'lead' : 'rear',
          pivotFoot: slot === 'forwardHeavy' ? 'rear' : 'lead',
        })
      }
    }
  })

  it('raises every second-wave fighter beyond P4', () => {
    const p4: Record<(typeof ROSTER_WAVE_TWO_FIGHTERS)[number], number> = {
      musse: 7.9,
      padaille: 7.7,
      rihan: 7.8,
      theta: 7.9,
      yokotani: 7.8,
      basho: 7.9,
      beyond: 7.8,
      leorio: 7.9,
      longhi: 7.8,
      lynch: 7.9,
    }
    for (const id of ROSTER_WAVE_TWO_FIGHTERS)
      expect(fighterMotionScore(id).score, id).toBeGreaterThan(p4[id])
  })
})
