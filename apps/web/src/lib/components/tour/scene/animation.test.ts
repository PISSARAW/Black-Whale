import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createActorMotion } from './animation'
import type { SceneSession } from './session'

function tyson() {
  return { kind: 'tyson-guardian', root: new THREE.Group(), at: [4, -5], y: 1.75, turns: null }
}

describe('guardian animation', () => {
  it('holds a posed guardian at its anchor before both carrying paths', () => {
    const camera = new THREE.PerspectiveCamera()
    camera.position.set(12, 2, -3)
    const posed = tyson()
    posed.root.userData.posedGuardian = true
    posed.root.userData.carried = true
    const following = tyson()
    const session = {
      host: { THREE, reducedMotion: false },
      view: { camera },
      visitor: { yaw: 0 },
      actors: { apparitions: { posed, following } },
    } as unknown as SceneSession
    const { driftApparitions } = createActorMotion(session)
    driftApparitions(0, 0.016)
    expect(posed.root.position.toArray()).toEqual([4, 1.75, -5])
    expect(following.root.position.x).toBeCloseTo(13.15)
    expect(following.root.position.z).toBe(-3)
    camera.position.x = 0
    posed.root.userData.carried = false
    driftApparitions(1, 0.016)
    expect(posed.root.position.toArray()).toEqual([4, 1.75, -5])
    expect(following.root.position.x).toBeCloseTo(1.15)
  })
})
