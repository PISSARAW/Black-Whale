import { expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { createNenTechniqueState } from '@black-whale/nen-engine'
import { NenSceneAura } from './NenSceneAura'

function sceneAura() {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(72, 1, 0.07, 80)
  camera.position.set(1, 3, 5)
  const aura = new NenSceneAura(THREE, scene)
  const state = createNenTechniqueState()
  const frame = { ground: 1, seconds: 0.6 }
  const [ten, ren, on, zetsu, flux, en] = scene.children[0].children as THREE.Mesh<
    THREE.BufferGeometry,
    THREE.ShaderMaterial
  >[]
  return { scene, camera, aura, state, frame, ten, ren, on, zetsu, flux, en }
}

it('keeps projected Ko and Ryu intensities on the correct body zones', () => {
  const { camera, aura, state, frame, flux, ten } = sceneAura()
  state.ryu = { head: 1, torso: 2, hands: 3, feet: 4 }
  aura.update(state, camera, frame)
  expect(ten.visible).toBe(false)
  expect(flux.visible).toBe(true)
  expect(flux.material.uniforms.u_intensities.value).toEqual([1, 2, 3, 3, 4, 4, 0, 0])
  state.ko = 'hands'
  aura.update(state, camera, frame)
  expect(flux.material.uniforms.u_intensities.value).toEqual([0, 0, 5, 5, 0, 0, 0, 0])
})

it('keeps En on the ground during autopilot and suppresses it in Zetsu', () => {
  const { camera, aura, state, frame, en, ren, zetsu } = sceneAura()
  state.mode = 'ren'
  state.en = { radius: 12 }
  const depthTexture = new THREE.DepthTexture(2, 2)
  aura.update(state, camera, { ...frame, depthTexture })
  expect(ren.visible).toBe(true)
  expect(en.material.uniforms.tDepth.value).toBe(depthTexture)
  aura.update(state, camera, {
    ...frame,
    autopilot: { at: [4, 7], seconds: 0.1, calm: true, pov: false },
  })
  expect(aura.autopilotVisible).toBe(true)
  expect(ren.visible).toBe(false)
  expect(en.visible).toBe(true)
  expect(en.position.y).toBeCloseTo(1.025 - camera.position.y)
  expect(en.scale.x).toBe(12)
  state.mode = 'zetsu'
  aura.update(state, camera, frame)
  expect(aura.autopilotVisible).toBe(false)
  expect(zetsu.visible).toBe(true)
  expect(en.visible).toBe(false)
})

it('keeps Shu on objects when resting Ten is hidden and disposes the shared cylinder once', () => {
  const { aura, camera, scene, state, frame, ten } = sceneAura()
  const release = vi.spyOn(ten.geometry, 'dispose')
  aura.syncShu([{ id: 'case', at: [2, 4], y: 0, size: [1, 1], height: 2 }])
  aura.update(state, camera, { ...frame, hideResting: true })
  expect(ten.visible).toBe(false)
  expect(scene.getObjectByName('nen-shu-case')?.visible).toBe(true)
  aura.dispose(scene)
  expect(scene.children).toHaveLength(0)
  expect(release).toHaveBeenCalledOnce()
})
