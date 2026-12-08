import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { createNenTechniqueState } from '@black-whale/nen-engine'
import { LaplaceAmbush, type AmbushTrace } from './laplaceAmbush'
import { LaplaceTimeline, type LaplacePose } from './laplaceTimeline'

vi.mock('$lib/audio/hatsuSounds', () => ({
  fireABurst: vi.fn(),
  foldPaper: vi.fn(),
  landAPunch: vi.fn(),
}))

const visitor: LaplacePose = {
  tierId: 'tier-1',
  position: [-3.6, 1.4],
  yaw: 0,
  pitch: 0,
  ground: 128,
  eye: 129.7,
  stride: 0,
  moving: false,
  seated: false,
}

function runAmbush(arm: boolean) {
  const materials: THREE.MeshBasicMaterial[] = []
  const ambush = new LaplaceAmbush({
    THREE,
    scene: new THREE.Scene(),
    floor: visitor.ground,
    glow: (color, opacity) => {
      const material = new THREE.MeshBasicMaterial({ color, opacity })
      materials.push(material)
      return material
    },
  })
  const timeline = new LaplaceTimeline()
  const contacts = {
    vision: new Map<string, AmbushTrace>(),
    replay: new Map<string, AmbushTrace>(),
  }
  try {
    timeline.begin(() => {})
    timeline.advance(0, visitor, 0)
    if (arm) timeline.recordNen({ type: 'REN' }, createNenTechniqueState())
    for (let frame = 1; frame <= 204; frame++) {
      const dodge = timeline.phase === 'replay'
      const live = dodge ? { ...visitor, position: [-1.4, 1.4] as const } : visitor
      timeline.advance(0.1, live, frame / 10)
      timeline.recordPose(live)
      timeline.applyEvents()
      ambush.update(timeline, live)
      const phase = timeline.phase
      if (phase === 'idle') break
      for (const trace of ambush.trace)
        if (trace.stage === 'contact' && !contacts[phase].has(trace.attack))
          contacts[phase].set(trace.attack, trace)
    }
    return contacts
  } finally {
    ambush.dispose()
    materials.forEach((material) => material.dispose())
  }
}

describe('Laplace Devil ambush', () => {
  it('lets the visitor sidestep three attacks whose original target is still occupied by the double', () => {
    const { vision, replay } = runAmbush(true)
    expect([...vision.keys()]).toEqual(['leorio', 'kalluto', 'franklin'])
    expect([...replay.keys()]).toEqual([...vision.keys()])
    for (const hit of vision.values()) expect(hit.liveHit).toBe(true)
    for (const hit of replay.values())
      expect(hit).toMatchObject({ liveHit: false, doubleHit: true })
  })

  it('leaves the scene at rest if there was no Ren in the vision', () => {
    const { vision, replay } = runAmbush(false)
    expect(vision.size).toBe(0)
    expect(replay.size).toBe(0)
  })
})
