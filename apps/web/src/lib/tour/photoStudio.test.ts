import { expect, it, vi } from 'vitest'
import * as T from 'three'
import { limitDolly, shotSize, initialShot, positionShot, createPhotoStudio } from './photoStudio'
import type { SceneRuntime } from './TourRenderer'
it('preserves portrait and landscape framing with a bounded long edge', () => {
  expect(shotSize(16 / 9, true)).toEqual({ width: 1920, height: 1080 })
  expect(shotSize(9 / 16, true)).toEqual({ width: 1080, height: 1920 })
  expect(shotSize(1, false)).toEqual({ width: 960, height: 960 })
})
it('positions shots relative to the visitor without drift', () => {
  const origin = new T.PerspectiveCamera()
  const camera = origin.clone()
  origin.position.set(1, 2, 3)
  for (let i = 0; i < 3; i++)
    positionShot(camera, origin, { ...initialShot, zoom: 2, pan: 30, lift: 1, forward: 2 })
  expect(camera.position.toArray()).toEqual([1, 3, 1])
  expect(camera.zoom).toBe(2)
  positionShot(camera, origin, initialShot)
  expect(camera.position.toArray()).toEqual([1, 2, 3])
  expect(camera.zoom).toBe(1)
  expect(camera.quaternion.equals(origin.quaternion)).toBe(true)
})
it('restores the original render target and the canvas on failure', () => {
  const pause = vi.fn()
  const original = new T.WebGLRenderTarget()
  const renderer = {
    getSize: () => new T.Vector2(500, 400),
    getPixelRatio: () => 1.5,
    getRenderTarget: () => original,
    setRenderTarget: vi.fn(),
    setSize: vi.fn(),
    render: vi
      .fn()
      .mockImplementationOnce(() => {})
      .mockImplementationOnce(() => {
        throw Error('GPU')
      }),
  }
  const camera = new T.PerspectiveCamera()
  const studio = createPhotoStudio(T, { renderer, camera } as unknown as SceneRuntime, {
    pause,
    walls: () => [],
  })
  studio.open()
  expect(() => studio.draw({} as HTMLCanvasElement, initialShot, true)).toThrow('GPU')
  expect(renderer.setRenderTarget).toHaveBeenLastCalledWith(original)
  expect(renderer.setSize).toHaveBeenLastCalledWith(500, 400, false)
  studio.close()
  expect(pause.mock.calls).toEqual([[true], [false]])
  original.dispose()
})

it('keeps the camera in front of a bulkhead', () => {
  const origin = new T.PerspectiveCamera()
  const camera = origin.clone()
  const wall = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial())
  wall.position.z = -1
  wall.updateMatrixWorld()
  positionShot(camera, origin, { ...initialShot, forward: 2 })
  limitDolly(new T.Raycaster(), { camera, origin }, [wall])
  expect(camera.position.z).toBeCloseTo(-0.8)
  wall.geometry.dispose()
  wall.material.dispose()
})
