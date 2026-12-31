import { describe, expect, it } from 'vitest'
import { GUM_CAST_FRAMES } from '@black-whale/clash/bungeeTypes'
import { FIGHT_FPS } from '@black-whale/clash/fightClock'
import { gumResuscitationJointAngles } from '@black-whale/clash/gumResuscitationPresentation'
import { GUM_RESUSCITATION_FRAMES } from '@black-whale/clash/gumResuscitationRules'
import { appearanceAt, bungeeCastProgress, pumpAt, repairAt, textureAt } from './powerTiming'
import type { Actor357, Shot357 } from './types'
import timing from './powerTiming.json'
import shots from './shots.json'
import fullCut from './shots-v6.json'

const at = (pose: Actor357['pose']): Actor357 => ({ role: 'hisoka', at: [0, 0, 0], turn: 0, pose })
const timeline = shots as Shot357[]

describe('chapter 357 Nen continuity', () => {
  it('samples the Clash pump only in its playback window and keeps recovery wounded', () => {
    const start = timing.pumpStartsAtFrame
    const end = start + Math.ceil((GUM_RESUSCITATION_FRAMES * 24) / FIGHT_FPS)
    expect(pumpAt(start - 1)).toBeNull()
    expect(pumpAt(start + 14)).toEqual(gumResuscitationJointAngles(35))
    expect(pumpAt(end)).toBeNull()
    expect(end).toBeLessThan(timeline.find((shot) => shot.id === '357.08')!.frames)
    expect(
      timeline
        .filter((shot) => shot.actors?.some((actor) => actor.pose === 'pulse'))
        .map((shot) => shot.id),
    ).toEqual(['357.08'])
    for (const pose of ['wake', 'recover', 'rise'] as const) {
      expect(appearanceAt(at(pose), 1)).toEqual({ sealed: 0, growth: 0, finish: 0 })
    }
  })

  it('seals first, carries established rubber across the cut and applies Texture only afterward', () => {
    const seal = appearanceAt(at('repairHand'), 0.31)
    expect(seal).toEqual({ sealed: 1, growth: 0, finish: 0 })
    const rubber = appearanceAt(at('repairHand'), 1)
    expect(rubber).toEqual({ sealed: 1, growth: 1, finish: 0 })
    expect(appearanceAt(at('repairLeg'), 0)).toEqual(rubber)
    expect(appearanceAt(at('repairLeg'), 0.55)).toMatchObject({ sealed: 1, growth: 1 })
    expect(appearanceAt(at('repairLeg'), 1)).toEqual({ sealed: 1, growth: 1, finish: 1 })
  })

  it('starts the attached link after the Clash casting delay', () => {
    const frames = timeline.find((shot) => shot.id === '357.14')!.frames
    const duration = (GUM_CAST_FRAMES * 24) / (FIGHT_FPS * (frames - 1))
    expect(bungeeCastProgress(timing.bindCast - 0.01, frames)).toBe(0)
    expect(bungeeCastProgress(timing.bindCast + duration / 2, frames)).toBeCloseTo(0.5)
    expect(bungeeCastProgress(timing.bindCast + duration + 0.001, frames)).toBe(1)
  })

  it('shows Texture Surprise across the four visible regions after the gum forms', () => {
    const pose = at('repairLeg')
    expect(textureAt(at('repairHand'), 1)).toEqual({ foot: 0, hand: 0, neck: 0, face: 0 })
    expect(textureAt(pose, 0.46)).toEqual({ foot: 1, hand: 0, neck: 0, face: 0 })
    expect(textureAt(pose, 0.7).hand).toBeGreaterThan(0)
    expect(textureAt(pose, 0.79).neck).toBeGreaterThan(0)
    expect(textureAt(pose, 0.86).face).toBeGreaterThan(0)
    expect(textureAt(pose, 0.96)).toEqual({ foot: 1, hand: 1, neck: 1, face: 1 })
  })

  it('carries each finished repair across the V6 cuts in story order', () => {
    const restoring = (fullCut as Shot357[])
      .flatMap((shot) => shot.actors ?? [])
      .map((actor) => actor.repair)
      .filter(
        (stage) => stage === 'seal' || stage === 'face' || stage === 'hand' || stage === 'foot',
      )
    expect(restoring).toEqual(['seal', 'face', 'hand', 'foot'])
    expect(repairAt('face', 0)).toEqual(repairAt('seal', 1))
    expect(repairAt('hand', 0)).toEqual(repairAt('face', 1))
    expect(repairAt('foot', 0)).toEqual(repairAt('hand', 1))
    expect(repairAt('foot', 0.57).foot).toEqual({ sealed: 1, growth: 1, finish: 0 })
    expect(repairAt('foot', 1).foot).toEqual(repairAt('foot', 1).face)
  })
})
