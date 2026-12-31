import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { HanzoContactScene } from './HanzoContactScene'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'

describe('Hanzo’s room 1013 exercise', () => {
  it('only recalls the double once Biscuit reaches the sleeping body', () => {
    const scene = new THREE.Scene()
    const glow = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, opacity })
    const body = buildHumanFigure({
      THREE,
      glow,
      seen: {
        id: 'hanzo-sleeping-body',
        kind: 'avatar',
        size: 0.42,
        colour: 0x222222,
        spaceId: 'staff',
        tierId: '1013',
        at: [-8, -5.5],
        y: 128,
        stage: 0,
        hidden: false,
        human: { role: 'hunter', identity: 'hanzo', pose: 'fallen', aura: 'none' },
      },
    })
    scene.add(body.root)
    body.root.position.set(-8, 128, -5.5)
    body.animate(0, 'fallen')
    scene.updateMatrixWorld(true)
    const exercise = new HanzoContactScene({ THREE, scene, glow })
    let recalls = 0
    const frame = {
      body: body.root,
      bodyRoom: 'staff',
      tierId: '1013',
      delta: 1 / 60,
      clock: 0,
      onTouched: () => {
        recalls += 1
      },
    }

    exercise.update({ ...frame, visitorRoom: 'staff' })
    expect(exercise.phase).toBe('waiting')
    expect(scene.getObjectByName('biscuit-true-form')).toBeTruthy()
    exercise.update({ ...frame, visitorRoom: 'lounge' })
    expect(exercise.phase).toBe('waiting')

    const phases = new Set<string>()
    for (let i = 0; i < 210 && !recalls; i++) {
      exercise.update({ ...frame, clock: i / 60, visitorRoom: 'staff' })
      phases.add(exercise.phase)
    }
    const palm = scene.children[1]
      .getObjectByName('hand-left')!
      .getWorldPosition(new THREE.Vector3())
    const torso = body.root.getObjectByName('torso')!.getWorldPosition(new THREE.Vector3())
    expect(recalls, `hand ${palm.toArray()} torso ${torso.toArray()}`).toBe(1)
    expect(phases.has('touch')).toBe(true)
    expect(exercise.phase).toBe('returned')
  })
})
