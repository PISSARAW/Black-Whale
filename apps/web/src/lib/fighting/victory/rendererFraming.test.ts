import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { VICTORY_FIGHTERS, selectVictory } from './catalogue'
import { snapshot, setup } from './rendererTestRig'
import { drawVictoryFrame } from './draw'
import { visibleVictoryBounds } from './bodyBounds'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { borrowFightRig } from '@black-whale/clash/fightRig'

// The card's canvas printing is covered by the real browser fixture.
vi.mock('./card', () => ({ createVictoryCard: () => new THREE.Group() }))

describe('live victory renderer', () => {
  it.each([undefined, 3])('stages a shared timeline with finishing shot %s', (shot) => {
    const { renderer, state, scene, models, armour } = setup('tserriednich', 'player')
    state.finishReason = 'knockout'
    state.finishingShot = shot
    state.opponent.health = 0
    const selection = selectVictory(state)!
    expect(selection.duration).toBe(11)
    const before = snapshot(scene)
    const render = (elapsed: number, futurePerspective: 'real' | 'perceived' = 'real') =>
      renderer.apply({
        state,
        models,
        comfort: defaultFightComfort(),
        futurePerspective,
        frame: { ...selection, active: true, elapsed },
      })!
    try {
      let restore = render(0.1)
      expect(scene.userData.futureVictory.ten).toBe(1)
      restore()
      restore = render(1.99)
      expect(scene.userData.futureVictory.phase).toBe('vision')
      expect(scene.userData.futureVictory.ten).toBe(0)
      expect(models.player.rotation.z).toBeGreaterThan(0)
      restore()
      restore = render(5.2, 'perceived')
      expect(models.player.rotation.z).toBeGreaterThan(1)
      expect(scene.userData.futureVictory.shot).toBeUndefined()
      const { rig, restore: restoreRig } = borrowFightRig(
        humanAnimationRig(models.opponent.children[0])!,
      )
      const waist = new THREE.Vector3(0, rig.waist, 0)
      const torsoAnchor = rig.chest.localToWorld(waist.clone())
      const pelvisAnchor = rig.chest.parent!.localToWorld(waist)
      expect(torsoAnchor.distanceTo(pelvisAnchor)).toBeLessThan(1e-6)
      restoreRig()
      const rival = models.opponent.position.toArray()
      const seam = scene
        .getObjectByName('tserriednich-floor-joint')!
        .getWorldPosition(new THREE.Vector3())
      restore()
      restore = render(5.2)
      expect(models.player.rotation.z).toBe(0)
      expect(models.player.position.z).toBeGreaterThan(seam.z)
      expect(models.opponent.position.toArray()).toEqual(rival)
      expect(
        scene.getObjectByName('tserriednich-floor-joint')!.getWorldPosition(new THREE.Vector3()),
      ).toEqual(seam)
      expect(snapshot(scene)).not.toEqual(before)
      restore()
      restore = render(7.25)
      expect(scene.userData.futureVictory.phase).toBe('reality')
      expect(scene.userData.futureVictory.ten).toBe(1)
      expect(scene.getObjectByName('tserriednich-future-execution')).toBeUndefined()
      restore()
      restore = render(8.25)
      expect(Boolean(scene.getObjectByName('tserriednich-future-execution'))).toBe(
        shot !== undefined,
      )
      expect(scene.userData.futureVictory.shot).toBe(shot)
      restore()
      restore = render(10.8)
      expect(scene.userData.futureVictory.phase).toBe('verdict')
      expect(models.opponent.rotation.z).toBeLessThan(-1)
      restore()
      expect(snapshot(scene)).toEqual(before)
    } finally {
      renderer.dispose()
      armour.dispose()
    }
  })
  it('cuts on the real shot and keeps the reduced-motion camera angle steady', () => {
    const { renderer, state, camera, models, armour } = setup('tserriednich', 'player')
    state.finishReason = 'knockout'
    state.finishingShot = 3
    const selection = selectVictory(state)!
    const angle = (elapsed: number, cameraMotion: 0 | 1) => {
      const restore = renderer.apply({
        state,
        models,
        comfort: { ...defaultFightComfort(), camera: cameraMotion },
        frame: { ...selection, active: true, elapsed },
      })!
      const result = camera.quaternion.clone()
      restore()
      return result
    }
    try {
      expect(angle(8.24, 1).angleTo(angle(8.25, 1))).toBeGreaterThan(0.4)
      expect(angle(8.24, 0).angleTo(angle(8.25, 0))).toBeLessThan(1e-6)
    } finally {
      renderer.dispose()
      armour.dispose()
    }
  })
  it('tracks each intentional portrait without moving the model out of the scene', () => {
    const { renderer, state, camera, models, armour } = setup('tserriednich', 'player')
    const selection = selectVictory(state)!
    try {
      for (const [side, first, last] of [
        ['player', 0.23, 0.52],
        ['opponent', 7.27, 7.56],
      ] as const) {
        const positions = []
        for (const elapsed of [first, last]) {
          const restore = renderer.apply({
            state,
            models,
            comfort: defaultFightComfort(),
            frame: { ...selection, active: true, elapsed },
          })!
          try {
            const head = models[side]
              .getObjectByName('face-mouth')!
              .getWorldPosition(new THREE.Vector3())
            expect(camera.position.distanceTo(head)).toBeLessThan(1.7)
            expect(Math.abs(head.project(camera).x)).toBeLessThan(0.35)
            expect(models[side].visible).toBe(true)
            positions.push(camera.position.clone())
          } finally {
            restore()
          }
        }
        expect(positions[0].distanceTo(positions[1])).toBeGreaterThan(0.12)
      }
    } finally {
      renderer.dispose()
      armour.dispose()
    }
  })
  it('frames both full bodies inside the letterbox and split panels', () => {
    const { renderer, state, camera, models, armour } = setup('tserriednich', 'player')
    state.finishReason = 'knockout'
    state.finishingShot = 3
    const selection = selectVictory(state)!
    function expectBodiesInFrame(split: boolean) {
      for (const actor of Object.values(models)) {
        const { min, max } = visibleVictoryBounds(actor)
        for (const x of [min.x, max.x])
          for (const y of [min.y, max.y])
            for (const z of [min.z, max.z]) {
              const point = new THREE.Vector3(x, y, z).project(camera)
              expect(Math.abs(point.x)).toBeLessThan(0.94)
              expect(Math.abs(point.y)).toBeLessThan(split ? 0.72 : 0.82)
            }
      }
    }
    try {
      for (const aspect of [16 / 9, 390 / 844]) {
        const panelAspect = aspect > 1 ? aspect / 2 : aspect * 2
        for (const elapsed of [
          0, 0.21, 0.55, 1.67, 1.71, 2.19, 2.2, 3.78, 5.2, 6.79, 6.8, 7.17, 7.66, 8.24, 8.25, 8.95,
          9.18, 9.5, 10.8,
        ]) {
          const split = elapsed >= 2.2 && elapsed < 6.8
          camera.aspect = split ? panelAspect : aspect
          camera.updateProjectionMatrix()
          for (const futurePerspective of split ? (['real', 'perceived'] as const) : [undefined]) {
            const restore = renderer.apply({
              state,
              models,
              comfort: defaultFightComfort(),
              futurePerspective,
              frame: { ...selection, active: true, elapsed },
            })!
            try {
              expectBodiesInFrame(split)
            } finally {
              restore()
            }
          }
        }
      }
    } finally {
      renderer.dispose()
      armour.dispose()
    }
  })
  for (const fighter of VICTORY_FIGHTERS)
    for (const side of ['player', 'opponent'] as const) {
      it(`${fighter} uses the actual ${side} winner and restores the native scene after every shot`, () => {
        const fixture = setup(fighter, side)
        const { state, scene, models, camera, renderer } = fixture
        const before = snapshot(scene),
          initialState = JSON.stringify(state)
        const initialCamera = [...camera.position.toArray(), ...camera.quaternion.toArray()]
        function expectWinnerPerformance(elapsed: number) {
          if (fighter === 'tserriednich') {
            const future = scene.userData.futureVictory
            expect(future.forecastSeconds).toBe(10)
            if (elapsed >= 4.5) expect(future.actual[2]).toBeGreaterThan(future.perceived[2])
            expect(scene.getObjectByName('tserriednich-future-execution')).toBeUndefined()
          }
          if (fighter === 'benjamin') {
            const audit = scene.userData.benjaminVictory
            const palm = models[side]
              .getObjectByName('hand-left')!
              .getWorldPosition(new THREE.Vector3())
            expect(audit.anatomicalHand).toBe('left')
            expect(audit.palm).toEqual(palm.toArray())
            const charge = scene.getObjectByName('benjamin-air-blow-pressure')!.children[0]
            expect(charge.position.distanceTo(palm)).toBeLessThan(1e-6)
            if (elapsed >= 8) expect(audit.salute).toBe(1)
            if (elapsed >= 4.5 && elapsed < 5.6) {
              const victimHead = models[side === 'player' ? 'opponent' : 'player']
                .getObjectByName('manga-head:franklin-bordeau')!
                .getWorldPosition(new THREE.Vector3())
                .project(camera)
              expect(Math.abs(victimHead.x)).toBeLessThan(0.95)
              expect(Math.abs(victimHead.y)).toBeLessThan(0.95)
            }
          }
        }
        try {
          for (const elapsed of [0, 1.6, 2.6, 3.5, 4.5, 5.15, 5.7, 6.95, 8, 9.99]) {
            const restore = renderer.apply({
              state,
              models,
              comfort: defaultFightComfort(),
              frame: { ...selectVictory(state)!, active: true, elapsed },
            })!
            expect(scene.userData.victory.target).toBe(
              state[side === 'player' ? 'opponent' : 'player'].id,
            )
            expect(scene.userData.victory.stage).toBe(state.environment.stageId)
            expect(Number.isFinite(camera.position.length())).toBe(true)
            const insideJupiter = fighter === 'bonolenov' && elapsed >= 4.5 && elapsed < 8
            expect(models[side].visible).toBe(!insideJupiter && fighter !== 'biscuit')
            expectWinnerPerformance(elapsed)
            restore()
            expect(snapshot(scene)).toEqual(before)
            expect([...camera.position.toArray(), ...camera.quaternion.toArray()]).toEqual(
              initialCamera,
            )
            expect(JSON.stringify(state)).toBe(initialState)
          }
          const restore = renderer.apply({
            state,
            models,
            comfort: { ...defaultFightComfort(), camera: 0, flashes: false },
            frame: { ...selectVictory(state)!, active: true, elapsed: 4.7 },
          })!
          scene.traverse((node) => {
            if (!(node instanceof THREE.Mesh) || node.parent === null) return
            const materials = Array.isArray(node.material) ? node.material : [node.material]
            const cinematic = scene.children.find(
              (root) => root === node || root.getObjectById(node.id) === node,
            )
            if (
              !cinematic ||
              [models.player, models.opponent, scene.children[0]].includes(cinematic)
            )
              return
            if (materials.some((material) => material.blending === THREE.AdditiveBlending)) {
              let ancestor: THREE.Object3D | null = node,
                hidden = false
              while (ancestor) {
                hidden ||= !ancestor.visible
                ancestor = ancestor.parent
              }
              expect(hidden).toBe(true)
            }
          })
          restore()
          expect(snapshot(scene)).toEqual(before)
        } finally {
          renderer.dispose()
          fixture.armour.dispose()
        }
      })
    }
  it('restores a partially staged scene when an asset fails, then still draws the result', () => {
    const fixture = setup('franklin', 'player')
    const { scene, renderer, models, state, camera } = fixture
    models.player.getObjectByName('hand-right')!.removeFromParent()
    const before = snapshot(scene),
      failed = vi.fn(),
      draw = vi.fn()
    const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      drawVictoryFrame({
        victory: renderer,
        input: {
          state,
          models,
          frame: { ...selectVictory(state)!, active: true, elapsed: 3 },
          comfort: defaultFightComfort(),
        },
        draw,
        failed,
      })
      expect(failed).toHaveBeenCalledOnce()
      expect(draw).toHaveBeenCalledOnce()
      expect(snapshot(scene)).toEqual(before)
      expect(camera.position.toArray()).toEqual([1, 2, 8])
    } finally {
      silence.mockRestore()
      renderer.dispose()
      fixture.armour.dispose()
    }
  })
})
