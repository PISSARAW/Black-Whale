import { it, expect } from 'vitest'
import { PerspectiveCamera } from 'three'
import { ViewGuard } from './viewGuard.svelte'
it('suspends scoring on slow frames, then requests recovery only for a sustained outage', () => {
  const view = new ViewGuard()
  const canvas = new EventTarget() as HTMLCanvasElement
  const camera = new PerspectiveCamera()
  expect(view.blocked(0)).toBe(true)
  view.render(camera, canvas)
  expect(view.blocked(performance.now() + 450)).toBe(false)
  expect(view.blocked(performance.now() + 500)).toBe(true)
  expect(view.problem).toBeNull()
  view.render(camera, canvas)
  expect(view.blocked(performance.now())).toBe(false)
  expect(view.blocked(performance.now() + 6100)).toBe(true)
  expect(view.problem).toBe('stalled')
  view.recover()
  expect(view.ready).toBe(false)
  expect(view.generation).toBe(1)
  canvas.dispatchEvent(new Event('webglcontextlost'))
  expect(view.problem).toBeNull()
  view.render(camera, canvas)
  canvas.dispatchEvent(new Event('webglcontextlost'))
  expect(view.problem).toBe('lost')
  view.recover()
  camera.matrixWorld.elements[0] = NaN
  view.render(camera, canvas)
  expect(view.problem).toBe('stalled')
})
