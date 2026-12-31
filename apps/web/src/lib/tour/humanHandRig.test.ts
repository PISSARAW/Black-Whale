import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { geometryMetrics, EXTREMITY_QUALITY_TARGET } from './humanExtremityBudget'
import { humanHandRig, smoothHumanHand } from '@black-whale/scene-kit/tour/humanHandRig'
import catalogue from '../../../../../data/characters/appearance.json'

const glow = (color: number, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })

function appearance(identity: string): HumanLook {
  return {
    id: identity,
    kind: 'avatar',
    spaceId: 'room',
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'hunter', identity, pose: 'idle', aura: 'none' },
  }
}

describe('roster skinned hands', () => {
  it.each(['kurapika', 'hisoka'])(
    'mounts sixteen bones and shared bounded skin: %s',
    (identity) => {
      const first = buildHumanFigure({ THREE, glow, seen: appearance(identity) })
      const second = buildHumanFigure({ THREE, glow, seen: appearance(identity) })
      for (const side of ['left', 'right'] as const) {
        const hand = first.root.getObjectByName(`hand-${side}`)!
        const rig = humanHandRig(hand)!
        expect(rig.mesh).toBeInstanceOf(THREE.SkinnedMesh)
        expect(rig.mesh.skeleton.bones).toHaveLength(16)
        expect(rig.mesh.geometry).toBe(
          humanHandRig(second.root.getObjectByName(`hand-${side}`)!)!.mesh.geometry,
        )
        expect(geometryMetrics(rig.mesh).triangles).toBeLessThanOrEqual(
          EXTREMITY_QUALITY_TARGET.hand.maxTriangles,
        )
      }
    },
  )

  it('changes finger bones without moving the public grip anchor', () => {
    const model = buildHumanFigure({ THREE, glow, seen: appearance('kurapika') })
    const hand = model.root.getObjectByName('hand-left')!
    const rig = humanHandRig(hand)!
    const grip = model.root.getObjectByName('grip-left')!
    const before = grip.position.clone()
    rig.pose('fist')
    expect(rig.fingers[0].middle.rotation.x).toBeLessThan(-1)
    expect(grip.position).toEqual(before)
  })

  it('shares Lukso meshes across the catalogue, Franklin and anonymous actors included', () => {
    const shared = new Map<string, THREE.BufferGeometry>()
    const cast = [...catalogue.declared.map(({ id }) => id), 'gon-freecss', 'anonymous-hunter']
    for (const identity of cast) {
      const { root } = buildHumanFigure({ THREE, glow, seen: appearance(identity) })
      for (const side of ['left', 'right'] as const) {
        const hand = root.getObjectByName(`hand-${side}`)! as THREE.Mesh
        const rig = humanHandRig(hand)!
        const lengths = side === 'right' ? [1, 1.08, 1.24, 1.52] : [1.35, 1.15, 1.16, 1.12]
        expect(
          rig.fingers.map((finger) => finger.proximal.scale.y),
          identity,
        ).toEqual(lengths)
        expect(rig.mesh.skeleton.bones, identity).toHaveLength(16)
        expect(rig.mesh.visible, identity).toBe(true)
        expect((hand.material as THREE.Material).opacity, identity).toBe(0)
        if (!shared.has(side)) shared.set(side, rig.mesh.geometry)
        expect(rig.mesh.geometry, identity).toBe(shared.get(side))
        expect(hand.getObjectByName(`grip-${side}`), identity).toBeDefined()
      }
    }
    expect(shared.get('left')).not.toBe(shared.get('right'))
  }, 30000)

  it('points with the digit next to the thumb on each hand', () => {
    const { root } = buildHumanFigure({ THREE, glow, seen: appearance('prince-benjamin') })
    for (const side of ['left', 'right']) {
      const rig = humanHandRig(root.getObjectByName(`hand-${side}`)!)!
      rig.pose('point')
      const straight = rig.fingers.filter(({ middle }) => middle.rotation.x > -0.2)
      expect(straight).toHaveLength(1)
      expect(
        Math.abs(straight[0].proximal.position.x - rig.thumb.proximal.position.x),
      ).toBeLessThan(0.01)
    }
  })

  it('blends each knuckle and keeps the original close-up geometry when a film requests it again', () => {
    const { root } = buildHumanFigure({ THREE, glow, seen: appearance('prince-benjamin') })
    for (const side of ['left', 'right']) {
      const hand = root.getObjectByName(`hand-${side}`)!
      const rig = humanHandRig(hand)!
      const geometry = rig.mesh.geometry
      const weights = geometry.getAttribute('skinWeight')
      const indices = geometry.getAttribute('skinIndex')
      const blended = new Set<number>()
      let error = 0
      for (let i = 0; i < weights.count; i++) {
        let sum = 0
        for (let j = 0; j < 4; j++) {
          const weight = weights.getComponent(i, j)
          sum += weight
          if (weight > 0 && weight < 1) blended.add(indices.getComponent(i, j))
        }
        error = Math.max(error, Math.abs(sum - 1))
      }
      expect(weights.count).toBe(10080)
      expect(error).toBeLessThan(1e-6)
      expect(blended.size).toBe(16)
      rig.pose('fist')
      const pose = rig.fingers[0].middle.quaternion.clone()
      smoothHumanHand(THREE, hand)
      expect(rig.mesh.geometry).toBe(geometry)
      expect(rig.fingers[0].middle.quaternion.equals(pose)).toBe(true)
    }
  })
})
