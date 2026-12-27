import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { pixelRatio } from '../budget'

// Use a smaller drawing buffer during the fast part of the flight. Preserve
// the CSS aspect ratio and leave pointer coordinates in logical pixels.
export function resolution(w: number, h: number, view: { level: number; ratio: number }) {
  const flight = view.level > 20 && view.level < 42
  const factor = pixelRatio(w, h, Math.min(view.ratio, flight ? 1 : 1.55))
  const scale = Math.min(factor, Math.sqrt((flight ? 900000 : 2000000) / (w * h)))
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))] as const
}
export function resize(renderer: WebGLRenderer, camera: PerspectiveCamera, level = 100) {
  const canvas = renderer.domElement,
    w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return false
  const [width, height] = resolution(w, h, { level, ratio: window.devicePixelRatio || 1 })
  if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
  if (camera.aspect !== w / h) {
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  return true
}
