import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { cpuRendering, pixelRatio } from '../budget'

// Use a smaller drawing buffer during the fast part of the flight. Preserve
// the CSS aspect ratio and leave pointer coordinates in logical pixels.
export function resolution(
  w: number,
  h: number,
  view: { level: number; ratio: number; cpu?: boolean },
) {
  const flight = view.level > 20 && view.level < 42
  const factor = pixelRatio(w, h, Math.min(view.ratio, flight ? 1 : 1.55))
  const budget = view.cpu ? (flight ? 90000 : 180000) : flight ? 900000 : 2000000
  const scale = Math.min(factor, Math.sqrt(budget / (w * h)))
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))] as const
}
export function resize(renderer: WebGLRenderer, camera: PerspectiveCamera, level = 100) {
  const canvas = renderer.domElement,
    w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return false
  const [width, height] = resolution(w, h, {
    level,
    ratio: window.devicePixelRatio || 1,
    cpu: cpuRendering(renderer.getContext()),
  })
  if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
  if (camera.aspect !== w / h) {
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  return true
}
